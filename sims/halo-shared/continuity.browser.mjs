import assert from 'node:assert/strict';
import path from 'node:path';

// Use Three's devtools observation event in the QA browser only. Read the
// actual drawn scene, not a second implementation of its pose functions.
export async function observeHalo(page) {
  await page.addInitScript(() => {
    const tools = window.__THREE_DEVTOOLS__ = new EventTarget();
    tools.addEventListener('observe', ({detail:scene}) => {
      if (scene.isScene) scene.onAfterRender = (renderer, root, camera) => {
        window.renderedHalo = {root, camera, size:[renderer.domElement.width,renderer.domElement.height]};
      };
    });
  });
}

export async function checkContinuity(page, device, captureDir) {
  await page.waitForFunction(()=>window.renderedHalo?.root.getObjectByName('housing-frame'));
  async function sample(level) {
    return page.evaluate(async level => {
      const slider = document.querySelector('#level');
      slider.value = String(level);
      slider.dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const {root} = window.renderedHalo;
      const world = object => object.getWorldPosition(object.position.clone());
      const carrier = root.getObjectByName('carrier-frame'), shell = root.getObjectByName('housing-frame');
      const part = id => root.getObjectByName(id).children[0];
      let minimumY=Infinity, packed=true, clearsRim=true;
      carrier.traverse(o=>{
        if(!o.isMesh)return;
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
        const {min,max}=o.geometry.boundingBox;
        const matrix=o.matrixWorld.clone(), instance=matrix.clone();
        for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
          if(o.isInstancedMesh){o.getMatrixAt(i,instance);matrix.multiplyMatrices(o.matrixWorld,instance);}
          for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
            const v=o.position.clone().set(x,y,z).applyMatrix4(matrix);
            minimumY=Math.min(minimumY,v.y);
            if(level===2.4 && v.y<=.20)clearsRim=false;
            if(level===0 || level===2){
              shell.worldToLocal(v);
              const port=['ethernet-port','usb-c-data','usb-c-power','hdmi-port'].includes(o.userData.partId);
              if(Math.abs(v.x)>.733 || Math.abs(v.z)>(port ? .759 : .733) || v.y<-.182 || v.y>.198)packed=false;
            }
          }
        }
      });
      const shown = new Map();
      root.traverseVisible(o=>{ if(o.isMesh && o.userData.partId) shown.set(o.userData.partId,(shown.get(o.userData.partId)||0)+1); });
      const local = id => carrier.worldToLocal(world(part(id))).toArray();
      return {
        drawn:Object.fromEntries(shown), pose:carrier.matrixWorld.elements, shell:shell.matrixWorld.elements, minimumY, packed, clearsRim,
        center:world(carrier).toArray(),
        mounted:Object.fromEntries(['system-board','cpu-dies','io-die','processor-package','memory-packages','fans','cooling-assembly','wifi-module','internal-cables','coin-cell','ethernet-port','usb-c-data'].map(id=>[id,local(id)])),
        boardPos:world(part('system-board')).toArray(), cap:root.getObjectByName('package-surface').children[0].material.opacity,
        caseOpacity:shell.getObjectByName('top-wordmark').material[2].opacity,
      };
    },level);
  }
  const near = (a,b,tol=1e-6) => a.length===b.length && a.every((v,i)=>Math.abs(v-b[i])<tol);
  const levels = [2,2.1,2.25,2.4,2.55,2.65,2.75,2.86,3];
  const open = [];
  for (const level of levels) {
    const s = await sample(level);
    open.push(s);
    assert.deepEqual(Object.keys(s.drawn).sort(),device.parts.map(p=>p.id).sort(),`hidden hardware at ${level}`);
    assert.ok(s.packed && s.clearsRim && s.minimumY>=-.278,`carrier at ${level}: seated fit ${s.packed}, rim clearance ${s.clearsRim}, lowest y ${s.minimumY}`);
    for (const [id,pos] of Object.entries(s.mounted))
      assert.ok(near(pos,open[0].mounted[id]),`${id} detached from the carrier at ${level}`);
    assert.ok(near(s.shell,open[0].shell),`case moved while the internal unit was lifted at ${level}`);
    if(captureDir && [2,2.25,2.55,2.75,3].includes(level))
      await page.screenshot({path:path.join(captureDir,`lift-${level}.jpg`),type:'jpeg',quality:90});
  }
  assert.ok(near(open[0].pose,open[0].shell),'carrier must actually be seated before the lift');
  assert.ok(open[3].center[1] > open[0].center[1]+.5 && Math.abs(open[3].center[0])<.001,'lift clear before sliding sideways');
  assert.ok(open.at(-1).center[0] > 1.5 && open.at(-1).pose[5]>.99,'land the same unit beside the case with its opposite face up');
  for(let i=levels.length-1;i>=0;i--){
    const s=await sample(levels[i]);
    assert.deepEqual(s.drawn,open[i].drawn);
    assert.ok(near(s.pose,open[i].pose) && near(s.boardPos,open[i].boardPos),`return took a different path at ${levels[i]}`);
    assert.equal(s.caseOpacity,open[i].caseOpacity);
    if(captureDir && i===4)await page.screenshot({path:path.join(captureDir,'reseat-2.55.jpg'),type:'jpeg',quality:90});
  }
  const closed=await sample(0);
  assert.deepEqual(closed.drawn,open[0].drawn);
  assert.ok(closed.packed);
  assert.ok(near(closed.pose,closed.shell) && closed.caseOpacity===1,'closed case must occlude the seated hardware');
  for(const [a,b] of [[5,5.5],[5.5,6]]){
    const outer=await sample(a), inner=await sample(b);
    assert.ok(outer.cap>inner.cap,'package surface must expose the role map progressively');
    assert.deepEqual(outer.drawn,inner.drawn);
    assert.ok(near(outer.boardPos,inner.boardPos),'opening the role map must not remove parts from the board');
  }
  await sample(0);
}

// Both wordmarks must have unobstructed, upright projected text, not just
// positive face normals. Sample bright lettering against its dark patterned ground.
export async function checkHomeBadges(page) {
  // The fake tour clock can advance several seconds between compositor paints.
  // Wait (bounded) for real ink in the emitted screen image, not just for a RAF.
  let results;
  for(let trial=0;trial<5;trial++){
    const png=(await page.screenshot({type:'png',scale:'css'})).toString('base64');
    results=await page.evaluate(async png=>{
    const {root,camera}=window.renderedHalo, shell=root.getObjectByName('housing-frame');
    const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'}));
    const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);bitmap.close();
    const {data}=ctx.getImageData(0,0,c.width,c.height);
    const canvas=document.querySelector('#halo-canvas'), bounds=canvas.getBoundingClientRect();
    return ['top-wordmark','front-wordmark'].map((name,i)=>{
      const mesh=shell.getObjectByName(name);
      function project(u,v){
        const p=mesh.position.clone();
        if(i===0)p.set(u,.5,-v);else p.set(u,v,.5);
        mesh.localToWorld(p).project(camera);
        return [bounds.x+(1+p.x)*bounds.width/2,bounds.y+(1-p.y)*bounds.height/2];
      }
      const l=project(-.14,0),r=project(.14,0),up=project(0,.15),down=project(0,-.15);
      const points=[l,r,up,down];
      let light=0,dark=0;
      const visited=new Set();
      const top=i===0?.077:.23;
      for(let y=-top;y<=top;y+=top/12)for(let x=-.15;x<.15;x+=.003){
        const [px,py]=project(x,y),ix=Math.floor(px),iy=Math.floor(py);
        if(ix<0||ix>=c.width||iy<0||iy>=c.height)continue;
        const key=iy*c.width+ix;if(visited.has(key))continue;visited.add(key);
        const k=key*4, value=(data[k]+data[k+1]+data[k+2])/3;
        if(value>155)light++;if(value<110)dark++;
      }
      const unblocked=points.every(([x,y])=>document.elementFromPoint(x,y)?.id==='halo-canvas');
      return {name,upright:shell.matrixWorld.elements[5]>.999,unblocked,
        inFrame:points.every(([x,y])=>x>0 && x<c.width && y>0 && y<c.height),
        readsRight:r[0]>l[0]+12,readsUp:down[1]>up[1]+2,light,dark,area:visited.size,
        contextLost:canvas.getContext('webgl2').isContextLost(), material:mesh.material[i===0?2:4].visible,
        ancestors:[mesh.visible,mesh.parent.visible,mesh.parent.parent.visible,shell.visible],
        lastRender:window.renderedHalo.size, canvas:[canvas.width,canvas.height]};
    });
    },png);
    if(results.every(b=>b.dark/b.area>.35 && b.light>=5))break;
    await new Promise(resolve=>setTimeout(resolve,80));
  }
  for(const badge of results){
    assert.ok(badge.upright && badge.inFrame && badge.unblocked && badge.readsRight && badge.readsUp &&
      badge.light>=5 && badge.light/badge.area>.025 && badge.dark/badge.area>.35,
    `home wordmark not readable in rendered canvas: ${JSON.stringify(badge)}`);
  }
}
