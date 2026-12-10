/* Presentation-only FFA handoff. Fixed duration, independent of AI action speed. */
(function(root){
 'use strict';
 const DURATION=900;
 const doc=root.document;
 let current=null,serial=0;
 const media=root.matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>media.matches||root.WiredMotion?.mode()==='reduced';
 function visible(panel){
  if(!panel?.isConnected||!panel.getClientRects().length)return false;
  const r=panel.getBoundingClientRect();
  return r.width>2&&r.height>2&&r.bottom>0&&r.right>0&&r.top<root.innerHeight&&r.left<root.innerWidth&&root.getComputedStyle(panel).visibility!=='hidden';
 }
 // Only public DOM is cloned. The live panel remains authoritative, in its original layout slot.
 function snapshot(panel){
  const copy=panel.cloneNode(true),ids=new Map(),prefix='wired-turn-'+(++serial)+'-';
  copy.removeAttribute('id');copy.removeAttribute('data-ai');
  copy.classList.add('wired-turn-snapshot');copy.setAttribute('aria-hidden','true');copy.inert=true;
  for(const el of copy.querySelectorAll('[id]')){const old=el.id;ids.set(old,prefix+old);el.id=prefix+old;}
  for(const el of copy.querySelectorAll('*')){
   for(const a of [...el.attributes]){
    if(a.name.startsWith('on')){el.removeAttribute(a.name);continue;}
    let v=a.value;
    for(const [old,id] of ids){v=v.replaceAll('url(#'+old+')','url(#'+id+')');if(v==='#'+old)v='#'+id;}
    if(v!==a.value)el.setAttribute(a.name,v);
   }
  }
  // Preserve pan/zoom position in compact layouts once attached.
  const viewport=panel.querySelector('.gallery-feature-network');
  return {copy,x:viewport?.scrollLeft||0,y:viewport?.scrollTop||0};
 }
 function cancel(){if(current)current.finish();}
 function slide(panel,renderNext){
  cancel();
  if(!visible(panel)||reduced()||!panel.animate){renderNext();return Promise.resolve();}
  const outgoing=snapshot(panel);
  renderNext();
  if(!visible(panel)||reduced())return Promise.resolve();
  const incoming=snapshot(panel),stage=panel.parentElement;
  const layer=doc.createElement('div');layer.className='wired-turn-layer';layer.setAttribute('aria-hidden','true');layer.inert=true;
  const track=doc.createElement('div');track.className='wired-turn-track';
  const w=panel.offsetWidth,h=panel.offsetHeight;
  Object.assign(layer.style,{left:panel.offsetLeft+'px',top:panel.offsetTop+'px',width:w+'px',height:h+'px',borderRadius:root.getComputedStyle(panel).borderRadius});
  const reverse=doc.documentElement.dataset.hf49==='true';
  for(const snap of (reverse?[incoming,outgoing]:[outgoing,incoming])){Object.assign(snap.copy.style,{width:w+'px',height:h+'px'});track.append(snap.copy);}
  layer.append(track);stage.append(layer);
  for(const snap of [outgoing,incoming]){const v=snap.copy.querySelector('.gallery-feature-network');if(v){v.scrollLeft=snap.x;v.scrollTop=snap.y;}}
  const wasInert=panel.inert;panel.inert=true;panel.classList.add('wired-turn-covered');
  let resolve,anim,timer;const promise=new Promise(r=>resolve=r);
  const state={promise,finish(){if(current!==state)return;current=null;root.clearTimeout(timer);anim?.cancel();layer.remove();panel.classList.remove('wired-turn-covered');panel.inert=wasInert;resolve();}};
  current=state;
  try{
   anim=track.animate((reverse?[{transform:`translateX(${-w}px)`},{transform:'translateX(0px)'}]:[{transform:'translateX(0px)'},{transform:`translateX(${-w}px)`}]),{duration:DURATION,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
   anim.finished.then(state.finish,state.finish);
   // Safety net for hidden/minimized windows and interrupted animations.
   timer=root.setTimeout(state.finish,DURATION+150);
  }catch(_){state.finish();}
  return promise;
 }
 root.addEventListener('resize',cancel);root.addEventListener('pagehide',cancel);
 media.addEventListener?.('change',()=>{if(reduced())cancel();});
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cancel();});
 root.WiredTurnTransition={duration:DURATION,slide,cancel,wait:()=>current?.promise||Promise.resolve(),active:()=>!!current};
})(window);
