/* No timers or animation queues: CSS reverses smoothly from the current opacity. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else api.install(root.document,root);})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
function install(d,w){
 const body=d.body, cards=[...d.querySelectorAll('.game-choice[data-preview-mode]')];
 let hovered=null,focused=null;
 const paint=()=>{const next=hovered||focused;if(next)body.dataset.preview=next;else delete body.dataset.preview;};
 try{if(w.localStorage.getItem('wired.motion')==='reduced')body.dataset.motion='reduced';}catch(_){}
 for(const card of cards){const mode=card.dataset.previewMode;
  card.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;hovered=mode;paint();});
  card.addEventListener('pointerleave',()=>{if(hovered===mode)hovered=null;paint();});
  card.addEventListener('focus',()=>{focused=card.matches(':focus-visible')?mode:null;paint();});
  card.addEventListener('blur',()=>{if(focused===mode)focused=null;paint();});
 }
 w.addEventListener('blur',()=>{hovered=null;focused=null;paint();});
 w.addEventListener('pageshow',()=>{hovered=cards.find(c=>c.matches(':hover'))?.dataset.previewMode||null;focused=cards.find(c=>c.matches(':focus-visible'))?.dataset.previewMode||null;paint();});
}
return {install};
});
