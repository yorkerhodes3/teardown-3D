// Build halo-live first. --stills also writes the seven desktop beats and phone
// checkpoint to teardown-out/halo-review for the SKILL.md visual review loop.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {CHROMIUM,CHROMIUM_ARGS,DIST,OUT,playwright} from '../../paths.mjs';
import {device} from './device-data.mjs';

const file=path.join(DIST,'halo-live.html'), html=await readFile(file);
const server=createServer((req,res)=>{
  if(req.url.split('?')[0]!=='/client/'){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':'text/html'}).end(html);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=`http://127.0.0.1:${server.address().port}/client/`;
let browser;
try {
  // Give GPU-less CI runners a known WebGL 2 renderer. This is a functional
  // check, not the integrated-GPU performance qualification.
  const args=process.env.CI ? [...CHROMIUM_ARGS,'--use-angle=swiftshader','--enable-unsafe-swiftshader'] : CHROMIUM_ARGS;
  browser=await playwright().chromium.launch({executablePath:CHROMIUM,args});
  const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(7000);
  const errors=[], requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await page.goto(url);
  const frames=()=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
  const stage=i=>page.locator(`#stage-nav button:nth-child(${i+1})`).click();
  const sel=id=>page.locator(`[data-part-id="${id}"]`).click();
  const heading=()=>page.locator('#part-panel .panel-heading h2').textContent();
  const assertStage=async i=>assert.equal(await page.locator('#stage-nav [aria-current=step]').getAttribute('aria-label'),`${i}: ${device.stages[i].name}`);
  const dir=path.join(OUT,'halo-review'), stills=process.argv.includes('--stills'), images=[];
  if(stills)await mkdir(dir,{recursive:true});
  async function beat(name) {
    if(!stills)return;
    const bytes=await page.screenshot({path:path.join(dir,`${name}.jpg`),type:'jpeg',quality:88});
    images.push([name,bytes.toString('base64')]);
  }
  await page.waitForSelector('#leader-layer button:visible');await frames();
  assert.equal(await page.locator('#tour-toggle').textContent(),'Start tour');
  for(const s of device.stages){
    await stage(s.index);await frames();await assertStage(s.index);
    assert.equal(await page.locator('#stage-notice').isVisible(),s.index>=3);
    assert.ok(await page.locator('#leader-layer button:visible').count()>=1,`stage ${s.index} has no projected labels`);
    await beat(`0${s.index}-${s.name.toLowerCase().replaceAll(' ','-')}`);
  }
  for(const [index,id] of [[5,'processor-package'],[5,'memory-packages'],[6,'cpu-dies'],[6,'gpu-region'],[6,'io-die']]) {
    await stage(index);await frames();
    const chip=page.locator(`[data-label="${id}"]`);
    assert.ok(await chip.isVisible(),`stage ${index} ${id} is not labeled`);
    // Click the projected tip, not the label: the corresponding physical part has to be exposed.
    const anchor=await page.evaluate(id=>{
      const b=document.querySelector(`[data-label="${id}"]`), layer=b.parentElement;
      const ix=[...layer.querySelectorAll('button')].indexOf(b), dot=layer.querySelectorAll('circle')[ix];
      const rect=layer.getBoundingClientRect();
      return {x:rect.x+Number(dot.getAttribute('cx')),y:rect.y+Number(dot.getAttribute('cy'))};
    },id);
    await page.mouse.click(anchor.x,anchor.y);await frames();
    assert.equal(await heading(),device.parts.find(p=>p.id===id).name);
    await page.keyboard.press('Escape');await frames();
  }
  await stage(0);await sel('memory-packages');await assertStage(5);
  await page.click('#isolate-toggle');await frames();
  assert.equal(await page.locator('#leader-layer button:visible').count(),1);
  await page.click('#labels-toggle');await frames();
  assert.equal(await page.locator('#leader-layer button:visible').count(),0);
  await page.click('#labels-toggle');await page.click('#isolate-toggle');
  for(const name of ['Front','Side','Top','Rear','Auto']){
    const b=page.locator('#camera-buttons button',{hasText:name});await b.click();await frames();assert.equal(await b.getAttribute('aria-pressed'),'true');
  }
  const bench=await page.locator('#halo-canvas').boundingBox(), x=bench.x+bench.width*.50,y=bench.y+bench.height*.56;
  const projection=()=>page.locator('#leader-layer circle').evaluateAll(cs=>cs.map(c=>[c.getAttribute('cx'),c.getAttribute('cy')]).join(';'));
  const before=await projection();await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+55,y+18,{steps:5});await page.mouse.up();await frames();
  assert.notEqual(await projection(),before,'orbit must change world projections');assert.equal(await heading(),'LPDDR5x memory packages');
  const turned=await projection();await page.mouse.wheel(0,-140);await page.waitForTimeout(120);await frames();assert.notEqual(await projection(),turned,'zoom must change projected anchors');
  await page.click('#fan-toggle');assert.equal(await page.locator('#fan-toggle').getAttribute('aria-pressed'),'true');
  await page.click('#copy-link');const shared=page.url();
  assert.equal(new URL(shared).searchParams.get('part'),'memory-packages');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))}}));
  await page.click('#copy-link');
  assert.equal(await page.locator('#link-message input').inputValue(),shared);
  assert.ok(await page.locator('#link-message input').evaluate(i=>i.selectionEnd-i.selectionStart===i.value.length));
  await page.goto(shared);await assertStage(5);assert.equal(await heading(),'LPDDR5x memory packages');
  await page.click('#view-toggle');assert.equal(await page.locator('#text-view .text-part').count(),device.parts.length);
  await page.click('#about-open');assert.ok(await page.getByRole('heading',{name:'Credits',exact:true}).isVisible());
  await page.keyboard.press('Escape');await page.click('#view-toggle');
  await page.setViewportSize({width:390,height:844});await frames();
  assert.ok(await page.locator('#part-picker').isVisible());
  await beat('phone-processor-and-memory');
  for(const width of [390,360]){
    await page.setViewportSize({width,height:844});await frames();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal phone overflow');
    await page.locator('#part-picker').selectOption('ssd');assert.equal(await heading(),'M.2 SSD');
    assert.ok((await page.locator('#halo-canvas').boundingBox()).height>=190);
  }
  if(stills){
    const sheet=await context.newPage();await sheet.setViewportSize({width:1100,height:1400});
    await sheet.setContent(`<body style="margin:0;background:#eee;font:14px sans-serif"><main style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px">${images.map(([name,data])=>`<div>${name}<br><img style="display:block;width:100%;height:295px;object-fit:contain;background:#dadce0" src="data:image/jpeg;base64,${data}"></div>`).join('')}</main>`);
    await sheet.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
    await sheet.locator('main').screenshot({path:path.join(dir,'stages.jpg'),type:'jpeg',quality:90});await sheet.close();
  }
  await page.goto(url+'?stage=wrong');await assertStage(0);
  assert.match(await page.locator('#link-message').textContent(),/Unknown stage/);
  await page.goto(pathToFileURL(file).href+'#stage=5&part=memory-packages');await assertStage(5);
  await page.locator('#part-picker').selectOption('ssd');assert.match(page.url(),/#stage=5&part=ssd/);
  assert.deepEqual(errors,[]);assert.ok(requests.every(u=>u.startsWith(url)||u.startsWith('file:')),'unexpected network request');
  const normal=await browser.newContext({viewport:{width:1200,height:720}});
  const tour=await normal.newPage();
  await tour.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await tour.clock.pauseAt(new Date('2026-01-01T00:00:10Z'));await tour.goto(url);
  await tour.waitForSelector('#tour-toggle[aria-pressed=true]');
  await tour.clock.fastForward(4050);
  assert.match(await tour.locator('#stage-heading').textContent(),/Cover off/);
  await tour.getByRole('button',{name:'Clear selection'}).dispatchEvent('pointerdown');
  await tour.getByRole('button',{name:'Clear selection'}).dispatchEvent('click');await tour.clock.fastForward(24999);
  assert.equal(await tour.locator('#tour-toggle').textContent(),'Start tour');
  await tour.clock.fastForward(1);assert.equal(await tour.locator('#tour-toggle').textContent(),'Stop tour');
  await tour.locator('#tour-toggle').dispatchEvent('click');await tour.clock.fastForward(30000);
  assert.equal(await tour.locator('#tour-toggle').textContent(),'Start tour');
  await tour.locator('#play-bench').dispatchEvent('click');
  const startLevel=Number(await tour.locator('#level').inputValue());
  await tour.clock.runFor(250);
  assert.ok(Number(await tour.locator('#level').inputValue())>startLevel,'explode transport must move continuously');
  await tour.locator('#play-bench').dispatchEvent('click');const paused=await tour.locator('#level').inputValue();
  await tour.clock.fastForward(1200);assert.equal(await tour.locator('#level').inputValue(),paused);
  const fallback=await context.newPage();
  await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args);};});
  await fallback.goto(url);assert.ok(await fallback.locator('#text-view').isVisible());
  assert.equal(await fallback.locator('#text-view .text-part').count(),device.parts.length);
  console.log(`Desktop, projected picks, camera, tour, share links, mobile, offline and WebGL fallback passed.${stills?` Review: ${dir}/stages.jpg`:''}`);
} finally {
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
