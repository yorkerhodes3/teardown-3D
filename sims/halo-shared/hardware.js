import * as T from 'three';
import {isRearPort} from './bench.mjs';

const ink = '#22252c', steel = '#b7bdc3', gold = '#c4a36a', pcb = '#303635';
const unitBox = new T.BoxGeometry();
const unitDisc = new T.CylinderGeometry(.5, .5, 1, 32);
const stamp = new T.Object3D();

function texture(width, height, paint) {
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  paint(c.getContext('2d'), width, height);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function lattice(cols, rows, badge) {
  return texture(32 * cols, 32 * rows, (g, w, h) => {
    g.fillStyle = '#39343d'; g.fillRect(0, 0, w, h);
    for (let j = -1; j <= rows*2; j++) for (let i = -1; i <= cols; i++) {
      const x = (i + (j % 2) * .5) * 32, y = j * 16;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 15); g.lineTo(x, y + 30); g.lineTo(x - 16, y + 15);
      g.closePath(); g.fillStyle = ['#514451','#453c48','#39333d'][(i + j + 6) % 3]; g.fill();
      g.fillStyle = '#201f26'; g.fillRect(x - 4, y + 11, 8, 8);
    }
    if (badge) {
      g.fillStyle = '#f6f3f6'; g.font = `bold ${Math.round(w * .115)}px sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AMD', w / 2, h / 2);
    }
  });
}

// Use drawn patterns for fine, unverified surface detail rather than copying photos
// or representing traces and markings as measured PRO 495 routing.
function boardSurface() {
  return texture(512, 512, (g, w, h) => {
    g.fillStyle = pcb; g.fillRect(0, 0, w, h);
    g.lineWidth = 1.4;
    for (let i = 0; i < 125; i++) {
      const x = (i * 47 + 15) % 493, y = (i * 71 + 12) % 498;
      g.strokeStyle = i % 3 ? '#555b54' : '#746d56';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y); g.lineTo(x + 36, y + 14); g.lineTo(x + 75, y + 14); g.stroke();
      g.strokeStyle = '#a8ab9f'; g.strokeRect(x, y, 13, 7);
    }
    g.fillStyle = '#d1d1be'; g.font = '12px monospace'; g.fillText('SYSTEM BOARD', 28, 476);
  });
}

const maps = new Map();
const mapped = (key, draw) => {
  if (!maps.has(key)) maps.set(key, draw());
  return maps.get(key);
};

export function buildPart(part, inventory) {
  const root = new T.Group(), materials = new Map(), rotors = [], capMaterials = new Set();
  root.name = part.id;
  const {size, instances, position, color} = part.geometry;
  const [w, h, d] = size;
  function material(key, map = null) {
    const id = map || key;
    if (!materials.has(id)) materials.set(id, new T.MeshStandardMaterial({
      color: key, map, roughness: .58, metalness: key === steel || key === gold ? .38 : .14,
    }));
    return materials.get(id);
  }
  const units = (instances || [position]).map(pos => {
    const unit = new T.Group();
    unit.position.set(...pos); root.add(unit);
    if (part.id === 'ssd') unit.rotation.z = Math.PI; // populated face toward the removable underside
    return unit;
  });
  for (const unit of units) {
    const solid = (geo, m, dims, pos = [0,0,0], parent = unit) => {
      const mesh = new T.Mesh(geo, m);
      mesh.scale.set(...dims); mesh.position.set(...pos); parent.add(mesh);
      return mesh;
    };
    const box = (tint, dims, pos, parent, map) => solid(unitBox, material(tint, map), dims, pos, parent);
    const disc = (tint, dims, pos, parent) => solid(unitDisc, material(tint), dims, pos, parent);
    const repeats = (tint, dims, places, parent = unit, geometry = unitBox) => {
      const mesh = new T.InstancedMesh(geometry, material(tint), places.length);
      places.forEach(([x,y,z,angle = 0], i) => {
        stamp.position.set(x,y,z); stamp.rotation.set(0,angle,0); stamp.scale.set(...dims); stamp.updateMatrix();
        mesh.setMatrixAt(i, stamp.matrix);
      });
      parent.add(mesh);
    };
    const row = (n, fn) => Array.from({length:n}, (_, i) => fn(i));
    switch (part.id) {
      case 'enclosure': {
        const top = mapped('top', () => lattice(24, 24, true));
        const face = mapped('face', () => lattice(24, 7, true));
        const wall = mapped('wall', () => lattice(24, 7, false));
        const inset = .027;
        // A hollow shell, not a solid block that has to go transparent to see inside.
        const inner=material('#333239'), side=material('#fff',wall);
        solid(unitBox,[side,side,material('#fff',top),inner,side,side],[w,.029,d],[0,h/2-.0145,0]).name='top-wordmark';
        for (const x of [-1,1]) box('#fff',[inset,h-.056,d],[x*(w-inset)/2,.002,0],unit,wall);
        solid(unitBox,[side,side,side,side,material('#fff',face),inner],[w-.04,h-.056,inset],[0,.002,(d-inset)/2]).name='front-wordmark';
        box('#fff',[w-.04,.177,inset],[0,.12,-(d-inset)/2],unit,wall);
        // Empty apertures remain in the shell when the board carries its jacks away.
        const rear=(left,right,lo,hi)=>box('#55515b',[right-left,hi-lo,inset],[(left+right)/2,(lo+hi)/2,-(d-inset)/2]);
        const holes = inventory.filter(isRearPort).flatMap(({geometry:g}) =>
          (g.instances || [g.position]).map(([x,y])=>({x,y,hw:g.size[0]/2+.004,hh:g.size[1]/2+.004}))).sort((a,b)=>a.x-b.x);
        const lo=-.1835, hi=.0315, sideX=(w-.04)/2;
        let edge=-sideX;
        for(const {x,y,hw,hh} of holes){
          rear(edge,x-hw,lo,hi);rear(x-hw,x+hw,lo,y-hh);rear(x-hw,x+hw,y+hh,hi);
          edge=x+hw;
        }
        rear(edge,sideX,lo,hi);
        box('#9cb3b0',[.091,.011,.007],[0,-.16,d/2+.001]);
        box(ink,[.035,.09,.014],[.625,-.085,-d/2-.003]);
        box(steel,[.053,.085,.014],[-.655,-.085,-d/2-.003]);
        box(ink,[.031,.057,.014],[-.655,-.085,-d/2-.009]);
        for (const z of [-1,1]) box(steel,[w,.017,.024],[0,-.179,z*(d-.024)/2]);
        for (const x of [-1,1]) box(steel,[.024,.017,d],[x*(w-.024)/2,-.179,0]);
        for(const [x,,z] of inventory.find(p=>p.id==='cover-screws').geometry.instances){
          disc(steel,[.052,.105,.052],[x,-.122,z]);disc(ink,[.026,.006,.026],[x,-.176,z]);
        }
        break;
      }
      case 'metal-cover': {
        box(steel,size);
        const vent = mapped('bottom', () => texture(180,180,g => {
          g.fillStyle='#babfc4';g.fillRect(0,0,180,180);g.fillStyle='#54575f';
          for(let y=8;y<175;y+=9) for(let x=8;x<174;x+=9){g.beginPath();g.arc(x+(y%2)*3,y,2,0,2*Math.PI);g.fill();}
        }));
        box('#fff',[w*.82,.002,d*.82],[0,-h/2,0],unit,vent); break;
      }
      case 'feet':
        box(ink,[w,h,d*.48],[0,0,-d*.25]); box(ink,[w*.48,h,d],[w*.25,0,0]); break;
      case 'cover-screws':
        disc(steel,[w*.6,h,d*.6]); disc('#858891',[w,.012,d],[0,-h*.5,0]);
        box(ink,[w*.65,.002,.006],[0,-h*.5-.006,0]); box(ink,[.006,.002,d*.65],[0,-h*.5-.006,0]);break;
      case 'usb-c-data': case 'usb-c-power': case 'hdmi-port': case 'ethernet-port':
        box(steel,[w,h,.112],[0,0,.056]); box(ink,[w*.82,h*.77,.006],[0,0,-.001]);
        if(part.id === 'ethernet-port') repeats(gold,[.007,.014,.003],row(8,i=>[(i-3.5)*.012,-.018,-.005]));
        else box(part.id === 'usb-c-power' ? '#9a989b' : '#827a69',[w*.65,h*.16,.004],[0,0,-.005]);
        break;
      case 'system-board': {
        box('#fff',size,undefined,unit,mapped('pcb',boardSurface));
        const drive=inventory.find(p=>p.id==='ssd').geometry;
        const sx=drive.position[0]-position[0], sz=drive.position[2]-position[2];
        const sy=drive.position[1]-position[1], end=drive.size[2]/2;
        box(ink,[drive.size[0]+.025,.040,.045],[sx,sy,sz-end]);
        repeats(gold,[.007,.006,.016],row(15,i=>[sx+(i-7)*.013,sy-.018,sz-end+.022]));
        disc(gold,[.050,.036,.050],[sx,sy+.026,sz+end*.89]);
        repeats('#454b50',[.094,.019,.082],row(6,i=>[(i-2.5)*.15,-.025,-.46]));
        repeats('#242726',[.069,.026,.067],row(13,i=>[(i-6)*.076,h/2+.014,.32]));
        repeats('#b6b4a3',[.032,.023,.056],row(22,i=>[(i%11-5)*.085,h/2+.012,.44+Math.floor(i/11)*.082]));
        repeats('#636064',[.034,.015,.028],row(42,i=>[(i%21-10)*.048,h/2+.008,(i<21?-.526:.265)]));
        repeats('#aba690',[.012,.013,.024],row(48,i=>[(i<24?-.555:.543),h/2+.008,(i%24-11.5)*.042]));
        for(const x of [-.53,.53]) for(const z of [-.32,-.17,.09]){
          box('#23262a',[.057,.017,.080],[x,h/2+.009,z]);
        }
        for(const x of [-1,1]) for(const z of [-1,1]){
          disc(gold,[.055,.006,.055],[x*.565,h/2+.002,z*.53]);
          disc(ink,[.032,.007,.032],[x*.565,h/2+.003,z*.53]);
        }
        break;
      }
      case 'baseplate':
        // A structural rim leaves the underside of the actual PCB and SSD socket visible.
        for(const x of [-1,1]) box('#989ca3',[.060,h,d],[x*(w-.060)/2,0,0]);
        for(const z of [-1,1]) box('#989ca3',[w-.12,h,.065],[0,0,z*(d-.065)/2]);
        for(const x of [-1,1]) for(const z of [-1,1]){
          disc(gold,[.038,.021,.038],[x*w*.46,.017,z*d*.43]);
          disc(steel,[.043,.054,.043],[x*w*.46,-.024,z*d*.43]);
        } break;
      case 'ssd': case 'wifi-module':
        box('#375550',size); box('#c1c2b9',[w*.80,.006,d*.43],[0,h/2+.002,-d*.15]);
        repeats('#727976',[w*.54,.002,d*.012],row(5,i=>[-w*.03,h/2+.006,-d*.28+i*d*.045]));
        box(ink,[w*.72,.019,d*.22],[0,h/2+.008,d*.22]);
        repeats(gold,[w/33,.012,d*.054],row(14,i=>[(i-6.5)*w/15,0,-d*.5]));
        disc(gold,[w*.20,.008,w*.20],[0,h/2,d*.445]);break;
      case 'internal-cables':
        for(let i=0;i<3;i++){
          const curve=new T.CatmullRomCurve3([[-w/2,0,0],[-w*.22,.05,.025],[w*.25,.014,d*.65],[w/2,0,d*.15]].map(([x,y,z])=>new T.Vector3(x,y,z+i*.014)));
          solid(new T.TubeGeometry(curve,12,.006,5,false),material(['#55585e','#ac927a','#5a6064'][i]),[1,1,1]);
        } break;
      case 'cooling-assembly':
        box('#aaa29b',[w,.042,d]); box('#af8976',[w*.52,.028,d*.51],[0,-.034,0]);
        for(const x of [-1,1]) box('#c1cbd2',[.15,.027,d*.66],[x*w*.39,-.029,0]);
        repeats('#858b91',[w,.048,.012],row(28,i=>[0,.039,(i-13.5)*d/31]));break;
      case 'fans': {
        disc('#26292e',size); disc('#484c52',[w*.9,.008,d*.9],[0,h/2,0]);
        const rotor=new T.Group();rotor.position.y=h/2+.012;unit.add(rotor);rotors.push(rotor);
        repeats('#858994',[w*.042,.02,w*.285],row(15,i=>{const a=i/15*Math.PI*2;return [Math.sin(a)*w*.281,0,Math.cos(a)*w*.281,a+.58];}),rotor);
        disc('#35383e',[w*.35,.026,d*.35],[0,.008,0],rotor);break;
      }
      case 'coin-cell':
        disc(ink,[w*1.12,h,d*1.12]);disc('#c0bdad',[w,h*.64,d],[0,h*.36,0]);
        box(steel,[w*.17,.012,d*.53],[0,h*.76,d*.22]);break;
      case 'thermal-interface':
        box('#b4b1a6',[w*.68,h*.55,d*.64]);break;
      case 'processor-package': {
        box('#375762',size);
        repeats('#c8b991',[.014,.004,.009],row(26,i=>[(i%13-6)*.031,h/2+.002,(i<13?-1:1)*d*.43]));
        const lid=new T.Group();lid.name='package-surface';unit.add(lid);
        box('#aaaeb2',[w*.92,.012,d*.82],[0,h/2+.007,0],lid);
        box('#327187',[w*.75,.009,d*.62],[0,h/2+.017,0],lid);
        box('#373c48',[w*.64,.012,d*.51],[0,h/2+.027,0],lid);
        const marks=mapped('package',()=>texture(256,48,(g,sw,sh)=>{
          g.fillStyle='#babcbf';g.fillRect(0,0,sw,sh);g.fillStyle='#383d45';g.font='600 25px sans-serif';g.textAlign='center';g.fillText('RYZEN AI MAX+',sw/2,sh*.71);
        }));
        box('#fff',[w*.65,.001,d*.072],[0,h/2+.014,-d*.368],lid,marks);
        lid.traverse(m=>{if(m.isMesh)capMaterials.add(m.material);});
        break;
      }
      case 'memory-packages':
        box('#6e7167',[w*1.05,h*.5,d*1.05]);box('#292b30',size,[0,h*.35,0]);
        box('#777777',[w*.46,.001,.005],[-w*.11,h*.86,.022]);break;
      case 'cpu-dies': case 'io-die':
        box('#b6b6ac',size);box('#515866',[w*.92,.003,d*.94],[0,h/2+.001,0]);break;
      default:
        box(color,size);break;
    }
  }
  root.traverse(obj => { if(obj.isMesh){obj.userData.partId=part.id;obj.castShadow=true;obj.receiveShadow=true;} });
  return {root, units, materials:[...materials.values()], rotors, capMaterials};
}
