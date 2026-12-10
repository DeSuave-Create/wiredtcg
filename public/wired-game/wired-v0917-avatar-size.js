/* WIRED v0.91.7 — match permanent player's Chibi height to hand card height.
 * Does not touch game state, hit testing, cards, or AI avatars.
 */
(function(){'use strict';
 let last=-1,observed=null,observer=null,pending=0;
 function queue(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;sync()})}
 function sync(){
  if(document.hidden)return false;
  const stand=document.querySelector('.hand-content > .wired-v091-human, .hand-row > .wired-v091-human');
  const card=document.querySelector('#handcards .hand-card, #hand .card');
  if(!stand||!card)return false;
  const r=card.getBoundingClientRect(),h=Math.round(r.height);
  if(h<40||h>350)return false;
  // Respect each character's real proportions, otherwise a wide character
  // shrinks inside a narrow box even if that box is card-height.
  const image=stand.querySelector('img');
  const ratio=image?.naturalWidth&&image?.naturalHeight
   ?Math.max(.55,Math.min(1.22,image.naturalWidth/image.naturalHeight)):1;
  let width=Math.round(h*ratio);
  const base=stand.parentElement?.getBoundingClientRect();
  const meter=stand.parentElement?.querySelector('#wired-move-meter');
  if(base&&meter){
   // In Solo, park immediately to the RIGHT of Moves Left (not across it).
   const left=Math.max(0,Math.round(meter.getBoundingClientRect().right-base.left+2));
   if(stand.style.left!==left+'px')stand.style.left=left+'px';
  }
  const cardLeft=card.getBoundingClientRect().left;
  // Leave clearance for the first hand card and preserve drag targets.
  if(base){
   const left=base.left+parseFloat(getComputedStyle(stand).left||'0');
   if(cardLeft>left+35)width=Math.min(width,Math.floor(cardLeft-left-4));
  }
  width=Math.max(45,width);
  if(h!==last||stand.style.getPropertyValue('--wired-v0917-avatar-height')!==h+'px'
      ||stand.style.getPropertyValue('--wired-v0917-avatar-width')!==width+'px'){
   stand.style.setProperty('--wired-v0917-avatar-height',h+'px');
   stand.style.setProperty('--wired-v0917-avatar-width',width+'px');last=h;
  }
  if(observer&&card!==observed){observer.disconnect();observer.observe(card);observed=card;}
  return true;
 }
 function boot(){
  if('ResizeObserver'in window)observer=new ResizeObserver(queue);
  // Hand contents and selected cards can be rebuilt each turn; track the new card.
  setInterval(queue,300);
  window.addEventListener('resize',queue,{passive:true});
  document.addEventListener('visibilitychange',queue);
  queue();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 window.WiredAvatarSizing={sync};
})();
