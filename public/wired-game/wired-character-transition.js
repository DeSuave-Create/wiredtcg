/* Character showcase only: independent 900ms horizontal slide. */
(()=>{'use strict';
 const DURATION=900,DIRECT_DURATION=250,media=matchMedia('(prefers-reduced-motion: reduce)');let current=null;
 const reduced=()=>media.matches||window.WiredMotion?.mode()==='reduced';
 function cancel(){current?.finish();}
 function snapshot(hero,stage){
  const r=hero.getBoundingClientRect(),s=stage.getBoundingClientRect(),style=getComputedStyle(hero),img=hero.cloneNode(false);
  img.removeAttribute('id');img.removeAttribute('style');img.removeAttribute('data-character');img.alt='';img.className='wired-character-slide-image';
  Object.assign(img.style,{position:'absolute',left:(r.left-s.left)+'px',top:(r.top-s.top)+'px',width:r.width+'px',height:r.height+'px',objectFit:style.objectFit,objectPosition:style.objectPosition,filter:style.filter,margin:'0',maxWidth:'none',maxHeight:'none',transform:'none'});
  return img;
 }
 function slide(commit,direction=1,source){
  const duration=source==='thumbnail'?DIRECT_DURATION:DURATION;
  cancel();const hero=document.getElementById('wired-showcase-img'),stage=hero?.parentElement;
  if(!hero||!stage||!hero.complete||!hero.naturalWidth||!stage.clientWidth||!hero.animate||reduced()){commit();return Promise.resolve();}
  const outgoing=snapshot(hero,stage),layer=document.createElement('div');layer.className='wired-character-slide-layer';layer.setAttribute('aria-hidden','true');layer.inert=true;layer.append(outgoing);stage.append(layer);hero.classList.add('wired-character-slide-covered');
  let resolve,timer,animations=[];const promise=new Promise(r=>resolve=r);
  const state={promise,finish(){if(current!==state)return;current=null;clearTimeout(timer);animations.forEach(a=>a.cancel());layer.remove();hero.classList.remove('wired-character-slide-covered');resolve();}};current=state;
  try{commit();}catch(error){state.finish();throw error;}
  // Keep outgoing art visible until the incoming image is decoded. No empty frame.
  timer=setTimeout(state.finish,duration+1000);
  const start=()=>{if(current!==state)return;if(reduced()||!hero.naturalWidth){state.finish();return;}
   const incoming=snapshot(hero,stage),dx=stage.clientWidth*(direction<0?-1:1);layer.append(incoming);
   const opts={duration,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'};
   try{animations=[outgoing.animate([{transform:'translateX(0px)'},{transform:`translateX(${-dx}px)`}],opts),incoming.animate([{transform:`translateX(${dx}px)`},{transform:'translateX(0px)'}],opts)];clearTimeout(timer);timer=setTimeout(state.finish,duration+150);Promise.all(animations.map(a=>a.finished)).then(state.finish,state.finish);}catch(_){state.finish();}
  };
  if(hero.complete&&hero.naturalWidth)start();else if(hero.decode)hero.decode().then(start,state.finish);else state.finish();
  return promise;
 }
 window.addEventListener('resize',cancel);window.addEventListener('pagehide',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});media.addEventListener?.('change',()=>{if(reduced())cancel()});
 new MutationObserver(()=>{if(reduced())cancel()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-wired-motion','data-wired-style']});
 window.WiredCharacterTransition={duration:DURATION,directDuration:DIRECT_DURATION,slide,cancel,whenIdle:()=>current?.promise||Promise.resolve()};
})();
