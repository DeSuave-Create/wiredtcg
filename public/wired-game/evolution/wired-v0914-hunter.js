/* WIRED v0.91.4 — Head Hunter loss notification BEFORE card refill.
   Presentation-only; engine/turn/scoring are untouched. */
(()=>{'use strict';
 function notice(kind,ai,classification,proceed,decision='recruit'){
  let dlg=document.getElementById('wired-v0914-hunter-loss');
  if(!dlg){
   dlg=document.createElement('dialog');dlg.id='wired-v0914-hunter-loss';
   dlg.setAttribute('aria-label','Head Hunter loss announcement');
   dlg.innerHTML='<div class="wired-v0914-loss-shell"><div class="wired-v0914-loss-kicker">⚠ HEAD HUNTER · DEFENSE FAILED</div><h2>YOU LOST THE HEAD HUNTER</h2><p id="wired-v0914-loss-message"></p><div class="wired-v0914-stolen"><img id="wired-v0914-stolen-art" alt=""><strong id="wired-v0914-stolen-name"></strong></div><small>Your hand is refilled after you acknowledge this result.</small><button type="button" id="wired-v0914-loss-continue">CONTINUE · RESOLVE THE STEAL</button></div>';
   document.body.append(dlg);
   dlg.addEventListener('cancel',e=>e.preventDefault());
  }
  dlg.dataset.huntSource=kind.toLowerCase().includes('seal')?'seal':'hunter';
  document.getElementById('wired-v0914-loss-message').textContent=ai+' has won the '+kind+' and will '+(decision==='discard'?'discard':'recruit')+' your Classification:';
  document.getElementById('wired-v0914-stolen-name').textContent=classification.label;
  const img=document.getElementById('wired-v0914-stolen-art');img.src='assets/cards/'+classification.type+'.webp';img.alt=classification.label;
  document.getElementById('wired-v0914-loss-continue').onclick=()=>{dlg.close();proceed()};
  if(!dlg.open)dlg.showModal();
 }
 // Solo wraps its existing global gameplay function. No existing Solo code edited.
 function attachSolo(){
  if(document.getElementById('player-board')||typeof window.completeHunter!=='function')return;
  if(window.completeHunter.__wired0914)return;
  const original=window.completeHunter;
  const wrapper=function(success,replaceId,decision){
   let evt=null;
   try{evt=(typeof g!=='undefined')?g?.hunter:null}catch(_){return original.apply(this,arguments)}
   if(success&&evt?.attacker===1&&evt?.defender===0&&!evt._wired0914Announced){
    evt._wired0914Announced=true;
    const type=evt.targetType;
    const label=typeof d==='function'?d(type).label:type.toUpperCase();
    const ai=typeof g!=='undefined'?g.players[1].name:'AI opponent';
    notice(evt.sealed?'Seal the Deal event':'Head Hunter counter battle',ai,{type,label},()=>original.call(this,success,replaceId,decision),decision);
    return;
   }
   return original.apply(this,arguments);
  };
  wrapper.__wired0914=true;window.completeHunter=wrapper;
 }
 // FFA wraps only the final resolution entrypoint. The original game engine
 // performs the transfer and refill after the acknowledgment, unchanged.
 function attachFFA(){
  const proto=window.WiredFFA?.Game?.prototype;
  if(!proto||proto.finishHunt.__wired0914)return;
  const original=proto.finishHunt;
  const wrapper=function(replacement,decision){
   const e=this.event;
   if(e?.kind==='hunter'&&e.defender===0&&e.attacker!==0&&e.stage==='apply-hunt'&&!e._wired0914Announced){
    e._wired0914Announced=true;
    e.huntChoice={replaceId:replacement,decision:decision||'recruit'};
    e.stage='announce-loss';
    return {ok:true,pending:true};
   }
   if(e?.kind==='hunter'&&e.stage==='announce-loss')e.stage='apply-hunt';
   return original.call(this,replacement,decision);
  };
  wrapper.__wired0914=true;proto.finishHunt=wrapper;
 }
 window.WiredV0914Hunter={notice,attachSolo,attachFFA};
 function boot(){attachSolo();attachFFA()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
