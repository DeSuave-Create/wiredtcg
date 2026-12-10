/* WIRED shared protection announcement. Presentation only; does not mutate a game. */
(function(root){
 'use strict';
 const PROTECTION={
  hacked:{classification:'Security Specialist',attack:'Hacked'},
  outage:{classification:'Facilities',attack:'Power Outage'},
  newhire:{classification:'Supervisor',attack:'New Hire'}
 };
 let display=null;
 function show(attack,classification){
  const info=PROTECTION[attack];if(!info)return false;
  let overlay=document.getElementById('wired-shield-announcement');
  if(!overlay){
   overlay=document.createElement('div');overlay.id='wired-shield-announcement';
   overlay.className='wired-shield-announcement';overlay.setAttribute('role','dialog');
   overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','wired-shield-title');
   overlay.hidden=true;
   overlay.innerHTML='<div class="wired-shield-panel"><div class="wired-shield-kicker">🛡 CLASSIFICATION PROTECTION</div><div class="wired-shield-emblem" aria-hidden="true">✕</div><h2 id="wired-shield-title">ATTACK BLOCKED</h2><p id="wired-shield-message"></p><p class="wired-shield-note">No attack card or move was spent.</p><button type="button" id="wired-shield-continue">CONTINUE ❯❯</button></div>';
   document.body.appendChild(overlay);
  }
  const actual=classification||info.classification;
  overlay.querySelector('#wired-shield-message').textContent=actual+' blocks your '+info.attack+' attempt';
  const button=overlay.querySelector('#wired-shield-continue');
  const close=()=>{overlay.hidden=true;document.removeEventListener('keydown',onKey);};
  const onKey=e=>{if(e.key==='Escape'){e.stopPropagation();close();}};
  button.onclick=close;
  overlay.hidden=false;
  // Presentation-only shared block cue, no card or move consumption.
  root.WiredFX?.playCue?.('blocked');
  document.addEventListener('keydown',onKey);
  button.focus();
  display=overlay;
  return true;
 }
 root.WiredShieldAnnouncement={show,PROTECTION};
})(typeof window!=='undefined'?window:globalThis);
