// The tour owns the view only until input. Explicit stop and shared links latch
// it off; ordinary input hands it back after 25 seconds clear of a reading panel.
export function createTransport({steps, getLevel, move, inspect, blocked, motion, changed}) {
  let mode='manual', locked=false, speed=1, timer=0, raf=0, direction=1;
  const end=steps.length-1;
  function clear(){clearTimeout(timer);cancelAnimationFrame(raf);}
  function idle(){
    clear();
    if(!locked && !motion.matches && !blocked())
      timer=setTimeout(()=>{if(!blocked()) tour();},25000);
  }
  function manual(stop=false){
    clear();mode='manual';locked ||= stop;changed(mode);idle();
  }
  function tour(){
    clear();locked=false;mode='tour';changed(mode);
    let order=steps.findIndex(s=>s.stage===Math.round(getLevel()));
    function show(){
      const step=steps[order];
      move(step.stage,false);inspect(step.partId || null);
      order=(order+1)%steps.length;
      timer=setTimeout(show,step.seconds*1000/speed);
    }
    show();
  }
  function play(){
    if(mode==='play'){manual();return;}
    clear(); mode='play';changed(mode);inspect(null);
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
