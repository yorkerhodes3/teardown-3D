import {smooth} from '../kit/util.js';

// Inspection interrupts in place. The explicit tour buttons, unlike ordinary
// input, take the machine to its upright home pose before starting or stopping.
export function createTransport({steps, getLevel, getPose, move, inspect, homeCamera, blocked, motion, changed}) {
  let mode='manual', locked=false, speed=1, timer=0, raf=0, direction=1;
  let returning=null, returnPose=null;
  const first=steps[0].stage, last=steps.at(-1), end=last.stage;
  function clear(){clearTimeout(timer);cancelAnimationFrame(raf);}
  function idle(){
    clear();
    if(!locked && !motion.matches && !blocked())
      timer=setTimeout(()=>{if(!blocked()) start(true);},25000);
  }
  function manual(stop=false){
    const active=mode==='tour' || mode==='parking';
    const wasClosing=!!returning;
    clear();returning=null;mode='manual';locked ||= stop;
    if(active && !stop){
      const shown=getPose();
      if(shown!==getLevel())move(shown,true);
      if(wasClosing)returnPose=shown;
    }
    if(returnPose!==getLevel())returnPose=null;
    changed(mode);idle();
  }
  function opening(){
    clear();mode='tour';changed(mode);
    function show(order){
      const step=steps[order];
      move(step.stage,false);inspect(step.partId || null);
      timer=setTimeout(()=>step===last ? goHome(motion.matches?getLevel():getPose(),'loop') : show(order+1),step.seconds*1000/speed);
    }
    show(0);
  }
  function arrived(){
    const stop=returning==='stop';
    returning=null;returnPose=null;
    if(stop) manual(true);
    else opening();
  }
  function goHome(at,reason){
    clear();returning=reason;mode=reason==='stop'?'parking':'tour';
    inspect(null);homeCamera();returnPose=at;
    if(at<=first || (motion.matches && reason!=='loop')){
      move(first,true);arrived();return;
    }
    // A stop during an outward tween must start at the last rendered pose.
    move(at,true);changed(mode,reason);
    const beat=last.returnSeconds*1000/((end-first)*speed), travel=Math.min(1500,beat*.6);
    let deadline=performance.now();
    function pose(value){returnPose=value;move(value,true);}
    function reverseStep(from){
      const to=Math.ceil(from)-1, distance=from-to, startTime=performance.now();
      const moving=travel*distance;
      function frame(now){
        const progress=(now-startTime)/moving;
        pose(from-distance*smooth(progress));
        if(progress<1)raf=requestAnimationFrame(frame);
      }
      if(motion.matches)pose(to);
      else raf=requestAnimationFrame(frame);
      deadline+=moving+(beat-travel);
      timer=setTimeout(()=>{
        cancelAnimationFrame(raf);
        if(getLevel()!==to)pose(to);
        if(to===first)arrived();else reverseStep(to);
      },Math.max(0,Math.round(deadline-performance.now())));
    }
    reverseStep(at);
  }
  function start(resume=false){
    locked=false;
    if(mode==='parking'){mode='tour';returning='start';changed(mode,returning);return;}
    const continuing=resume && returnPose!==null && returnPose===getLevel();
    goHome(continuing?returnPose:getPose(),continuing?'loop':'start');
  }
  function stop(){
    locked=true;
    if(returning && !motion.matches){
      // Already on the way home: change only what happens on arrival.
      mode='parking';returning='stop';changed(mode,returning);
    }else goHome(getPose(),'stop');
  }
  function play(){
    if(mode==='play'){manual();return;}
    clear();returning=null;returnPose=null;mode='play';changed(mode);inspect(null);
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
    init(linked){if(linked || motion.matches)manual(linked);else start();},
    input(){manual();}, idle(){if(mode==='manual')idle();},
    visibility(hidden){if(hidden && mode==='parking')goHome(first,'stop');else manual();},
    toggleTour(){if(mode==='tour')stop();else start();},
    play, speed(value){speed=value;}, get mode(){return mode;},
  };
}
