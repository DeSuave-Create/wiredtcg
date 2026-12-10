/* WIRED v0.91: mode-screen character identity, no game-state changes. */
(()=>{'use strict';
 const people=[['analyst','Analyst'],['facilities','Facilities'],['fieldtech','Field Tech'],['hunter','Head Hunter'],['security','Security Specialist'],['supervisor','Supervisor'],['vendor','Vendor'],['seal','Seal the Deal']];
 const valid=new Set(people.map(x=>x[0])),key='wired.playerCharacter';
 const styles=['classic','scifi','tron','space','fantasy','astral'],modes=['solo','ffa'];
 const readLocal=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
 const savedAppearance=window.WiredInitialAppearance||{};
 const savedCharacter=savedAppearance.character??readLocal(key),savedStyle=savedAppearance.style??readLocal('wired.characterStyle'),savedMode=savedAppearance.mode??readLocal('wired.menuMode');
 const canCharacter=c=>valid.has(c)&&window.WiredProgression?.hasCharacter(c)!==false;
 const canStyle=s=>styles.includes(s)&&window.WiredProgression?.hasStyle(s)!==false;
 let selected=canCharacter(savedCharacter)?savedCharacter:(canCharacter('fieldtech')&&window.WiredProgression?.profile?'fieldtech':canCharacter('hunter')?'hunter':people.find(([id])=>canCharacter(id))?.[0]||'fieldtech'),style=canStyle(savedStyle)?savedStyle:'classic',modeChoice=modes.includes(savedMode)?savedMode:'solo';
 const difficultyNames=['Recruit','Technician','Specialist','Mastermind','Overlord'];
 const difficultyDescriptions=['Learn network development.','Balanced opponents using the former Standard AI.','Self-first strategy and predictive threats.','Advanced tactical combinations and final-round timing.','Card counting, probability and competitive planning.'];
 let difficulty=3;try{const saved=Number(localStorage.getItem('wired.aiDifficulty'));if(Number.isInteger(saved)&&saved>=1&&saved<=5)difficulty=saved}catch(_){}
 function paintDifficulty(){const modeIcons={classic:["♟","♜","⌘","↗"],scifi:["◎","✛","▣","⇥"],tron:["◇","⨯","▦","⇢"],space:["★","⚔","◉","➤"],fantasy:["♞","⚔","♜","✦"],astral:["◇","✧","⬡","❖"]};const theme=document.documentElement.dataset.wiredStyle||"classic";document.querySelectorAll("#wired-v0985-mode-selection .symbol").forEach((el,i)=>el.textContent=(modeIcons[theme]||modeIcons.classic)[i]);const box=document.getElementById('wired-difficulty');if(!box)return;box.hidden=!['solo','ffa'].includes(modeChoice);const input=document.getElementById('wired-ai-level');input.value=difficulty;input.style.setProperty('--difficulty-fill',((difficulty-1)*25)+'%');box.querySelectorAll('.difficulty-steps [data-level]').forEach(step=>step.dataset.selected=String(Number(step.dataset.level)===difficulty));input.setAttribute('aria-valuetext',difficultyNames[difficulty-1]);document.getElementById('wired-ai-label').textContent=difficultyNames[difficulty-1]+' · '+difficulty+'/5';document.getElementById('wired-ai-description').textContent=difficultyDescriptions[difficulty-1];}
 let lastSuggestedAI='MicroForge AI';
 let appearanceWrite=Promise.resolve();
 function updateStylePicker(){
  document.querySelectorAll('[data-style-option]').forEach(btn=>{
   const chosen=btn.dataset.styleOption===style;
   btn.setAttribute('aria-pressed',String(chosen));
  });
  const status=document.getElementById('wired-v0911-style-status');
  if(status)status.textContent=({classic:'CLASSIC',scifi:'SCI-FI',tron:'TRON',space:'GALACTIC WARS',fantasy:'FANTASY',astral:'ASTRAL'}[style]||'CLASSIC')+' ACTIVE';
  document.documentElement.dataset.wiredStyle=style;
  const aiField=document.getElementById('wired-v0985-solo-ai');
  if(aiField){const next=WiredAIRosters.first(style);if(!aiField.value.trim()||aiField.value.trim()===lastSuggestedAI)aiField.value=next;lastSuggestedAI=next;}
 }
 function updateModePicker(){
  paintDifficulty();window.WiredDynamicUI?.configure(modeChoice);
  document.querySelectorAll('.mode[data-mode]').forEach(btn=>{
   const chosen=btn.dataset.mode===modeChoice;
   btn.setAttribute('aria-pressed',String(chosen));
  });
  document.querySelectorAll('.wired-v0985-options[data-config]').forEach(box=>{box.hidden=box.dataset.config!==modeChoice});
  const join=document.getElementById('joinPanel');if(join)join.classList.toggle('show',modeChoice==='join');
  const host=document.getElementById('hostPanel');if(host&&modeChoice!=='host')host.classList.remove('show');
  const start=document.getElementById('wired-v0985-start');if(start){start.disabled=!modeChoice;start.textContent=modeChoice==='host'?'START GAME · HOST LAN ❯':modeChoice==='join'?'START GAME · JOIN LAN ❯':'START GAME ❯'}
  const summary=document.getElementById('wired-v0985-summary');
  if(summary)summary.textContent=modeChoice?`${({classic:'Classic',scifi:'Sci-Fi',tron:'Tron',space:'Galactic Wars',fantasy:'Fantasy',astral:'Astral'}[style]||'Classic')} · ${people.find(p=>p[0]===selected)?.[1]} · ${{solo:'Solo vs AI',ffa:'Free-for-All',host:'Host LAN',join:'Join LAN'}[modeChoice]}`:'Select a game mode to continue.';
 }
 function pickMode(choice){
  if(!['solo','ffa'].includes(choice)||choice===modeChoice)return;
  modeChoice=choice;updateModePicker();save();window.WiredAudio?.play('mode-select',style);
 }
 async function startSelected(){
  if(!modeChoice)return false;
  if(window.WiredProgression?.hasCharacter(selected)===false||window.WiredProgression?.hasStyle(style)===false)return false;
  const current=modeChoice;
  if(style==='astral')window.WiredAudio?.play('launch',style);
  const start=document.getElementById('wired-v0985-start');if(start)start.disabled=true;
  try{
   await window.WiredMenuTransition?.whenIdle();
   await Promise.race([save(),new Promise(ok=>setTimeout(ok,650))]);
   window.WiredDynamicUI?.lockMatch();
   if(current==='host'){if(typeof window.startHosting==='function')await window.startHosting();return true}
   if(current==='join'){if(typeof window.joinLan==='function')window.joinLan();return true}
   const params=new URLSearchParams({from:'menu',character:selected,style,difficulty:String(difficulty)});
   params.set('dynamic',window.WiredDynamicUI?.selectionParam()||'');
   if(current==='solo'){
    params.set('name',document.getElementById('wired-v0985-company')?.value?.trim()||'Company Alpha');
    params.set('rival',document.getElementById('wired-v0985-solo-ai')?.value?.trim()||WiredAIRosters.first(style));
   }else{
    params.set('name',document.getElementById('wired-v0985-ffa-company')?.value?.trim()||'Company Alpha');
    params.set('ai',document.getElementById('wired-v0985-ai-count')?.value||'5');
   }
   const url=(window.WiredMatchConfig?window.WiredMatchConfig.stash((current==='solo'?'index.html':'ffa.html')+'?'+params.toString()):(current==='solo'?'index.html':'ffa.html')+'?'+params.toString());
   if(window.WiredMotion)await window.WiredMotion.navigate(url);else location.href=url;
   return true;
  }finally{if(start)start.disabled=false}
 }
 function queueAppearanceWrite(){
  // Serialize local AppData writes: rapid style/character clicks cannot race.
  if(location.protocol!=='http:'&&location.protocol!=='https:')return Promise.resolve();
  const payload={style,character:selected,mode:modeChoice};
  appearanceWrite=appearanceWrite.catch(()=>{}).then(()=>window.WiredWeb.request('/__wired/appearance',{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true
  })).catch(()=>{});
  return appearanceWrite;
 }
 function persistStyle(){
  try{localStorage.setItem('wired.characterStyle',style)}catch(_){}
  return queueAppearanceWrite();
 }
 function chooseStyle(choice){
  if(!['classic','scifi','tron','space','fantasy','astral'].includes(choice))return;
  if(window.WiredProgression?.hasStyle(choice)===false){window.WiredProgression.open('styles');return;}
  if(window.WiredMenuTransition)return window.WiredMenuTransition.request(choice);
  commitStyle(choice);
 }
 function commitStyle(choice){if(choice===style)return;window.WiredCharacterTransition?.cancel();style=choice;paint();persistStyle();window.WiredAudio?.play('style-select',style);}
 function paint(){
  updateStylePicker();
  const root=document.getElementById('wired-v091-launch-cards');if(!root)return;
  root.querySelectorAll('button').forEach(btn=>{
   btn.setAttribute('aria-pressed',String(btn.dataset.character===selected));
   btn.setAttribute('aria-label',people.find(([id])=>id===btn.dataset.character)?.[1]||btn.dataset.character);
   const img=btn.querySelector('img');const src=`assets/characters/${style==='classic'?'':style+'/'}${btn.dataset.character}.webp`;
   if(img?.getAttribute('src')!==src)img.src=src;
  });
  const label=document.getElementById('wired-v091-picked');if(label)label.textContent=(people.find(([id])=>id===selected)?.[1]||'Analyst').toUpperCase()+' SELECTED';
  const name=people.find(([id])=>id===selected)?.[1]||'Head Hunter';
  const hero=document.getElementById('wired-showcase-img');if(hero){const src=`assets/characters/${style==='classic'?'':style+'/'}${selected}.webp`;if(hero.getAttribute('src')!==src)hero.src=src;hero.alt=name;hero.dataset.character=selected;}
  const heroName=document.getElementById('wired-showcase-name');if(heroName)heroName.textContent=name.toUpperCase();
  updateModePicker();
 }
 function save(){
  try{localStorage.setItem(key,selected);localStorage.setItem('wired.menuMode',modeChoice)}catch(_){}
  try{localStorage.setItem('wired.characterStyle',style)}catch(_){}
  return queueAppearanceWrite();
 }
 function select(char,direction,source){if(!valid.has(char))return;if(window.WiredProgression?.hasCharacter(char)===false){window.WiredProgression.open('characters',char);return;}if(char===selected)return;const dir=direction??(people.findIndex(p=>p[0]===char)>people.findIndex(p=>p[0]===selected)?1:-1);const commit=()=>{selected=char;paint();save();window.WiredAudio?.play('character-select',style)};if(window.WiredCharacterTransition)window.WiredCharacterTransition.slide(commit,dir,source);else commit();}
 async function enter(mode){if(mode!=='solo'&&mode!=='ffa')return;
  await Promise.race([save(),new Promise(ok=>setTimeout(ok,650))]);
  location.href=(window.WiredMatchConfig?window.WiredMatchConfig.stash((mode==='solo'?'index.html':'ffa.html')+'?character='+encodeURIComponent(selected)):(mode==='solo'?'index.html':'ffa.html')+'?character='+encodeURIComponent(selected));
 }
 function boot(){
  const root=document.getElementById('wired-v091-launch-cards');if(!root)return;
  for(const [id,name] of people){
   const b=document.createElement('button');b.type='button';b.className='wired-v091-launch-choice';b.dataset.character=id;b.setAttribute('aria-label','Play as '+name);b.onclick=()=>select(id,undefined,'thumbnail');
   const img=document.createElement('img');img.alt='';img.src=`assets/characters/${style==='classic'?'':style+'/'}${id}.webp`;img.loading='eager';
   const text=document.createElement('span');text.textContent=name;b.append(img,text);root.append(b);
  }
  document.querySelectorAll('[data-style-option]').forEach(btn=>{
   btn.addEventListener('click',()=>chooseStyle(btn.dataset.styleOption));
  });
  const step=delta=>{const available=people.filter(([id])=>window.WiredProgression?.hasCharacter(id)!==false);if(!available.length)return;const index=available.findIndex(p=>p[0]===selected);select(available[(index+delta+available.length)%available.length][0],delta);};
  document.getElementById('wired-prev-char')?.addEventListener('click',()=>step(-1));
  document.getElementById('wired-next-char')?.addEventListener('click',()=>step(1));
  document.getElementById('wired-ai-level')?.addEventListener('input',e=>{difficulty=Number(e.target.value);paintDifficulty();try{localStorage.setItem('wired.aiDifficulty',String(difficulty))}catch(_){}window.WiredAudio?.play('mode-select',style)});
  paint();
  window.WiredMenuTransition?.init(style,commitStyle);window.WiredProgression?.paintLocks();
  // Cache the restored, validated selection without overwriting existing AppData on boot.
  try{localStorage.setItem(key,selected);localStorage.setItem('wired.characterStyle',style);localStorage.setItem('wired.menuMode',modeChoice)}catch(_){}
 }
 window.WiredV091Launch={enter,select,chooseStyle,pickMode,startSelected,getStyle:()=>style,getSelected:()=>selected,getMode:()=>modeChoice};
 function mountCurrentMenu(){
  const template=document.getElementById('wired-current-menu');
  if(!template)return;
  const content=template.content.cloneNode(true);
  const name=people.find(([id])=>id===selected)[1];
  document.documentElement.dataset.wiredStyle=style;
  const hero=content.querySelector('#wired-showcase-img');
  hero.src=`assets/characters/${style==='classic'?'':style+'/'}${selected}.webp`;
  hero.alt=name;hero.dataset.character=selected;
  content.querySelector('#wired-showcase-name').textContent=name.toUpperCase();
  content.querySelector('#wired-v091-picked').textContent=name.toUpperCase()+' SELECTED';
  content.querySelector('#wired-v0911-style-status').textContent=({classic:'CLASSIC',scifi:'SCI-FI',tron:'TRON',space:'GALACTIC WARS',fantasy:'FANTASY',astral:'ASTRAL'}[style])+' ACTIVE';
  content.querySelectorAll('[data-style-option]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.styleOption===style)));
  content.querySelectorAll('.mode[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===modeChoice)));
  template.replaceWith(content);
 }
 mountCurrentMenu();
 function bootAndReveal(){boot();window.WiredMenuFirstRender?.ready();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootAndReveal,{once:true});else bootAndReveal();
})();
