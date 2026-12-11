/* WIRED TCG v0.99.06 — FFA adaptive panel navigation + network zoom/pan.
   Read-only presentation: no Game state mutation or card asset replacement. */
(function(){
 'use strict';
 const arena=document.querySelector('.arena');
 const nav=document.querySelector('.responsive-board-nav');
 if(!arena || !nav)return;
 const widths={player:1,opponents:1};
 const LIMIT_LOW=.72;
 let raf=0;
 function isNarrow(){return matchMedia('(max-width:1020px)').matches}
 function isCompact(){return matchMedia('(max-width:1499px)').matches}
 function setFocus(name,user=false){
   if(name!=='player'&&name!=='opponents')return;
   if(arena.dataset.focus!==name)window.WiredPhysical?.completePresentation();
   arena.dataset.focus=name;
   nav.querySelectorAll('button[data-focus]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.focus===name)));
   queue();
 }
 nav.addEventListener('click',e=>{
   const btn=e.target.closest('button[data-focus]');
   if(btn)setFocus(btn.dataset.focus,true);
 });
 function focusForCard(type){
   if(!isNarrow()||!type)return;
   const offensive=['hacked','outage','newhire','audit','hunter','seal'];
   // A click may still open the normal targeting dialog; the intended board is ready behind it.
   setFocus(offensive.includes(type)?'opponents':'player');
 }
 function scaleBoard(id,zoomDelta){
   widths[id]=Math.max(.8,Math.min(2.4,widths[id]*zoomDelta));
   queue();
 }
 function controls(parent,id){
   let bar=parent.querySelector(':scope > .wired-board-zoom');
   if(bar)return bar;
   bar=document.createElement('div');bar.className='wired-board-zoom';bar.setAttribute('aria-label','Network zoom controls');
   const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.title='Zoom out';minus.setAttribute('aria-label','Zoom out network');
   const label=document.createElement('output');label.setAttribute('aria-live','off');
   const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.title='Zoom in';plus.setAttribute('aria-label','Zoom in network');
   minus.addEventListener('click',()=>scaleBoard(id,1/1.25));plus.addEventListener('click',()=>scaleBoard(id,1.25));
   bar.append(minus,label,plus);parent.append(bar);return bar;
 }
 function sizeGraph(viewport,parent,id){
   if(!viewport || !parent)return;
   const svg=viewport.querySelector(':scope > svg.battle-svg');
   if(!svg)return;
   const bar=controls(parent,id);
   if(document.documentElement.dataset.dUi||!isCompact()){
     svg.style.removeProperty('width');svg.style.removeProperty('height');
     viewport.style.removeProperty('overflow');viewport.style.removeProperty('cursor');
     return;
   }
   const v=svg.viewBox.baseVal;
   if(!v.width||!v.height)return;
   const bounds=viewport.getBoundingClientRect();
   const w=Math.max(1,bounds.width-4),h=Math.max(1,bounds.height-4);
   const naturalScale=Math.min(w/v.width,h/v.height);
   // At least ~52 px for a 72 SVG-unit network card. Scroll the *panel*, not the page.
   const requiredScale=Math.max(LIMIT_LOW,naturalScale)*widths[id];
   const targetW=Math.max(w,Math.ceil(v.width*requiredScale));
   const targetH=Math.max(h,Math.ceil(v.height*requiredScale));
   const oldX=viewport.scrollLeft,oldY=viewport.scrollTop;
   svg.style.setProperty('width',`${targetW}px`,'important');
   svg.style.setProperty('height',`${targetH}px`,'important');
   viewport.scrollLeft=Math.min(oldX,Math.max(0,viewport.scrollWidth-viewport.clientWidth));
   viewport.scrollTop=Math.min(oldY,Math.max(0,viewport.scrollHeight-viewport.clientHeight));
   const out=bar.querySelector('output');if(out)out.value=`${Math.round(requiredScale*100)}%`;
   const buttons=bar.querySelectorAll('button');
   buttons[0].disabled=widths[id]<=.81;buttons[1].disabled=widths[id]>=2.39;
 }
 function refresh(){raf=0;
   sizeGraph(document.getElementById('human-network'),document.getElementById('player-board'),'player');
   sizeGraph(document.querySelector('#gallery-featured .gallery-feature-network'),document.getElementById('gallery-featured'),'opponents');
 }
 function queue(){if(raf)return;raf=requestAnimationFrame(refresh)}
 // Pan empty portions of a large network with mouse; card pointers retain their original actions.
 function attachPan(viewport){
   if(!viewport || viewport.dataset.wiredPanReady)return;
   viewport.dataset.wiredPanReady='yes';
   let state=null;
   viewport.addEventListener('pointerdown',e=>{
     if(!isCompact()||e.pointerType!=='mouse'||e.button!==0||e.target.closest('.card,.wired-board-zoom'))return;
     state={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
     viewport.style.cursor='grabbing';
   });
   viewport.addEventListener('pointermove',e=>{
     if(!state)return;
     if(Math.abs(e.clientX-state.x)+Math.abs(e.clientY-state.y)>4){
       viewport.scrollLeft=state.left-(e.clientX-state.x);
       viewport.scrollTop=state.top-(e.clientY-state.y);
     }
   });
   ['pointerup','pointercancel','pointerleave'].forEach(evt=>viewport.addEventListener(evt,()=>{state=null;viewport.style.cursor=''}));
 }
 function afterRender(){
   attachPan(document.getElementById('human-network'));
   attachPan(document.querySelector('#gallery-featured .gallery-feature-network'));
   if(raf)cancelAnimationFrame(raf);
   refresh(); // measure actual final card bounds before the physical flight starts
 }
 window.addEventListener('resize',queue,{passive:true});
 window.WiredResponsive={setFocus,focusForCard,afterRender,refresh:queue};
 setFocus('player');
})();
