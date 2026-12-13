import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {smooth, lerp} from '../kit/util.js';
import {warmUp} from '../kit/warm.js';
import {device} from './device-data.mjs';
import {buildPart} from './hardware.js';
import {benchCamera, isShellPart, partOffset, shellPose} from './bench.mjs';

const presets = {Front:[0,.13], Rear:[Math.PI,.13], Side:[Math.PI/2,.13], Top:[0,Math.PI/2-.001]};
const compactNames = {'usb-c-data':'USB-C data', 'usb-c-power':'USB-C power', 'ethernet-port':'Ethernet', 'hdmi-port':'HDMI',
  'processor-package':'Processor package', 'memory-packages':'LPDDR5x packages', 'gpu-region':'GPU region', 'npu-region':'NPU region',
  'memory-controller':'Memory controller', 'wifi-module':'Wireless module', 'cooling-assembly':'Cooling assembly'};

function makeLeaders(layer, onPick) {
  const svg = layer.querySelector('svg');
  const labels = new Map(device.parts.map(part => {
    const line = document.createElementNS(svg.namespaceURI,'polyline');
    const dot = document.createElementNS(svg.namespaceURI,'circle');
    dot.setAttribute('r','2.3'); svg.append(line,dot);
    const button = document.createElement('button');
    button.className='bench-label'; button.type='button';button.hidden=true;
    button.textContent=compactNames[part.id] || part.name;
    const role=document.createElement('small'); role.textContent=part.role; button.append(role);
    button.title=`Inspect ${part.name}`; button.dataset.label=part.id;
    button.onclick=()=>onPick(part.id); layer.append(button);
    return [part.id,{line,dot,button}];
  }));
  return (points, width, height, selected) => {
    const active=new Set(points.map(p=>p.id));
    for (const [id,{line,dot,button}] of labels) {
      button.hidden=!active.has(id);
      line.style.display=dot.style.display=button.hidden?'none':'';
    }
    // Keep chips in the margins, ordered like their projected anchors so leaders don't cross.
    points.sort((a,b)=>a.x-b.x);
    const middle=Math.ceil(points.length/2);
    for(const [side,column] of [points.slice(0,middle),points.slice(middle)].entries()){
      column.sort((a,b)=>a.y-b.y);
      const gap=width<500?48:42;
      let previous=8-gap;
      column.forEach(({id,x,y},i)=>{
        const {line,dot,button}=labels.get(id);
        const top=Math.max(previous+gap, Math.min(height-54-(column.length-i-1)*gap, y-18));
        previous=top;
        button.style.top=`${top}px`;button.style.left=side?'auto':'6px';button.style.right=side?'6px':'auto';
        button.classList.toggle('picked',id===selected);
        const edge=side?width-6-button.offsetWidth:6+button.offsetWidth;
        line.setAttribute('points',`${x},${y} ${edge+(side?-9:9)},${top+16} ${edge},${top+16}`);
        dot.setAttribute('cx',x);dot.setAttribute('cy',y);
        line.classList.toggle('picked',id===selected);dot.classList.toggle('picked',id===selected);
      });
    }
  };
}

export function createHaloScene(canvas, layer, onPick) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.NeutralToneMapping;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;
  // The desk and light don't move with the camera. Reuse the light-space
  // shadow map during orbit, but redraw it whenever a part moves or isolates.
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.025,40);
  const sun=new T.DirectionalLight('#fff8ed',2.45);
  sun.position.set(-2.8,5,3.8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-3.3,right:3.3,top:3.3,bottom:-3.3,near:.1,far:12});
  sun.shadow.normalBias=.003;sun.shadow.bias=-.0002;sun.shadow.radius=3;
  scene.add(sun,new T.HemisphereLight('#fcfdff','#a9a8b2',1.8));
  const rim=new T.DirectionalLight('#e2e8ff',1.1);rim.position.set(3,2,-3);scene.add(rim);
  const desk=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.18,color:'#514d55'}));
  desk.rotation.x=-Math.PI/2;desk.position.y=-.277;desk.receiveShadow=true;scene.add(desk);
  const shell=new T.Group();scene.add(shell);
  const parts=new Map(), hitMeshes=[];
  for(const part of device.parts){
    const built=buildPart(part);
    const port=part.firstStage===0 && part.id!=='enclosure';
    (isShellPart(part) && !port?shell:scene).add(built.root);
    built.root.traverse(m=>{if(m.isMesh)hitMeshes.push(m);});
    parts.set(part.id,{part,port,...built});
  }
  const guides=[];
  function guide(stage,from,to,offset=[0,0,0]){
    const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]);
    const line=new T.Line(geometry,new T.LineDashedMaterial({color:'#677477',transparent:true,opacity:.48,dashSize:.029,gapSize:.022,depthWrite:false}));
    line.frustumCulled=false;scene.add(line);guides.push({stage,from,to,offset,line});
  }
  parts.get('cover-screws').units.forEach((unit,i)=>guide(1,unit,parts.get('enclosure').root,parts.get('cover-screws').part.geometry.instances[i]));
  guide(2,parts.get('ssd').units[0],parts.get('enclosure').root,[.08,-.14,-.02]);
  guide(4,parts.get('cooling-assembly').units[0],parts.get('processor-package').units[0]);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;controls.enableDamping=false;controls.minDistance=.35;controls.maxDistance=12;
  controls.maxPolarAngle=Math.PI*.493;controls.rotateSpeed=.75;controls.zoomSpeed=.84;
  const drawLabels=makeLeaders(layer,onPick);
  const ray=new T.Raycaster(), point=new T.Vector3(), aim=new T.Vector3();
  let level=0, target=0, from=0, since=0, duration=0, selected=null, view='Auto', isolate=false, labels=true, fans=false;
  let running=true, dirty=true, poseDirty=true, needsFrame=true, orbit=false, raf=0, w=0, h=0, previous=0, flight=null;
  function queueFrame(){
    if(!raf && running && !document.hidden) raf=requestAnimationFrame(frame);
  }
  function invalidate(){dirty=true;queueFrame();}
  controls.addEventListener('change',invalidate);
  controls.addEventListener('start',()=>{orbit=true;needsFrame=false;flight=null;});
  function reframe(animate) {
    flight=null;
    if(animate && !motion.matches && w && camera.position.distanceTo(controls.target)>.01){
      point.copy(camera.position).sub(controls.target);
      flight={t:performance.now(),aim:controls.target.clone(),d:point.length(),az:Math.atan2(point.x,point.z),el:Math.asin(point.y/point.length())};
    }
    orbit=false;needsFrame=true;invalidate();
  }
  function positionCamera(t) {
    const [x,y,z,base,az,el]=benchCamera(level);
    aim.set(x,y,z);
    let distance=base;
    if(w<500 && Math.round(level)===5)aim.set(0,.19,0);
    const item=parts.get(selected);
    if(item && item.root.visible){
      item.units[0].getWorldPosition(point);
      aim.lerp(point,isolate ? .98 : .40);
      if(isolate) distance=Math.max(.56,Math.min(base,Math.max(...item.part.geometry.size)*2.9));
      else if(view==='Auto' && w>=500) distance*=.96;
    }
    let [a,e]=presets[view] || [az,el];
    distance*=Math.max(1,1.38/camera.aspect);
    if(flight){
      const k=smooth((t-flight.t)/380);
      a=flight.az+Math.atan2(Math.sin(a-flight.az),Math.cos(a-flight.az))*k;
      e=lerp(flight.el,e,k);distance=lerp(flight.d,distance,k);aim.lerp(flight.aim,1-k);
      if(k===1)flight=null;
    }
    camera.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(distance).add(aim);
    controls.target.copy(aim); controls.update();
  }
  function pose() {
    const bp=shellPose(level);
    shell.position.set(bp.x,bp.y,bp.z);shell.rotation.x=bp.turn;
    for(const [id,item] of parts){
      const {part,root,materials,dieCaps}=item;
      const exterior=isShellPart(part);
      const onBoard=level>2.65 && ['processor-package','memory-packages','cooling-assembly','fans'].includes(id);
      const show=exterior || onBoard || level>part.firstStage-.84;
      root.visible=show && (!isolate || id===selected);
      if(!root.visible)continue;
      root.position.set(...partOffset(part,level));
      if(item.port){
        const attach=smooth(level-2), [bx,by,bz]=partOffset(parts.get('system-board').part,level);
        root.rotation.x=bp.turn;root.position.set(lerp(bp.x,bx,attach),lerp(bp.y,by,attach),lerp(bp.z,bz-.15,attach));
      }
      if(part.id==='ssd')root.rotation.z=.13*smooth(level-1);
      if(part.id==='metal-cover')root.rotation.z=-.12*smooth(level-.4);
      const pale=(level>=3 && exterior && !item.port || level>=4.8 && ['ssd','baseplate','cooling-assembly','fans'].includes(id)) && id!==selected && !isolate;
      for(const m of materials){
        if(m.transparent!==pale){m.transparent=pale;m.depthWrite=!pale;m.needsUpdate=true;}
        m.opacity=pale ? (id==='cooling-assembly' || id==='fans' ? .5 : .12) : 1;
        m.emissive.setHex(id===selected?0x08746b:0);
        m.emissiveIntensity=.33;
      }
      if(item.pale!==pale){root.traverse(o=>{if(o.isMesh)o.castShadow=!pale;});item.pale=pale;}
      for(const cap of dieCaps)cap.visible=level<5.30;
    }
    scene.updateMatrixWorld(true);
    for(const {stage,from,to,offset,line} of guides){
      line.visible=labels && !isolate && Math.round(level)===stage;
      if(!line.visible)continue;
      const positions=line.geometry.getAttribute('position');
      from.getWorldPosition(point);positions.setXYZ(0,point.x,point.y,point.z);
      to.localToWorld(point.fromArray(offset));positions.setXYZ(1,point.x,point.y,point.z);
      positions.needsUpdate=true;line.computeLineDistances();
    }
  }
  function projectLabels(){
    const stage=Math.round(level);
    let ids=device.parts.filter(p=>p.firstStage===stage).map(p=>p.id);
    if(stage===2)ids.push('metal-cover');
    if(stage===3)ids.push('cooling-assembly');
    if(stage===4)ids.push('cooling-assembly');
    if(stage===5)ids=['processor-package','memory-packages','thermal-interface','system-board','cooling-assembly'];
    if(selected)ids=[selected,...ids.filter(id=>id!==selected)];
    if(isolate)ids=[selected];
    const points=[];
    for(const id of labels?new Set(ids):[]){
      const item=parts.get(id);
      if(!item?.root.visible)continue;
      if(stage===0 && id!=='enclosure' && camera.position.z>-.2)continue;
      if(id==='system-board')item.units[0].localToWorld(point.set(.545,.025,-.46));
      else if(id==='io-die')item.units[0].localToWorld(point.set(-.088,.009,.12));
      else item.units[0].getWorldPosition(point);
      if(id==='enclosure')point.y+=.16;
      point.project(camera);
      if(Math.abs(point.x)>.97 || Math.abs(point.y)>.96 || Math.abs(point.z)>1)continue;
      points.push({id,x:(point.x+1)*w/2,y:(1-point.y)*h/2});
    }
    drawLabels(w<500?points.slice(0,2):points,w,h,selected);
  }
  function frame(t){
    raf=0;
    if(!running || document.hidden || !w || !h)return;
    const k=duration?Math.min(1,(t-since)/duration):1;
    if(dirty || level!==target || flight) {
      const next=lerp(from,target,smooth(k));
      if (poseDirty || next!==level) {
        level=next;pose();poseDirty=false;renderer.shadowMap.needsUpdate=true;
      }
      if(needsFrame && !orbit)positionCamera(t);
      camera.updateMatrixWorld();
      projectLabels(); dirty=false;
      if(k===1 && !flight)needsFrame=false;
    }
    const item=parts.get('fans'), spinning=fans && item.root.visible;
    if(spinning){
      for(const rotor of item.rotors)rotor.rotation.y+=Math.min(.06,(t-previous)/1000)*5;
      renderer.shadowMap.needsUpdate=true;
    }
    previous=t;
    renderer.render(scene,camera);
    if(spinning || k<1 || flight)queueFrame();
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();needsFrame=!orbit;invalidate();
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  let tap=null, pointers=new Set();
  canvas.addEventListener('pointerdown',e=>{
    pointers.add(e.pointerId);tap=pointers.size===1?[e.clientX,e.clientY]:null;
  });
  canvas.addEventListener('pointermove',e=>{if(tap && Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>5)tap=null;});
  canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);tap=null;});
  canvas.addEventListener('pointerup',e=>{
    pointers.delete(e.pointerId);
    if(!tap || e.button!==0)return;
    tap=null;
    const b=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/w*2-1,1-(e.clientY-b.top)/h*2),camera);
    const hits=ray.intersectObjects(hitMeshes,false).filter(({object})=>{
      for(let node=object;node;node=node.parent)if(!node.visible)return false;
      return true;
    });
    const hit=hits.find(({object})=>!parts.get(object.userData.partId).pale) || hits[0];
    const id=hit?.object.userData.partId;
    const part=parts.get(id)?.part;
    const carrier=part?.parentId || (Math.round(level)<3?'enclosure':id==='fans'?'cooling-assembly':'system-board');
    onPick(part && part.firstStage>Math.round(level)?carrier:id || null);
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate();});
  resize();
  // Compile with all parts present, including the later-stage materials.
  warmUp(renderer,camera,[{scene}]).then(invalidate, error=>console.warn('Halo shader warm-up:',error));
  return {
    setLevel(value, instant=false, speed=1){
      if(value===target && !instant)return;
      from=level;target=value;since=performance.now();duration=instant || motion.matches?0:Math.min(1300,620/speed);
      reframe(!instant && orbit);
    },
    select(id,isolated){const change=id!==selected || isolate!==isolated;selected=id;isolate=isolated;if(change){poseDirty=true;reframe(true);}},
    camera(name){view=name;reframe(true);},
    overlays(show,spin){if (labels!==show) poseDirty=true;labels=show;fans=spin;invalidate();},
    active(on){running=on;if(on)resize();else if(raf){cancelAnimationFrame(raf);raf=0;}},
  };
}
