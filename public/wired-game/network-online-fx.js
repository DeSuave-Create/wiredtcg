/* WIRED v0.44 — presentation-only first network activation. */
(()=>{'use strict';
 const seen=new Map(),timers=new Set();let serial=0;
 const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
 function observe(key,onlineComputers,host,{skipFirst=false}={}){
  if(!host)return;
  const count=Number(onlineComputers)||0,old=seen.get(key);
  if(old===undefined){seen.set(key,{count,activated:count>0});if(!skipFirst&&count>0)activate(host);return;}
  if(!old.activated&&count>0){old.activated=true;activate(host)}
  old.count=count;
 }
 function activate(host){
  // A newly connected Computer needs no second visual animation.
  if(window.WiredPhysical){window.WiredAudio?.play("network");return;}
  const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return;
  host.classList.remove('wired-network-just-online');void host.offsetWidth;host.classList.add('wired-network-just-online');
  const removeClass=setTimeout(()=>{host.classList.remove('wired-network-just-online');timers.delete(removeClass)},2100);timers.add(removeClass);
  const layer=document.createElement('div');layer.className='wired-activation';layer.setAttribute('role','status');layer.setAttribute('aria-label','Network online');
  layer.style.left=(rect.left+rect.width/2)+'px';layer.style.top=(rect.top+Math.min(rect.height*.43,300))+'px';
  layer.innerHTML='<div class="wired-activation-ring"></div><div class="wired-activation-ring second"></div><div class="wired-activation-icon">⌁</div><strong>NETWORK ONLINE</strong><small>CONNECTION ESTABLISHED</small>';
  document.body.append(layer);
  if(reduce())layer.classList.add('reduced');
  const removal=setTimeout(()=>{layer.remove();timers.delete(removal)},reduce()?1100:2400);timers.add(removal);
  try{if(window.WiredAudio){window.WiredAudio.play("network");return;}if(window.WiredFX?.soundEnabled===false)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ctx=new Audio();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   for(const [i,hz] of [392,587,784].entries()){const t=ctx.currentTime+i*.115,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(hz,t);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+.21);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.22)}setTimeout(()=>ctx.close().catch(()=>{}),900)
  }catch(_e){}
 }
 function reset(){serial++;seen.clear();for(const t of timers)clearTimeout(t);timers.clear();document.querySelectorAll('.wired-activation').forEach(n=>n.remove());document.querySelectorAll('.wired-network-just-online').forEach(n=>n.classList.remove('wired-network-just-online'))}
 window.WiredNetworkOnline={observe,reset};
})();
