/* WIRED TCG v0.89 — Chibi presentation layer.
 * READ ONLY: game state and event logs; no play/attack/AI/turn hooks or mutations.
 * Same characters in Solo and FFA; user approval required before replacing original card art.
 */
(()=>{'use strict';
 const names={
  security:'SECURITY SPECIALIST',facilities:'FACILITIES',supervisor:'SUPERVISOR',
  fieldtech:'FIELD TECH',hunter:'HEAD HUNTER',seal:'SEAL THE DEAL',
  analyst:'ANALYST',vendor:'VENDOR'
 };
 const details={
  security:'Blocks HACKED attempts',facilities:'Blocks POWER OUTAGE attempts',
  supervisor:'Blocks NEW HIRE attempts',fieldtech:'Extra equipment move per turn',
  hunter:'Attempts to steal a rival Classification',seal:'Unblockable Classification steal',
  analyst:'Audit event character cameo',vendor:'Character concept gallery'
 };
 const colors={security:'#ffbd57',facilities:'#fcd870',supervisor:'#83ea87',
  fieldtech:'#68d7ff',hunter:'#57baff',seal:'#c3a4ff',analyst:'#63dcbe',vendor:'#f2b960'};
 const classTypes=new Set(['security','facilities','supervisor','fieldtech']);
 const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const asset=t=>window.WiredV090?.characterAsset?.(t)||('assets/characters/'+t+'.webp');
 let stage=null,queue=[],active=false,hideTimer=null,hostTimer=null;
 let soloState=null,ffaState=null,shieldKey='';
 // Hold each character on screen for six seconds (including reduced-motion mode).
 const DISPLAY_MS=6000;
 const displayTime=()=>DISPLAY_MS;
 function locateNeutral(e){
  const neutral=document.querySelector('.neutral')||document.querySelector('.internet-spine');
  if(!neutral){e.classList.remove('wired-v0914-neutral-cameo');return;}
  const b=neutral.getBoundingClientRect();
  const slot=neutral.querySelector('.wired-neutral-cameo-slot');
  if(slot&&getComputedStyle(slot).display!=='none'){const sr=slot.getBoundingClientRect();if(sr.height>=48){const height=Math.min(180,sr.height),width=Math.min(155,sr.width);e.classList.add('wired-v0914-neutral-cameo');e.style.setProperty('--wired-v0914-left',`${Math.round(sr.left+(sr.width-width)/2)}px`);e.style.setProperty('--wired-v0914-top',`${Math.ceil(sr.top)}px`);e.style.setProperty('--wired-v0914-width',`${Math.floor(width)}px`);e.style.setProperty('--wired-v0914-height',`${Math.floor(height)}px`);e.style.setProperty('--wired-cameo-fit','1');return;}}
  e.style.removeProperty('--wired-cameo-fit');
  if(slot){e.classList.remove('wired-v0914-neutral-cameo');return;}
  const deck=document.querySelector('.ffa-deck-remaining')?.getBoundingClientRect();
  const fromDeck=deck&&deck.bottom>b.top&&deck.bottom<b.bottom?deck.bottom+10:b.top+b.height*.70;
  const start=Math.min(b.bottom-75,Math.max(b.top+b.height*.58,fromDeck));
  const height=Math.max(66,Math.min(180,b.bottom-start-8));
  const width=Math.max(65,Math.min(155,b.width-7));
  e.classList.add('wired-v0914-neutral-cameo');
  e.style.setProperty('--wired-v0914-left',`${Math.round(b.left+(b.width-width)/2)}px`);
  e.style.setProperty('--wired-v0914-top',`${Math.round(start)}px`);
  e.style.setProperty('--wired-v0914-width',`${Math.round(width)}px`);
  e.style.setProperty('--wired-v0914-height',`${Math.round(height)}px`);
 }

 function createStage(){
  if(stage)return stage;
  stage=document.createElement('div');stage.id='wired-v089-character-moment';stage.hidden=true;
  stage.setAttribute('role','status');stage.setAttribute('aria-live','polite');
  stage.innerHTML='<div class="wired-v089-character-frame"><img class="wired-v089-avatar" alt=""><div class="wired-v089-character-copy"><small></small><strong></strong><span></span></div></div>';
  document.body.append(stage);return stage;
 }
 function host(){
  // A dialog is in the browser top layer. Mount the *visual-only* cameo inside
  // that top layer so an event character can be seen, without blocking clicks.
  const shield=document.getElementById('wired-shield-announcement');
  if(shield&&!shield.hidden)return shield;
  for(const id of ['event-modal','huntermodal','auditmodal']){
   const d=document.getElementById(id);if(d?.open)return d;
  }
  return document.body;
 }
 function present(){
  if(active||!queue.length)return;
  const item=queue.shift(),e=createStage();active=true;
  const container=host();container.append(e);locateNeutral(e);
  e.classList.toggle('wired-v089-in-event',container!==document.body);
  e.classList.toggle('wired-v089-player',item.player===0&&container===document.body);
  e.style.setProperty('--wired-v089-accent',colors[item.character]||'#64e6c6');
  e.dataset.character=item.character;e.dataset.kind=item.kind||'hire';
  const img=e.querySelector('.wired-v089-avatar');img.src=asset(item.character);img.alt=names[item.character]+' chibi character';
  e.querySelector('small').textContent=item.kicker||'WIRED // CHARACTER ACTIVATED';
  e.querySelector('strong').textContent=names[item.character];
  e.querySelector('span').textContent=item.text||details[item.character];
  e.style.setProperty('--wired-v089-duration',`${displayTime()}ms`);
  e.hidden=false;e.classList.remove('wired-v089-visible');void e.offsetWidth;e.classList.add('wired-v089-visible');
  // Reuse existing global mute setting. Event FX already handles their own cues,
  // so only the hire introduction plays a small UI tone here.
  if(item.kind==='hire')window.WiredFX?.playCue?.('turn');
  // Closing an Audit / Head Hunter dialog or shield must not end the cameo early.
  clearInterval(hostTimer);
  hostTimer=setInterval(()=>{
   locateNeutral(e);
   const h=e.parentElement;
   if(h&&h!==document.body&&(h.hidden||('open' in h&&!h.open))){
    document.body.append(e);e.classList.remove('wired-v089-in-event');
    e.classList.toggle('wired-v089-player',item.player===0);
   }
  },100);
  clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{
   clearInterval(hostTimer);hostTimer=null;
   e.classList.remove('wired-v089-visible');e.hidden=true;active=false;
   setTimeout(present,reduced()?60:120);
  },displayTime());
 }
 function moment(character,text,kicker='CHARACTER ACTIVATED',kind='event',player=0){
  if(document.documentElement.dataset.hf49==='true')return false;
  if(!names[character]||player!==0)return false; // Player actions only; AI never generates a cameo.
  const item={character,text,kicker,kind,player};
  // A current scene is never interrupted. Avoid a long queue during AI turns.
  if(queue.length>=2)queue.shift();
  if(queue.some(x=>x.character===character&&x.kind===kind&&x.text===text))return true;
  queue.push(item);present();return true;
 }
 function snapshot(state,logs){
  return {ref:state,logs:[...logs],classes:state.players.map(p=>new Map((p.classes||[]).map(c=>[c.id,c.type]))),
    bonus:state.players.map((p,i)=>Number(p.stats?.bonus??state.stats?.[i]?.fieldTechMoves??0))};
 }
 function addedLogs(now,prior){
  if(!prior.length)return [];
  const found=now.indexOf(prior[0]);
  if(found===0)return [];
  if(found<0)return now.slice(0,Math.min(now.length,5)).reverse();
  return now.slice(0,found).reverse();
 }
 function logCharacter(line,player=1){
  if(/\b(?:played|used)\s+SEAL THE DEAL\b/i.test(line))
   moment('seal','Unblockable Classification steal','SPECIAL EVENT · SEAL THE DEAL','event',player);
  else if(/\b(?:played|used)\s+HEAD HUNTER\b/i.test(line))
   moment('hunter','A rival Classification is targeted','EVENT · HEAD HUNTER','event',player);
  else if(/\b(?:began AUDIT|AUDITED)\b/i.test(line))
   moment('analyst','Computer network under review','EVENT · AUDIT','event',player);
 }
 function observeState(state,mode){
  if(!state?.players)return;
  const logs=mode==='ffa'?(state.messages||[]):(state.log||[]);
  const prev=mode==='ffa'?ffaState:soloState;
  const next=snapshot(state,logs);
  if(mode==='ffa')ffaState=next;else soloState=next;
  if(!prev||prev.ref!==state)return; // Never show cut-ins for initial cards on a new match.
  for(const line of addedLogs(logs,prev.logs)){
   const actor=state.players.findIndex(p=>line.startsWith(p.name+' '));
   logCharacter(line,actor<0?1:actor);
  }
  for(let i=0;i<state.players.length;i++){
   const p=state.players[i];
   for(const [id,type] of next.classes[i]){
    if(classTypes.has(type)&&!prev.classes[i]?.has(id)){
     // Stolen class cards have the same identity (same id) and may be new
     // to this player's board: use a neutral gained moment instead of a hire.
     const stolen=prev.classes.some((m,j)=>j!==i&&m?.has(id));
     moment(type,stolen?'Classification acquired':details[type],
      stolen?'CLASSIFICATION ACQUIRED':'CLASSIFICATION JOINED','hire',i);
    }
   }
   if(next.bonus[i]>(prev.bonus[i]||0)&&next.classes[i].size){
    if([...next.classes[i].values()].includes('fieldtech'))
     moment('fieldtech','Bonus equipment move used','FIELD TECH · EXTRA MOVE','bonus',i);
   }
  }
 }
 function observeFFA(state){observeState(state,'ffa')}
 function observeShield(){
  const el=document.getElementById('wired-shield-announcement');
  if(!el||el.hidden){shieldKey='';return}
  const message=el.querySelector('#wired-shield-message')?.textContent||'';
  if(!message||message===shieldKey)return;
  shieldKey=message;
  const m=/^(Security Specialist|Facilities|Supervisor) blocks your (Hacked|Power Outage|New Hire)/i.exec(message);
  if(!m)return;
  const t={'security specialist':'security','facilities':'facilities','supervisor':'supervisor'}[m[1].toLowerCase()];
  // CLASSIFICATION PROTECTION: AI stopped the human attacker; suppress rival Chibi.
  return;
 }
 function addGallery(){
  const modal=document.createElement('dialog');modal.id='wired-v089-character-gallery';
  modal.setAttribute('aria-label','WIRED character gallery');
  const inner=document.createElement('div');inner.className='wired-v089-gallery-window';
  const head=document.createElement('div');head.className='wired-v089-gallery-header';
  const title=document.createElement('div');title.innerHTML='<small>WIRED TCG · CHARACTER ART</small><h2>MEET THE CHARACTERS</h2><p>Our original characters, reimagined in stylized 3D Chibi art. Existing cards and gameplay remain unchanged.</p>';
  const close=document.createElement('button');close.type='button';close.className='wired-v089-gallery-close';close.textContent='✕ CLOSE';close.onclick=()=>modal.close();head.append(title,close);
  const grid=document.createElement('div');grid.className='wired-v089-gallery-grid';
  for(const t of Object.keys(names)){
   const fig=document.createElement('figure');fig.className='wired-v089-gallery-character';fig.style.setProperty('--accent',colors[t]);
   const image=document.createElement('img');image.src=asset(t);image.alt=names[t]+' original chibi redesign';image.loading='lazy';
   const cap=document.createElement('figcaption');const b=document.createElement('b');b.textContent=names[t];
   const sm=document.createElement('small');sm.textContent=details[t];cap.append(b,sm);fig.append(image,cap);grid.append(fig);
  }
  const note=document.createElement('p');note.className='wired-v089-gallery-note';note.textContent='Analyst and Vendor currently appear as character concepts; they do not add new card types or rules. Analyst also makes a visual cameo during Audit.';
  inner.append(head,grid,note);modal.append(inner);document.body.append(modal);
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  for(const selector of ['#guide-modal .modal-card','#rules']){
   const box=document.querySelector(selector);if(!box)continue;
   const btn=document.createElement('button');btn.type='button';btn.className='wired-v089-gallery-open';btn.textContent='✦ MEET THE CHARACTERS';
   btn.onclick=()=>{const dlg=box.closest('dialog');if(dlg?.open)dlg.close();modal.showModal()};
   box.append(btn);
  }
 }
 function boot(){createStage();addGallery();
  if(document.getElementById('score0')){
   setInterval(()=>{
    // The Solo game is a top-level lexical variable, not window.g. Reading it
    // does not replace any Solo function or change its gameplay.
    try{if(typeof g!=='undefined'&&g?.players)observeState(g,'solo')}catch(_){}
    observeShield();
   },150);
  }else{
   setInterval(observeShield,250);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 window.WiredV089={observeFFA,moment,characters:names};
})();
