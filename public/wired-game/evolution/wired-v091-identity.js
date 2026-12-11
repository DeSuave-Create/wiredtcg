/* WIRED TCG v0.91 — character identity / ambient reactions.
 * Presentation-only: observes render/state; never modifies game, deck, turns, AI or card rules.
 * Existing original cards and v0.89 six-second cameo remain unchanged.
 */
(()=>{'use strict';
 const characters={analyst:'Analyst',facilities:'Facilities',fieldtech:'Field Tech',hunter:'Head Hunter',security:'Security Specialist',supervisor:'Supervisor',vendor:'Vendor',seal:'Seal the Deal'};
 // Canonical character identity is shared by all six visual styles.
 const characterGenders=Object.freeze({security:'female',analyst:'female',supervisor:'female',facilities:'male',fieldtech:'male',hunter:'male',vendor:'male',seal:'seal'});
 const defaults=['security','analyst','vendor','facilities'];
 const reserve=['fieldtech','supervisor','hunter','seal','analyst','facilities','security','vendor'];
 const valid=id=>Object.prototype.hasOwnProperty.call(characters,id);
 const evo=new URLSearchParams(location.search).has('evolution');
 const key=evo?'wired.evolution.playerCharacter':'wired.playerCharacter';
 const query=new URLSearchParams(location.search).get('character');
 const permitted=id=>valid(id)&&(evo||window.WiredProgression?.hasCharacter(id)!==false);
 let selected=permitted(query)?query:window.WiredProgression?.profile?'fieldtech':'analyst';
 let explicit=permitted(query),currentMatch=null,aiCharacters=[],prev=null;
 if(!explicit){try{const s=localStorage.getItem(key);if(permitted(s))selected=s}catch(_){}}
 else {try{localStorage.setItem(key,selected)}catch(_){}}
 const isFFA=!!document.getElementById('player-board');
 const currentStyle=()=>window.WiredV090?.getStyle?.()||'classic';
 const imageSrc=id=>window.WiredV090?.characterAsset?.(id)||`assets/characters/${currentStyle()==='classic'?'':currentStyle()+'/'}${id}.webp`;
 function assignAI(n){
  const used=new Set([selected]);const ids=[];
  for(let i=0;i<n;i++){
   const preferred=defaults[i]||reserve[i%reserve.length];
   const pick=!used.has(preferred)?preferred:reserve.find(t=>!used.has(t));
   ids.push(pick||preferred);used.add(pick||preferred);
  }
  return ids;
 }
 function ensureMatch(match,n){
  if(!match)return;
  if(match!==currentMatch){currentMatch=match;aiCharacters=assignAI(n);prev=null;window.WiredChibiChat?.reset(match)}
 }
 function makeStand(id,player,index){
  const outer=document.createElement('div');outer.className='wired-v091-stand '+(player?'wired-v091-human':'wired-v091-opponent');
  outer.dataset.character=id;outer.dataset.playerIndex=String(index);outer.dataset.motion='idle';
  outer.setAttribute('role','img');outer.setAttribute('aria-label',characters[id]+' character');
  const im=document.createElement('img');im.alt='';im.draggable=false;im.src=imageSrc(id);
  const caption=document.createElement('span');caption.textContent=characters[id];
  outer.append(im,caption);return outer;
 }
 function attach(parent,id,kind,index){
  if(!parent)return;
  const selector=`.wired-v091-stand[data-player-index="${index}"]`;
  let el=parent.querySelector(':scope > '+selector);
  if(!el||el.dataset.character!==id){el?.remove();el=makeStand(id,kind==='human',index);parent.append(el)}
  const im=el.querySelector('img'),src=imageSrc(id);
  if(im?.getAttribute('src')!==src)im.src=src;
  return el;
 }
 function motion(index,kind){
  if(!['attack','defend','score','turn','win','loss'].includes(kind))return;
  document.querySelectorAll(`.wired-v091-stand[data-player-index="${index}"]`).forEach(el=>{
   el.dataset.motion=kind;
   const stamp=(Number(el.dataset.stamp)||0)+1;el.dataset.stamp=String(stamp);
   setTimeout(()=>{if(el.dataset.stamp===String(stamp))el.dataset.motion='idle'},kind==='win'?2100:1100);
  });
 }
 function syncMotion(state,logs,mode){
  if(!state?.players)return;
  const top=Array.isArray(logs)?logs[0]:null;
  const snapshot={ref:state,top,score:state.players.map(p=>Number(p.score)||0),issues:state.players.map(p=>p.equipment?.reduce((x,n)=>x+(n.issues?.length||0),0)||0),ended:!!state.ended,turn:state.current??state.player};
  const old=prev;prev=snapshot;
  window.WiredChibiChat?.observe(state,logs);
  if(!old||old.ref!==state)return;
  state.players.forEach((p,i)=>{
   if(snapshot.score[i]>old.score[i])motion(i,'score');
   if(snapshot.issues[i]>old.issues[i])motion(i,'defend');
  });
  if(snapshot.turn!==old.turn)motion(snapshot.turn,'turn');
  if(snapshot.ended&&!old.ended){
   const best=Math.max(...snapshot.score);
   state.players.forEach((p,i)=>motion(i,snapshot.score[i]===best?'win':'loss'));
  }
  if(top&&top!==old.top){
   // Use visible log outcomes, not click/hover events; never change success/failure.
   const line=String(top).toLowerCase();
   const a=state.players.findIndex(p=>line.startsWith(p.name.toLowerCase()+' '));
   if(a>=0&&/attack|hacked|outage|new hire|head hunter|audit|seal the deal/.test(line))motion(a,'attack');
   if(/blocked|countered|protected|defended/.test(line)){
    if(a>=0)motion(a,'defend');
   }
  }
 }
 function mountPlayer(mode){
  const root=document.querySelector('.d-profile')||(mode==='ffa'?document.querySelector('.hand-content'):document.querySelector('.hand-row'));
  const stand=attach(root,selected,'human',0);
  if(stand)stand.title='Your character — '+characters[selected];
 }
 function decorateFFA(state,focus){
  if(!state?.players?.length)return;
  ensureMatch(state,state.players.length-1);mountPlayer('ffa');
  for(let i=1;i<state.players.length;i++){
   const id=aiCharacters[i-1];
   attach(document.querySelector(`#gallery-scoreboard .gallery-summary[data-ai="${i}"]`),id,'ai',i);
   attach(document.querySelector(`#ai-boards .ai-board[data-ai="${i}"]`),id,'ai',i);
  }
  syncMotion(state,state.messages,'ffa');
 }
 function decorateSolo(){
  try{
   if(typeof g==='undefined'||!g?.players?.length)return;
   ensureMatch(g,1);mountPlayer('solo');
   attach(document.getElementById('score0'),selected,'human',0);
   attach(document.getElementById('score1'),aiCharacters[0]||'security','ai',1);
   syncMotion(g,g.log,'solo');window.WiredUnifiedUI?.sync(g);
  }catch(_){/* Solo loading/new-match transition; no engine mutation */}
 }
 function updateArt(){
  document.querySelectorAll('.wired-v091-stand').forEach(el=>{
   const id=el.dataset.character;if(!valid(id))return;
   const im=el.querySelector('img'),src=imageSrc(id);
   if(im&&im.getAttribute('src')!==src)im.src=src;
  });
 }
 async function hydrate(){
  if(location.protocol!=='http:'&&location.protocol!=='https:')return;
  try{
   const r=await window.WiredWeb.request('/__wired/appearance',{cache:'no-store'});if(!r.ok)return;
   const data=await r.json();
   if(!explicit&&permitted(data.character)&&data.character!==selected){selected=data.character;currentMatch=null;
    try{localStorage.setItem(key,selected)}catch(_){}}
   if(explicit&&!evo){window.WiredWeb.request('/__wired/appearance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({character:selected})}).catch(()=>{});}
  }catch(_){}
 }
 function boot(){hydrate();
  if(!isFFA){setInterval(decorateSolo,180);}
  // Theme selection can be changed live in either mode: refresh only the art.
  setInterval(updateArt,500);
 }
 window.WiredV091={decorateFFA,decorateSolo,getCharacter:()=>selected,aiCharacter:i=>aiCharacters[i-1]||null,react:motion,characters,characterGenders};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
