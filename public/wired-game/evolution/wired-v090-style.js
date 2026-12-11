/* WIRED TCG v0.90 — appearance-only Classic / Sci-Fi styles.
 * Does NOT call game play, alter cards or mutate Solo/FFA engine state.
 * Original assets/cards/*.webp remain untouched.
 */
(()=>{'use strict';
 const evolution=new URLSearchParams(location.search).has('evolution');
 const STYLE_KEY=evolution?'wired.evolution.characterStyle':'wired.characterStyle';
 const characterNames=['security','facilities','supervisor','fieldtech','hunter','seal','analyst','vendor'];
 const valid=x=>evolution?'fantasy':['classic','scifi','tron','space','fantasy','astral'].includes(x)&&window.WiredProgression?.hasStyle(x)!==false?x:'classic';
 const saved=()=>{try{return valid(localStorage.getItem(STYLE_KEY))}catch(_){return 'classic'}};
 const persist=s=>{try{localStorage.setItem(STYLE_KEY,s)}catch(_){}};
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 const requested=new URLSearchParams(location.search).get('style');
 let style=requested?valid(requested):valid(window.WiredInitialAppearance?.style||saved()),pending=style,dialog=null,lastSnap=null,pulseTimer=null;
 if(requested)persist(style);
 const characterAsset=name=>{
  if(!characterNames.includes(name))return 'assets/characters/security.webp';
  return `assets/characters/${style==='classic'?'':style+'/'}${name}.webp`;
 };
 function refreshCharacters(){
  // Characters are the ONLY existing art which switches sources.
  const gallery=document.getElementById('wired-v089-character-gallery');
  if(gallery){
   const ims=gallery.querySelectorAll('.wired-v089-gallery-character img');
   ims.forEach((img,i)=>{const name=characterNames[i];if(name){const url=characterAsset(name);if(img.getAttribute('src')!==url)img.setAttribute('src',url)}});
  }
  const cameo=document.querySelector('#wired-v089-character-moment');
  const name=cameo?.dataset.character;
  if(name&&characterNames.includes(name)){
   const img=cameo.querySelector('.wired-v089-avatar'),url=characterAsset(name);
   if(img&&img.getAttribute('src')!==url)img.setAttribute('src',url);
  }
 }
 function preview(s){
  style=valid(s);
  document.documentElement.dataset.wiredStyle=style;
  document.body?.setAttribute('data-wired-style',style);
  const b=document.getElementById('wired-v090-style-open');
  if(b){b.textContent='◈ STYLE · '+({classic:'CLASSIC',scifi:'SCI-FI',tron:'TRON',space:'GALACTIC WARS',fantasy:'FANTASY',astral:'ASTRAL'}[style]||'CLASSIC');b.title='Change WIRED character and battlefield appearance';}
  refreshCharacters();
  dialog?.querySelectorAll('[data-style-choice]').forEach(btn=>{
   const selected=btn.dataset.styleChoice===style;
   btn.classList.toggle('is-selected',selected);
   btn.setAttribute('aria-pressed',String(selected));
  });
  const text=dialog?.querySelector('#wired-v090-selection-note');
  if(text)text.textContent=({classic:'CLASSIC: original WIRED characters and battlefield.',scifi:'SCI-FI: neon technology, metallic frames, cyber chibis.',tron:'TRON: illuminated energy wings, circuit grids and distinctive role colors.',space:'GALACTIC WARS: starship command panels and heroic armored chibis.',fantasy:'FANTASY: rune-lit citadel interfaces and magical armored chibis.',astral:'ASTRAL: premium Prismana glass, rare metals and advanced space civilization.'})[style];
 }
 // The Windows launcher uses a temporary browser profile, so localStorage alone
 // cannot persist across game restarts. Keep the visual choice in user AppData
 // using the launcher’s loopback-only appearance endpoint.
 function writeLauncherPreference(value){
  if(evolution)return;
  if(location.protocol!=='http:'&&location.protocol!=='https:')return;
  window.WiredWeb.request('/__wired/appearance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({style:value})}).catch(()=>{});
 }
 async function readLauncherPreference(){
  if(evolution)return;
  if(location.protocol!=='http:'&&location.protocol!=='https:')return;
  try{
   const r=await window.WiredWeb.request('/__wired/appearance',{cache:'no-store'});if(!r.ok)return;
   const result=await r.json();
   if(!requested&&!window.WiredInitialAppearance?.style&&!userHasChosenStyle&&!dialog?.open&&!['tron','space','fantasy','astral'].includes(style)&&['classic','scifi','tron','space','fantasy','astral'].includes(result.style)){
    preview(result.style);persist(style);
   }
  }catch(_){}
 }
 let userHasChosenStyle=false;
 function cancel(){pending=saved();preview(pending);dialog?.close()}
 function apply(){userHasChosenStyle=true;pending=style;persist(style);writeLauncherPreference(style);dialog?.close()}
 function createSettings(){
  if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='wired-v090-style-settings';
  dialog.setAttribute('aria-label','WIRED character and battlefield style');
  dialog.innerHTML=`<div class="wired-v090-window">
   <header class="wired-v090-header"><div><small>WIRED // CUSTOMIZE</small><h2>CHARACTER & BATTLEFIELD STYLE</h2><p>Both modes use this setting. Your original cards and game rules never change.</p></div>
    <button type="button" class="wired-v090-x" aria-label="Close style settings">✕</button></header>
   <div class="wired-v090-options" role="group" aria-label="Choose an appearance">
    <button type="button" class="wired-v090-option" data-style-choice="classic" aria-pressed="false">
     <span class="wired-v090-art"><img src="assets/characters/security.webp" alt="Security Specialist in original Classic uniform"></span>
     <strong>CLASSIC</strong><span>Original WIRED · clean neon battlefield</span></button>
    <button type="button" class="wired-v090-option" data-style-choice="scifi" aria-pressed="false">
     <span class="wired-v090-art"><img src="assets/characters/scifi/security.webp" alt="Security Specialist in futuristic Sci-Fi armor"></span>
     <strong>SCI-FI</strong><span>Neon/TRON glows · cyan rails · tech armor</span></button>
    <button type="button" class="wired-v090-option" data-style-choice="tron" aria-pressed="false"><span class="wired-v090-art"><img src="assets/characters/tron/security.webp" alt="Tron Security Specialist"></span><strong>TRON</strong><span>Neon wings and cyber grids</span></button>
    <button type="button" class="wired-v090-option" data-style-choice="space" aria-pressed="false"><span class="wired-v090-art"><img src="assets/characters/space/security.webp" alt="Galactic Wars Security Specialist"></span><strong>GALACTIC WARS</strong><span>Space stars, command bridge and explorer armor</span></button>
    <button type="button" class="wired-v090-option" data-style-choice="fantasy" aria-pressed="false"><span class="wired-v090-art"><img src="assets/characters/fantasy/security.webp" alt="Fantasy Security Specialist"></span><strong>FANTASY</strong><span>Dark runes and enchanted armor</span></button>
    <button type="button" class="wired-v090-option" data-style-choice="astral" aria-pressed="false"><span class="wired-v090-art"><img src="assets/characters/astral/hunter.webp" alt="Astral Head Hunter"></span><strong>ASTRAL</strong><span>Premium Prismana glass and celestial technology</span></button>
   </div>
   <p id="wired-v090-selection-note" class="wired-v090-selection-note" role="status"></p>
   <div class="wired-v090-card-lock"><div><b>♧ ORIGINAL CARDS PRESERVED</b><small>Only the surrounding border receives a subtle futuristic accent. Never new card art.</small></div>
    <div class="wired-v090-card-examples"><img src="assets/cards/computer.webp" alt="Original Computer card"><img src="assets/cards/cable3.webp" alt="Original Cabling card"><img src="assets/cards/hacked.webp" alt="Original Hacked card"></div></div>
   <div class="wired-v090-actions"><button type="button" class="wired-v090-cancel">CANCEL</button><button type="button" class="wired-v090-save">✓ SAVE STYLE</button></div>
  </div>`;
  document.body.append(dialog);
  dialog.querySelector('.wired-v090-x').addEventListener('click',cancel);
  dialog.querySelector('.wired-v090-cancel').addEventListener('click',cancel);
  dialog.querySelector('.wired-v090-save').addEventListener('click',apply);
  dialog.querySelectorAll('[data-style-choice]').forEach(b=>b.addEventListener('click',()=>{if(window.WiredProgression?.hasStyle(b.dataset.styleChoice)===false){const n=dialog.querySelector('#wired-v090-selection-note');n.textContent=window.WiredProgression.profile.styles.find(s=>s.id===b.dataset.styleChoice).description;return;}preview(b.dataset.styleChoice)}));
  dialog.addEventListener('cancel',e=>{e.preventDefault();cancel()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)cancel()});
  return dialog;
 }
 function openSettings(){
  createSettings();pending=saved();preview(pending);
  window.WiredProgression?.paintLocks();if(!dialog.open)dialog.showModal();
 }
 function snap(){
  try{
   const isFFA=!!document.getElementById('player-board');
   const state=isFFA?(typeof game==='undefined'?null:game):(typeof g==='undefined'?null:g);
   const p=state?.players?.[0];if(!p)return null;
   return {
    ref:state, turn:state.turn??0, player:p.name,
    moves:Number(p.moves??0), bonus:Number(p.fieldUsed??0),
    count:Number(p.stats?.moves??0),
    equip:p.equipment?.length??0,equipLayout:(p.equipment||[]).map(n=>`${n.id}:${n.parent??''}`).join('|'),classes:p.classes?.length??0,
    hand:p.hand?.length??0,score:p.score??0,
    issues:p.equipment?.reduce((sum,n)=>sum+(n.issues?.length||0),0)||0
   };
  }catch(_){return null}
 }
 function emitMove(text){
  // Visual-only feedback. Never affect the real card or the player's move budget.
  const anchor=document.querySelector('#move-panel, #wired-move-meter, #hand');
  const box=anchor?.getBoundingClientRect();
  if(!box)return;
  const root=document.createElement('div');root.className='wired-v090-move-emit';
  root.setAttribute('aria-hidden','true');root.textContent=text;
  const x=Math.max(90,Math.min(innerWidth-90,box.left+box.width/2));
  const y=Math.max(80,box.top-18);
  root.style.left=x+'px';root.style.top=y+'px';
  document.body.append(root);
  setTimeout(()=>root.remove(),reduced()?700:1150);
  const board=document.querySelector('#player-board, .network-side.yours');
  if(board){board.classList.remove('wired-v090-board-impact');void board.offsetWidth;board.classList.add('wired-v090-board-impact');
   clearTimeout(pulseTimer);pulseTimer=setTimeout(()=>board.classList.remove('wired-v090-board-impact'),850)}
 }
 function poll(){
  if(document.hidden)return;
  const next=snap();if(!next)return;
  const prev=lastSnap;lastSnap=next;
  if(!prev||prev.ref!==next.ref||prev.turn!==next.turn||prev.player!==next.player)return;
  const spent=(next.moves<prev.moves)||(next.bonus>prev.bonus)||(next.count>prev.count);
  if(!spent)return;
  let label='MOVE COMMITTED';
  if(next.equipLayout!==prev.equipLayout)return; // The physical flight is the only equipment feedback.
  if(next.classes>prev.classes)label='CLASSIFICATION ACTIVATED';
  else if(next.issues<prev.issues)label='SYSTEM RESTORED';
  else if(next.hand<prev.hand)label='CARD PLAYED';
  emitMove(label);
 }
 function boot(){preview(style);createSettings();readLauncherPreference();setInterval(poll,135)}
 window.WiredV090={characterAsset,openSettings,getStyle:()=>style,setStyle:s=>{userHasChosenStyle=true;preview(s);persist(style);writeLauncherPreference(style)},_snap:snap};
 // Apply before first paint when possible, reducing the theme-switch flash.
 document.documentElement.dataset.wiredStyle=style;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
