/* WIRED v0.91.7 targeted update — visual-only confirmation for reserved HUMAN draws.
   The caller owns deck reservation and commits cards only AFTER confirmation. */
(function(){'use strict';
 let active=null,dialog=null;
 const labels={cable2:'CABLING ×2',cable3:'CABLING ×3',outage:'POWER OUTAGE',newhire:'NEW HIRE',fieldtech:'FIELD TECH',hunter:'HEAD HUNTER',seal:'SEAL THE DEAL',security:'SECURITY SPECIALIST'};
 // Resolve against the actual game document, regardless of dialogs/style wrappers.
 const cardAsset=(type)=>new URL('assets/cards/'+String(type).trim().toLowerCase()+'.webp',document.baseURI);
 function loadCardImage(img,type){
  const url=cardAsset(type);let attempts=0;
  img.loading='eager';img.decoding='sync';
  img.addEventListener('load',()=>{img.classList.remove('wired-draw-image-error');img.removeAttribute('title')});
  img.addEventListener('error',()=>{
   if(attempts++===0){
    // A transient WebView2/local-server cache failure must not leave a blank card.
    const retry=new URL(url.href);retry.searchParams.set('wired-retry','1');
    img.src=retry.href;return;
   }
   img.classList.add('wired-draw-image-error');
   img.title='Original card image could not be loaded: '+url.pathname;
   console.error('[WIRED draw] Failed to load original card artwork:',url.href);
  });
  img.src=url.href;
 }
 function ensure(){
  if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='wired-draw-reveal';
  dialog.setAttribute('aria-labelledby','wired-draw-title');
  dialog.setAttribute('aria-describedby','wired-draw-description');
  dialog.innerHTML='<div class="wired-draw-shell"><div class="wired-draw-kicker">◈ WIRED // DRAW PHASE</div><h2 id="wired-draw-title">CARDS DRAWN</h2><p id="wired-draw-description">Review your new cards before they are added to your hand.</p><div class="wired-draw-cards" role="list"></div><div class="wired-draw-bottom"><span class="wired-draw-count" aria-live="polite"></span><button type="button" class="wired-draw-accept">ADD CARDS TO HAND ❯❯</button></div></div>';
  dialog.addEventListener('cancel',e=>e.preventDefault());
  dialog.querySelector('.wired-draw-accept').addEventListener('click',()=>{
   if(!active)return;
   const finish=active.finish;active=null;dialog.close();finish();
  });
  document.body.append(dialog);
  return dialog;
 }
 function show(cards,finish){
  if(active||!Array.isArray(cards)||!cards.length||typeof finish!=='function')return false;
  const dlg=ensure();active={finish};window.WiredAudio?.play("draw");
  const container=dlg.querySelector('.wired-draw-cards');container.replaceChildren();
  for(const type of cards){
   const item=document.createElement('div');item.className='wired-draw-item';item.setAttribute('role','listitem');
   const img=document.createElement('img');img.alt=labels[type]||String(type).replace(/([A-Z])/g,' $1').toUpperCase();img.draggable=false;loadCardImage(img,type);
   const label=document.createElement('span');label.textContent=labels[type]||type.toUpperCase();
   item.append(img,label);container.append(item);
  }
  const count=cards.length;dlg.querySelector('.wired-draw-count').textContent=count+' card'+(count===1?'':'s')+' drawn';
  dlg.querySelector('.wired-draw-accept').textContent='ADD '+count+' CARD'+(count===1?'':'S')+' TO HAND ❯❯';
  dlg.showModal();dlg.querySelector('.wired-draw-accept').focus();return true;
 }
 function hide(){active=null;if(dialog?.open)dialog.close()}
 window.WiredDrawReveal={show,hide,isOpen:()=>!!dialog?.open};
})();
