import {smooth} from '../kit/util.js';

// The tour owns the view only until input. Explicit stop and shared links latch
// it off; ordinary input hands it back after 25 seconds clear of a reading panel.
export function createTransport({steps, getLevel, move, inspect, blocked, motion, changed}) {
  let mode='manual', locked=false, speed=1, timer=0, raf=0, direction=1, returnPose=null;
  const first=steps[0].stage, last=steps.at(-1), end=last.stage;
  function clear(){clearTimeout(timer);cancelAnimationFrame(raf);}
  function idle(){
    clear();
    if(!locked && !motion.matches && !blocked())
      timer=setTimeout(()=>{if(!blocked()) tour();},25000);
  }
  function manual(stop=false){
    if (returnPose !== getLevel()) returnPose = null;
    clear();mode='manual';locked ||= stop;changed(mode);idle();
  }
  function tour(){
    clear();locked=false;mode='tour';
    let order=steps.findIndex(s=>s.stage===Math.round(getLevel()));
    function show(){
      const step=steps[order];
      move(step.stage,false);inspect(step.partId || null);
      order=(order+1)%steps.length;
      timer=setTimeout(step===last ? reassemble : show,step.seconds*1000/speed);
    }
    function reassemble(at=end){
      inspect(null);
      changed(mode, true);
      returnPose = at;
      const beat = last.returnSeconds * 1000 / ((end - first) * speed);
      const travel = Math.min(1500, beat * .6);
      function pose(value){ returnPose = value; move(value, true); }
      function reverseStep(from){
        const to = Math.ceil(from) - 1, distance = from - to, start = performance.now();
        const moving = travel * distance; // an interrupted beat can resume partway through
        function frame(now){
          const progress = (now - start) / moving;
          pose(from - distance * smooth(progress));
          if (progress < 1) raf = requestAnimationFrame(frame);
        }
        if (motion.matches) pose(to);
        else raf = requestAnimationFrame(frame);
        // Hold the seated part for the rest of the beat without rendering idle frames.
        timer = setTimeout(() => {
          cancelAnimationFrame(raf);
          if (getLevel() !== to) pose(to);
          if (to !== first) reverseStep(to);
          else { returnPose = null; order = 0; changed(mode); show(); }
        }, moving + (beat - travel));
      }
      reverseStep(at);
    }
    if (returnPose !== null && returnPose > first && returnPose === getLevel()) reassemble(returnPose);
    else { returnPose = null; changed(mode); show(); }
  }
  function play(){
    if(mode==='play'){manual();return;}
    clear(); returnPose=null;mode='play';changed(mode);inspect(null);
    let level=getLevel(), last=performance.now();
    if(level>=end)direction=-1;
    if(level<=0)direction=1;
    function tick(t){
      level+=direction*Math.min(.12,(t-last)/1000)*speed*.65; last=t;
      level=Math.max(0,Math.min(end,level));
      move(motion.matches?Math.round(level):level,true);
      if(direction>0 && level===end || direction<0 && level===0){direction=-direction;manual();return;}
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
  return {
    init(linked){if(linked || motion.matches)manual(linked);else tour();},
    input(){manual();}, idle(){if(mode==='manual')idle();},
    toggleTour(){if(mode==='tour')manual(true);else tour();},
    play, speed(value){speed=value;}, get mode(){return mode;},
  };
}
