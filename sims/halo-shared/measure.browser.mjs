// Opt-in QA only, on a fresh browser pointed at the built loopback fixture.
// No measurement code, traces, or renderer identifiers go into the public page.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {setTimeout as delay} from 'node:timers/promises';

async function trace(cdp, categories, keep, action) {
  const events = [];
  const collect = ({value}) => events.push(...value.filter(keep));
  cdp.on('Tracing.dataCollected', collect);
  try {
    await cdp.send('Tracing.start', {categories, transferMode: 'ReportEvents'});
    try { await action(); } finally {
      const done = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
      await cdp.send('Tracing.end');
      await done;
    }
  } finally { cdp.off('Tracing.dataCollected', collect); }
  return events.sort((a, b) => a.ts - b.ts);
}

// Compare the middle of the canvas (not labels or page chrome) with a settled
// stage-zero screenshot. Downsample both to tolerate JPEG and filmstrip scaling.
async function firstModelFrame(page, shots, reference, box) {
  return page.evaluate(async ({shots, reference, box}) => {
    const canvas = document.createElement('canvas');
    canvas.width = 48; canvas.height = 32;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    async function crop(data) {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${data}`;
      await image.decode();
      const sx = image.width / innerWidth, sy = image.height / innerHeight;
      ctx.drawImage(image, (box.x + box.width*.25)*sx, (box.y + box.height*.25)*sy,
        box.width*.5*sx, box.height*.5*sy, 0, 0, canvas.width, canvas.height);
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    }
    const target = await crop(reference);
    let dark = 0, light = 0;
    for (let i=0; i<target.length; i+=4) {
      if (target[i] < 130) dark++;
      if (target[i] > 170) light++;
    }
    if (Math.min(dark,light) < canvas.width*canvas.height*.04) throw new Error('Unusable reference: need both the dark enclosure and light bench in the crop.');
    for (let index=0; index<shots.length; index++) {
      const sample = await crop(shots[index]);
      let sum = 0;
      for (let i=0; i<sample.length; i+=4)
        sum += Math.abs(target[i]-sample[i])+Math.abs(target[i+1]-sample[i+1])+Math.abs(target[i+2]-sample[i+2]);
      if (sum / (canvas.width*canvas.height*3) < 10) return index;
    }
    return -1;
  }, {shots:shots.map(e=>e.args.snapshot), reference, box});
}

const median = values => {
  const sorted = [...values].sort((a,b)=>a-b), mid = Math.floor(sorted.length/2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
};

export async function measureBench(browser, url, bytes) {
  const runs = [];
  let renderer;
  for (let run=0; run<3; run++) {
    const context = await browser.newContext({viewport:{width:1366,height:768},deviceScaleFactor:1});
    try {
      const page = await context.newPage(), cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', {cacheDisabled:true});
      await cdp.send('Network.emulateNetworkConditions', {offline:false,latency:0,downloadThroughput:1250000,uploadThroughput:1250000});
      let box, reference;
      const entry = url+'?stage=0';
      const load = await trace(cdp,'blink.user_timing,devtools.timeline,disabled-by-default-devtools.screenshot',
        e=>e.name==='navigationStart' || (e.name==='Screenshot' && e.args.snapshot), async()=>{
          await page.goto(entry);
          await page.waitForSelector('#leader-layer circle[cx]');
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
          box = await page.locator('#halo-canvas').boundingBox();
          reference = (await page.screenshot({type:'jpeg',quality:90})).toString('base64');
        });
      const start = load.find(e=>e.name==='navigationStart' && e.args.data?.documentLoaderURL===entry);
      assert.ok(start,'Missing navigation start in Chrome trace');
      const shots = load.filter(e=>e.name==='Screenshot' && e.ts>=start.ts);
      const first = await firstModelFrame(page,shots,reference,box);
      assert.ok(first>=0,'No compositor screenshot showed the assembled Halo; cannot report a load time.');
      const loadMs = Math.round((shots[first].ts-start.ts)/1000);
      renderer = await page.locator('#halo-canvas').evaluate(canvas=>{
        const gl = canvas.getContext('webgl2'), ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'not exposed';
      });

      const cx=box.x+box.width*.50, cy=box.y+box.height*.52;
      const anchors=()=>page.locator('#leader-layer polyline').evaluateAll(lines=>lines.map(l=>l.getAttribute('points')).join(';'));
      const before=await anchors();
      const orbit = await trace(cdp,'blink.user_timing,benchmark,viz',
        e=>['Display::FrameDisplayed','halo-orbit-start','halo-orbit-end'].includes(e.name), async()=>{
          await page.mouse.move(cx,cy); await page.mouse.down();
          await page.evaluate(()=>performance.mark('halo-orbit-start'));
          const begin=performance.now();
          while (performance.now()-begin<4000) {
            const t=(performance.now()-begin)/1000;
            await page.mouse.move(cx+Math.sin(t*1.9)*box.width*.17,cy+Math.sin(t*2.7)*box.height*.10);
            await delay(4);
          }
          await page.evaluate(()=>performance.mark('halo-orbit-end'));
          await page.mouse.up();
        });
      assert.notEqual(await anchors(),before,'Orbit did not move the projected geometry.');
      const begin=orbit.find(e=>e.name==='halo-orbit-start')?.ts, end=orbit.find(e=>e.name==='halo-orbit-end')?.ts;
      const times=orbit.filter(e=>e.name==='Display::FrameDisplayed' && e.ts>=begin && e.ts<=end).map(e=>e.ts);
      const intervals=times.slice(1).map((t,i)=>t-times[i]).filter(dt=>dt>0);
      assert.ok(intervals.length>=3,'Too few presented frames during orbit; cannot report a median.');
      runs.push({firstVisibleMs:loadMs,orbitFrames:times.length,medianOrbitFps:Number((1e6/median(intervals)).toFixed(1))});
    } finally { await context.close(); }
  }
  console.log(JSON.stringify({browser:browser.version(),renderer,htmlBytes:bytes,viewport:'1366x768 @ 1x',downloadMbit:10,runs},null,2));
}
