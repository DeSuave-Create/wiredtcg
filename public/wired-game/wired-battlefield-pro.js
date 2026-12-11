/* WIRED professional battlefield layer (Classic Free-for-All and Solo vs AI, wide screens).
   Presentation only: it never changes rules, AI, scoring, saves or card data.
   It rearranges existing elements the same way wired-hf49.js does and adds a
   read-only network overview per opponent built from the live match state.
   To restore the previous battlefield, remove the wired-battlefield-pro.css
   <link> and this <script> from ffa.html (Free-for-All) or index.html (Solo). */
(()=>{'use strict';
 const root=document.documentElement,page=root.dataset.wiredPage;if(page!=='ffa'&&page!=='solo')return;
 const KEY='wired.battlefieldView',$=id=>document.getElementById(id),q=s=>document.querySelector(s);
 // The game's own focused layout takes over below 1500px; leave it untouched there.
 const wide=window.matchMedia('(min-width:1500px) and (min-height:700px)');
 let on=false,view='battle',dock=null,toggle=null,status=null,settings=null,sweep=null;
 try{if(localStorage.getItem(KEY)==='planning')view='planning'}catch(_){}

 const stateOf=(p,n)=>game.online(p,n)?'online':n.parent==null?'floating':'offline';
 function overview(p){
  const groups=[['Switches',p.equipment.filter(n=>n.type==='switch')],['Cabling',p.equipment.filter(n=>n.type==='cable2'||n.type==='cable3')],['Computers',p.equipment.filter(n=>n.type==='computer')]];
  const c={online:0,offline:0,floating:0};p.equipment.forEach(n=>c[stateOf(p,n)]++);
  const MAX=11;
  const row=([label,nodes])=>`<div class="bfpro-row" aria-label="${label}">${nodes.slice(0,MAX).map(n=>{const s=stateOf(p,n),bad=n.issues.length>0;return `<span class="bfpro-mini is-${s}${bad?' is-disabled':''}" title="${html(game.label(n.type))} — ${s.toUpperCase()}${bad?' · '+html(n.issues.map(t=>game.label(t)).join(', ')):''}">${cardImg(n.type,game.label(n.type))}${bad?'<b aria-hidden="true">!</b>':''}</span>`}).join('')}${nodes.length>MAX?`<span class="bfpro-more">+${nodes.length-MAX}</span>`:''}</div>`;
  return `<div class="bfpro-counts"><span class="bfpro-income">+${game.mining(p)}/turn</span><em class="online">${c.online} online</em><em class="offline">${c.offline} offline</em><em class="floating">${c.floating} floating</em></div>`+
   (p.equipment.length?`<div class="bfpro-board">${groups.map(row).join('')}</div>`:'<div class="bfpro-board bfpro-empty">No equipment yet</div>');
 }
 function decorateGallery(){
  if(!on||!game)return;
  document.querySelectorAll('#gallery-scoreboard .gallery-summary').forEach(el=>{
   const p=game.players[Number(el.dataset.ai)];if(!p)return;
   el.querySelector('.bfpro-net')?.remove();
   const net=document.createElement('div');net.className='bfpro-net';net.innerHTML=overview(p);el.append(net);
  });
  const head=q('#gallery-featured .gallery-feature-head');
  if(head&&!head.querySelector('.bfpro-step')&&game.players.length>2){
   const nav=document.createElement('span');nav.className='bfpro-step';
   [[-1,'‹','Previous opponent'],[1,'›','Next opponent']].forEach(([d,t,label])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',label);b.addEventListener('click',e=>{e.stopPropagation();const order=WiredFFA.opponentTurnOrder(game),at=order.indexOf(galleryFocusIndex);selectGalleryOpponent(order[(at+d+order.length)%order.length])});nav.append(b)});
   head.append(nav);
  }
 }
 // Top bar summary, as in the approved preview: turn, whose turn, target, cards left and the colour key.
 function headerStatus(){
  if(!on||!status||!game)return;
  const who=game.ended?'MATCH COMPLETE':game.current===0?'YOUR TURN':html(game.players[game.current].name.toUpperCase())+"'S TURN";
  status.innerHTML=`<span>TURN <b>${game.turn}</b></span><i>·</i><span class="bfpro-who${game.current===0&&!game.ended?' is-you':''}"><b>${who}</b></span><i>·</i><span>FIRST TO <b>${game.target} BTC</b></span><i>·</i><span><b>${game.deck.length}</b> CARDS LEFT</span><span class="bfpro-key"><em class="online">ONLINE</em><em class="offline">OFFLINE</em><em class="floating">FLOATING</em><em class="disabled">! DISABLED</em></span>`;
 }
 // Style, speed, sound and New Game stay one click away inside SETTINGS; the buttons themselves are the game's own.
 const keepOut=el=>el===toggle||el===settings||el.id==='match-meta'||el.matches('[data-wired-guide],.wired-header-back');
 function sweepSettings(){
  const header=q('.ffa-header-right'),panel=settings?.querySelector('.bfpro-settings-panel');if(!header||!panel)return;
  [...header.children].filter(el=>!keepOut(el)).forEach(el=>panel.append(el));
 }
 function dockClasses(){
  if(!on||!dock)return;
  const fresh=q('#player-board .class-dock');
  if(fresh)dock.replaceChildren(fresh);
 }

 if(page==='ffa'){
 // Wrap the game's own renderers; the originals always run first and unchanged.
 const baseGallery=renderGallery,basePlayer=renderPlayer,baseDrop=findDrop,baseRender=render;
 render=function(){const r=baseRender.apply(this,arguments);headerStatus();return r};
 renderGallery=function(){const r=baseGallery.apply(this,arguments);decorateGallery();return r};
 renderPlayer=function(){const r=basePlayer.apply(this,arguments);dockClasses();return r};
 // Classification slots keep working as drop targets after moving beside the hand.
 findDrop=function(x,y){
  if(on){const slot=document.elementFromPoint(x,y)?.closest('#bfpro-dock .class-slot:not(.audit-slot)');if(slot)return {type:'classification',node:null,slot:Number(slot.dataset.slot)}}
  return baseDrop.apply(this,arguments);
 };
 }

 function setView(next){
  view=next==='planning'?'planning':'battle';root.dataset.bfproView=view;
  try{localStorage.setItem(KEY,view)}catch(_){}
  toggle?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  window.WiredResponsive?.afterRender?.();
 }
 function enableSolo(){
  // One opponent, so no opponent list or view switch: the hand runs the full width,
  // your Classifications sit beside your character and the discard pile joins the centre column.
  const row=q('.handbar .hand-row'),info=q('#board>.hf49-info'),zones=$('zones0'),drop=$('dropzone'),actions=q('.hand-row>.hand-actions');
  if(!row||!info||!zones||!drop||!actions)return;
  on=true;root.dataset.bfpro='on';
  row.insertBefore(zones,actions);info.append(drop);
 }
 function disableSolo(){
  on=false;delete root.dataset.bfpro;
  const row=q('.handbar .hand-row'),side=q('.network-side.yours'),zones=$('zones0'),drop=$('dropzone'),hand=$('hand');
  if(side&&zones)side.append(zones);
  if(row&&drop&&hand)hand.after(drop);
 }
 function closeSettings(e){
  const panel=settings?.querySelector('.bfpro-settings-panel');if(!panel||panel.hidden)return;
  if(e.type==='keydown'?e.key!=='Escape':settings.contains(e.target))return;
  panel.hidden=true;settings.firstChild.setAttribute('aria-expanded','false');
 }
 function enable(){
  if(page==='solo')return enableSolo();
  const stage=q('.gallery-stage'),spine=q('.neutral'),hand=q('.handbar'),header=q('.ffa-header-right');
  const log=$('wired-activity-panel'),discard=q('.handbar .ffa-hand-discard');
  if(!stage||!spine||!hand||!header||!log||!discard)return;
  on=true;root.dataset.bfpro='on';
  stage.append(log);spine.append(discard);
  const content=q('.handbar .hand-content');
  dock=document.createElement('div');dock.id='bfpro-dock';(content||hand).append(dock);
  status=document.createElement('div');status.className='bfpro-status';q('.ffa-header-center')?.append(status);
  settings=document.createElement('div');settings.className='bfpro-settings';
  settings.innerHTML='<button type="button" class="bfpro-settings-open" aria-haspopup="true" aria-expanded="false">⚙ SETTINGS</button><div class="bfpro-settings-panel" hidden></div>';
  const opener=settings.firstChild,panel=settings.lastChild;
  opener.addEventListener('click',()=>{panel.hidden=!panel.hidden;opener.setAttribute('aria-expanded',String(!panel.hidden))});
  document.addEventListener('pointerdown',closeSettings,true);document.addEventListener('keydown',closeSettings);
  toggle=document.createElement('div');toggle.className='bfpro-view';toggle.setAttribute('role','group');toggle.setAttribute('aria-label','Battlefield view');
  [['battle','BATTLE','More room for both battlefields'],['planning','PLANNING','Show every opponent network at a glance']].forEach(([id,text,title])=>{const b=document.createElement('button');b.type='button';b.dataset.view=id;b.textContent=text;b.title=title;b.addEventListener('click',()=>setView(id));toggle.append(b)});
  header.prepend(toggle);header.insertBefore(settings,header.querySelector('.wired-header-back'));
  sweepSettings();sweep=new MutationObserver(sweepSettings);sweep.observe(header,{childList:true});
  setView(view);
  if(game)render();
 }
 function disable(){
  if(page==='solo')return disableSolo();
  on=false;delete root.dataset.bfpro;delete root.dataset.bfproView;
  const spine=q('.neutral'),hand=q('.handbar'),log=$('wired-activity-panel'),discard=q('.neutral .ffa-hand-discard');
  if(spine&&log)spine.append(log);
  if(hand&&discard)hand.insertBefore(discard,hand.querySelector('.hand-controls'));
  document.querySelectorAll('.bfpro-net,.bfpro-step').forEach(n=>n.remove());
  sweep?.disconnect();sweep=null;
  const header=q('.ffa-header-right'),guide=header?.querySelector('[data-wired-guide]');
  if(header&&settings)[...settings.querySelectorAll('.bfpro-settings-panel>*')].forEach(el=>header.insertBefore(el,guide||null));
  document.removeEventListener('pointerdown',closeSettings,true);document.removeEventListener('keydown',closeSettings);
  settings?.remove();settings=null;status?.remove();status=null;
  dock?.remove();dock=null;toggle?.remove();toggle=null;
  if(game)render();
 }
 const sync=()=>{if(wide.matches&&!on)enable();else if(!wide.matches&&on)disable()};
 const boot=()=>{sync();wide.addEventListener('change',sync)};
 // Deferred scripts run before DOMContentLoaded; wait for it so wired-hf49.js has arranged the board first.
 if(document.readyState==='complete')boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
