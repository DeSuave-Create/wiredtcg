/* WIRED v0.87 — event and interaction presentation only.
   No calls to game.play/respond/finish/endTurn, no mutation of game state. */
(()=>{'use strict';
 let watchedGame=null,lastEvent=null,lastMessage=null,lastTurn=null;
 const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 function cue(kind){window.WiredFX?.playCue?.(kind)}
 let outcomeTimer=null;
 function announce(title,detail,theme){
  const host=document.getElementById('wired-v087-outcome');if(!host)return;
  clearTimeout(outcomeTimer);
  host.replaceChildren();host.dataset.theme=theme||'success';
  const h=document.createElement('strong');h.textContent=title;
  const p=document.createElement('span');p.textContent=detail;
  host.append(h,p);host.hidden=false;
  host.classList.remove('wired-v087-enter');void host.offsetWidth;host.classList.add('wired-v087-enter');
  outcomeTimer=setTimeout(()=>{host.hidden=true;host.classList.remove('wired-v087-enter')},reduce()?1100:1900);
 }
 function observeFFA(game){if(!game)return;
  const e=game.event;
  const key=e?`${e.kind}:${e.attacker}:${e.defender}:${e.stage}:${e.chain?.length||0}`:null;
  const message=game.messages?.[0]||null;
  if(game!==watchedGame){watchedGame=game;lastEvent=key;lastMessage=message;lastTurn=game.turn;return}
  if(key!==lastEvent){
   if(e && !lastEvent)cue(e.kind==='audit'?'audit':'hunter');
   else if(e&&lastEvent){
    const before=Number(lastEvent.split(':').at(-1));
    if((e.chain?.length||0)>before)cue('counter');
    else if(e.stage==='select-computers'||e.stage==='choose-hunt'){
     cue('success');
     // No gameplay gates: this is a non-interactive caption over existing selection UI.
     announce(e.kind==='audit'?'AUDIT SUCCESSFUL':'HEAD HUNTER SUCCESSFUL',
       e.kind==='audit'?'Select the Computers to return to hand':'Recruit or discard the captured Classification','success');
    }
   }
  }
  if(message&&message!==lastMessage){
   if(/\bAUDIT returned \d+ Computers\b/i.test(message)){
    cue('success');announce('AUDIT SUCCESSFUL',message,'audit');
   }else if(/\bstole\b.*\bfrom\b/i.test(message)){
    cue('success');announce('HEAD HUNTER SUCCESSFUL',message,'hunter');
   }else if(/\b(?:AUDIT|HEAD HUNTER)\b.*\bwas blocked\b/i.test(message)&&!game.lastEventResult){
    cue('blocked');
   }
  }
  if(lastTurn!==null&&game.turn!==lastTurn&&game.current===0)cue('turn');
  lastEvent=key;lastMessage=message;lastTurn=game.turn;
 }
 function observeSolo(){
  // Listen to the existing Solo dialogs; never overwrite Solo functions or handlers.
  for(const [id,tone] of [['auditmodal','audit'],['huntermodal','hunter']]){
   const dialog=document.getElementById(id);if(!dialog)continue;
   const observer=new MutationObserver(records=>{if(records.some(r=>r.attributeName==='open')&&dialog.open)cue(tone)});
   observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  }
  const toast=document.getElementById('event-toast');
  if(toast){let prior=toast.textContent.trim();const observer=new MutationObserver(()=>{
    const next=toast.textContent.trim();if(!next||next===prior)return;prior=next;
    if(/BLOCKED|FAILED/i.test(next))cue('blocked');
    else if(/SUCCESS|SUCCEEDED/i.test(next))cue('success');
    else if(/COUNTER/i.test(next))cue('counter');
   });observer.observe(toast,{childList:true,characterData:true,subtree:true})}
 }
 function boot(){if(document.getElementById('event-modal')){
    const node=document.createElement('div');node.id='wired-v087-outcome';node.hidden=true;
    node.setAttribute('role','status');node.setAttribute('aria-live','polite');document.body.append(node);
   }else observeSolo();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 window.WiredV087={observeFFA};
})();
