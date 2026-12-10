/* WIRED TCG 0.98.4 — pre-match roll-off presentation.
 * Starts AFTER mode, style, character and player-count/name selection.
 * The winner's seat is passed to the existing Solo/FFA match setup.
 * Original WIRED chibi art is used; the six-sided dice are CSS elements.
 */
(function(root){'use strict';
 const labels={analyst:'Analyst',facilities:'Facilities',fieldtech:'Field Tech',hunter:'Head Hunter',security:'Security Specialist',supervisor:'Supervisor',vendor:'Vendor',seal:'Seal the Deal'};
 const defaults=['security','analyst','vendor','facilities','fieldtech'];
 const reserve=['fieldtech','supervisor','hunter','seal','analyst','facilities','security','vendor'];
 const facePips={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 let dialog=null,session=null;
 const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 function style(){
  let s=root.WiredV090?.getStyle?.();
  if(!['classic','scifi','tron','space','fantasy','astral'].includes(s)){try{s=localStorage.getItem('wired.characterStyle')}catch(_){}}
  return ['classic','scifi','tron','space','fantasy','astral'].includes(s)?s:'classic';
 }
 function character(){
  const param=new URLSearchParams(location.search).get('character');
  if(Object.prototype.hasOwnProperty.call(labels,param))return param;
  let stored='analyst';try{stored=localStorage.getItem('wired.playerCharacter')}catch(_){}
  return Object.prototype.hasOwnProperty.call(labels,stored)?stored:'analyst';
 }
 function assignCharacters(n){
  const human=character(),used=new Set([human]),out=[human];
  for(let i=1;i<n;i++){
   const wanted=defaults[i-1]||reserve[(i-1)%reserve.length];
   const pick=!used.has(wanted)?wanted:reserve.find(id=>!used.has(id))||wanted;
   out.push(pick);used.add(pick);
  }
  return out;
 }
 function ensureDialog(){
  if(dialog)return dialog;
  dialog=document.getElementById('wired-v0984-roll')||document.createElement('dialog');dialog.id='wired-v0984-roll';
  dialog.setAttribute('aria-label','WIRED — Roll to go first');
  if(!dialog.isConnected)document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();cancel()});
  dialog.addEventListener('click',e=>{
   const control=e.target.closest('[data-roll-action]');if(!control)return;
   const action=control.dataset.rollAction;
   if(action==='roll')roll();else if(action==='continue')continueMatch();else if(action==='cancel')cancel();
  });
  return dialog;
 }
 // Real six-face geometry. Opposite faces sum to seven; the resolved face points forward.
 const faceTurns={1:'rotateY(0deg)',2:'rotateX(90deg)',3:'rotateY(90deg)',4:'rotateY(-90deg)',5:'rotateX(-90deg)',6:'rotateY(180deg)'};
 const resultTurns={1:'rotateY(0deg)',2:'rotateX(-90deg)',3:'rotateY(-90deg)',4:'rotateY(90deg)',5:'rotateX(90deg)',6:'rotateY(180deg)'};
 function die(value,rolling=false){
  const faces=Object.keys(faceTurns).map(n=>{
   const positions=new Set(facePips[n]);
   return `<span class="wd3-face" data-face="${n}" style="--face-turn:${faceTurns[n]}"><span class="wd3-pips">${Array.from({length:9},(_,j)=>`<i class="${positions.has(j)?'on':''}"></i>`).join('')}</span></span>`;
  }).join('');
  return `<span class="wd3-die ${value?'':'is-unrolled'}" role="img" aria-label="${rolling?'Rolling':value?value+' out of 6':'Not rolled'}" data-result="${value||0}"><span class="wd3-camera"><span class="wd3-spin"><span class="wd3-cube" style="--result-turn:${resultTurns[value]||resultTurns[1]}">${faces}</span></span></span></span>`;
 }
 function rollPair(rng=Math.random){return [1+Math.floor(rng()*6),1+Math.floor(rng()*6)]}
 function paint(){
  const s=session;if(!s)return;
  const completed=s.winner!==null;
  const tied=s.round>0&&!completed;
  dialog.dataset.style=s.visualStyle; if(document.documentElement.dataset.evolutionBattleground==='1'){dialog.dataset.rollComplete=String(completed);}
  dialog.innerHTML=`<section class="wired-roll-shell" role="document">
    <div class="wired-roll-kicker">${s.visualStyle==='astral'?'✧ WIRED · ASTRAL · PRISMANA ROLL':s.visualStyle==='space'?'✦ WIRED · GALACTIC WARS · FIRST PLAYER':s.visualStyle==='tron'?'◈ WIRED · DIGITAL ARENA · FIRST PLAYER':s.visualStyle==='fantasy'?'✧ WIRED · ENCHANTED ROLL · FIRST PLAYER':'◈ WIRED · MATCH INITIALIZATION'}</div>
    <h2>⚄ ROLL TO GO FIRST</h2>
    <p class="wired-roll-sub">Highest total of two dice starts · Highest ties reroll only</p>
    <div class="wired-roll-players" data-size="${s.players.length}">${s.players.map((name,i)=>{
     const avatar=s.characters[i],out=s.eliminated.includes(i);
     return `<div class="wired-roll-seat ${completed&&s.winner===i?'is-winner':''} ${out?'is-out':''} ${tied&&s.contenders.includes(i)?'is-tied':''}">
      <div class="wired-roll-name">${i===0?'YOU':'AI '+i} <span>${esc(name)}</span></div>
      <img class="wired-roll-character" src="assets/characters/${s.visualStyle==='classic'?'':s.visualStyle+'/'}${avatar}.webp" alt="${esc(labels[avatar])} chibi">
      <div class="wired-roll-pair">${die(s.rollingPairs?.[i]?.[0]??s.pairs[i]?.[0],!!s.rollingPairs?.[i])}${die(s.rollingPairs?.[i]?.[1]??s.pairs[i]?.[1],!!s.rollingPairs?.[i])}</div><div class="wired-roll-value">${s.rolls[i]??'—'}</div>
      <div class="wired-roll-caption">${completed&&s.winner===i?'★ GOES FIRST':tied&&s.contenders.includes(i)?'TIED · REROLL':out?'PRIOR ROLL':s.rolls[i]?'ROLLED':'READY'}</div>
     </div>`}).join('')}</div>
    <p class="wired-roll-status" role="status">${s.rolling?'Rolling...':completed?'🏆 '+esc(s.players[s.winner])+' goes first!':tied?'Tie for highest roll. Reroll only the tied players.':'All players roll two dice to decide the starting seat.'}</p>
    <div class="wired-roll-actions">
     <button type="button" data-roll-action="cancel" class="wired-roll-cancel">BACK</button>
     ${completed?'<button type="button" data-roll-action="continue" class="wired-roll-primary">CONTINUE TO MATCH ❯</button>':`<button type="button" data-roll-action="roll" class="wired-roll-primary" ${s.rolling?'disabled':''}>⚄ ${tied?'REROLL TIED PLAYERS':'ROLL DICE'}</button>`}
    </div>
    <small class="wired-roll-note">No cards, turns, or moves are used during the roll.</small>
  </section>`;
 }
 function roll(){
  const s=session;if(!s||s.preparing||s.rolling||s.winner!==null)return;
  const motion=root.WiredMotion?.mode?.()||'cinematic';const rollMs=motion==='reduced'?0:motion==='fast'?300:540;dialog.style.setProperty('--wired-dice-roll-ms',rollMs+'ms');
  const contenders=s.round===0?s.players.map((_,i)=>i):[...s.contenders];
  if(!contenders.length)return;
  const next=contenders.map(i=>{const pair=rollPair();return {i,pair,n:pair[0]+pair[1]}});
  s.rollingPairs=Object.fromEntries(next.map(x=>[x.i,x.pair]));
  dialog.classList.remove('hf56t-enter');s.rolling=true;paint();dialog.classList.add('wired-roll-rolling');if(rollMs)root.WiredAudio?.play('dice-roll',s.visualStyle);
  root.setTimeout(()=>{
   if(session!==s)return;
   for(const {i,n,pair} of next){s.rolls[i]=n;s.pairs[i]=pair;}
   const highest=Math.max(...next.map(x=>x.n));
   const highestPlayers=next.filter(x=>x.n===highest).map(x=>x.i);
   {for(const i of contenders)if(!highestPlayers.includes(i)&&!s.eliminated.includes(i))s.eliminated.push(i)}
   s.contenders=highestPlayers.length>1?highestPlayers:[];
   s.winner=highestPlayers.length===1?highestPlayers[0]:null;
   s.round++;s.rolling=false;s.rollingPairs=null;dialog.classList.remove('wired-roll-rolling');paint();root.WiredAudio?.play('dice-result',s.visualStyle);
  },rollMs);
 }
 function complete(){dialog?.classList.remove('hf56t-enter','hf56t-preparing');if(!session)return;const s=session;session=null;root.WiredAudio?.stop();dialog.classList.remove('wired-roll-rolling');dialog.close();document.documentElement.classList.remove('evo-roll-open');return s}
 function continueMatch(){if(!session||session.winner===null||session.rolling)return;const s=complete();s.onComplete(s.winner)}
 function cancel(){if(!session)return;const s=complete();s.onCancel?.()}
 // Prepare actual dice markup, not a second roster screen. A bounded wait avoids
 // hanging the opening if an image is missing. No RNG or turn state changes here.
 function prepare(s,motion){
  s.preparing=true;
  dialog.classList.add('hf56t-preparing');
  paint();dialog.showModal();
  if(document.documentElement.dataset.evolutionBattleground==='1')document.documentElement.classList.add('evo-roll-open');
  const tasks=[];
  for(const img of dialog.querySelectorAll('img'))tasks.push(img.decode?.().catch(()=>{})||Promise.resolve());
  const urls=new Set();
  for(const el of [dialog,...dialog.querySelectorAll('.wired-roll-shell,.wired-roll-seat,.wired-roll-actions button,.wd3-face')]){
   for(const m of getComputedStyle(el).backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g))urls.add(m[1]);
  }
  for(const url of urls){const image=new Image();image.src=url;tasks.push(image.decode?.().catch(()=>{})||Promise.resolve());}
  if(document.fonts?.ready)tasks.push(document.fonts.ready.catch(()=>{}));
  let timeout;
  Promise.race([Promise.allSettled(tasks),new Promise(resolve=>{timeout=root.setTimeout(resolve,1800)})]).then(()=>{
   root.clearTimeout(timeout);
   if(session!==s||!dialog.open)return;
   // Force the final geometry before the first visible frame.
   dialog.getBoundingClientRect();
   s.preparing=false;
   if(motion!=='reduced')dialog.classList.add('hf56t-enter');
   dialog.classList.remove('hf56t-preparing');
   dialog.querySelector('[data-roll-action="roll"]')?.focus({preventScroll:true});
  });
 }
 // The old skip-intro action is unnecessary: the intermediate roster no longer opens.
 function show(names,onComplete,onCancel){
  if(!Array.isArray(names)||names.length<2||names.length>6||names.some(n=>typeof n!=='string')||typeof onComplete!=='function')return false;
  if(session)return false;
  ensureDialog();session={players:names.slice(),characters:assignCharacters(names.length),visualStyle:style(),
   pairs:Array(names.length).fill(null),rolls:Array(names.length).fill(null),round:0,contenders:[],eliminated:[],winner:null,rolling:false,onComplete,onCancel};
  const motion=root.WiredMotion?.mode?.()||(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'reduced':'cinematic');
  prepare(session,motion);
  return true;
 }
 root.WiredFirstRoll={show,die};
 if(typeof module!=='undefined'&&module.exports)module.exports={facePips,rollPair,die,faceTurns,resultTurns};
})(typeof window!=='undefined'?window:globalThis);
