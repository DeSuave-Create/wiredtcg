/* One announcement per actual local turn. No game-state writes or input blocking. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WiredTurnNotice=api.install(root);})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
function tracker(){let match=null,last=null,observed=null;return (state,seat,page)=>{const identity=page==='lan'?(state.room||state.roomId||'lan'):state;const active=state.current??state.player??state.active;const turn=state.turn??1;if(identity!==match||observed!==null&&turn<observed){match=identity;last=null;}observed=turn;if(state.ended){last=null;return false;}if(active!==seat)return false;if(last===turn)return false;last=turn;return true;};}
function install(w){const d=w.document,root=d.documentElement,check=tracker();let node,animation,epoch=0,pending=null;
 const styles=new Set(['classic','scifi','tron','space','fantasy','astral']),art=new Map();
 const base=d.currentScript?.src||d.baseURI;
 function theme(){const value=root.dataset.wiredStyle;return styles.has(value)?value:'classic';}
 function preload(){const style=theme();if(art.has(style))return art.get(style);const entry={ready:false,image:null};art.set(style,entry);try{const image=new w.Image();entry.image=image;image.src=new URL('assets/turn-notice/'+style+'.webp',base).href;image.decode().then(()=>{entry.ready=image.naturalWidth>0;},()=>{});}catch(_){}return entry;}
 // Only the active theme is decoded; the first turn never waits on a network request.
 preload();
 new w.MutationObserver(preload).observe(root,{attributes:true,attributeFilter:['data-wired-style']});
 function applyArt(){const entry=preload();node.classList.toggle('f-art-ready',entry.ready);const frame=node.querySelector('.f-turn-frame');frame.querySelector('.g-turn-art')?.remove();if(entry.ready){const image=entry.image.cloneNode();image.className='g-turn-art';image.alt='';image.setAttribute('aria-hidden','true');frame.prepend(image);}}

 function hide(){pending=null;epoch++;animation?.cancel();animation=null;if(node)node.hidden=true;}
 function sync(state,seat,page){if(!state?.players?.[seat])return;const active=state.current??state.player??state.active;if(state.ended||active!==seat){check(state,seat,page);hide();return;}if(state.event||state.audit||state.hunter||state.dynamic?.pending||state.pendingTrade||state.pendingDraw)return;if(!check(state,seat,page))return;const id=++epoch;const show=()=>w.requestAnimationFrame(()=>{if(id!==epoch)return;if(!node){node=d.createElement('div');node.id='wired-turn-notice';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.innerHTML='<div class="f-turn-frame"><span class="f-turn-emblem" aria-hidden="true"></span><strong>Your Turn</strong><span class="f-turn-tail" aria-hidden="true"></span></div>';d.body.append(node);}animation?.cancel();applyArt();node.hidden=false;const reduced=w.matchMedia('(prefers-reduced-motion: reduce)').matches||w.WiredMotion?.mode()==='reduced';animation=node.animate(reduced?[{opacity:1},{opacity:1}]:[{opacity:0,transform:'translate(-50%,-50%) scale(.96)',offset:0},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.16},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.72},{opacity:0,transform:'translate(-50%,-50%) scale(1.015)',offset:1}],{duration:reduced?1100:1700,easing:'ease-in-out'});animation.onfinish=()=>{if(id===epoch){node.hidden=true;animation=null;}};});if(root.hasAttribute('data-wired-opening'))pending=show;else show();}
 new w.MutationObserver(()=>{if(pending&&!root.hasAttribute('data-wired-opening')){const show=pending;pending=null;show();}}).observe(root,{attributes:true,attributeFilter:['data-wired-opening']});
 return {sync,hide};}
return {tracker,install};});
