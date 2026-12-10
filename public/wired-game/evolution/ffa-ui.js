/* WIRED v0.59 Free-for-All browser interface. Uses genuine WIRED card images.
 * Compact AI previews are read-only; expanded inspection shows the complete tree. */
'use strict';
let game=null,selectedHand=null,inspectIndex=1,selectedAudit=[],aiTimer=null,aiScheduleEpoch=0;
let pendingAINames=null,pendingAIStyle='classic';
let dragState=null, suppressHandClickUntil=0;
let compactTier=0, compactTierTimer=null; // Legacy List data is kept only for compatibility.
// v0.85 presentation-only view state. The FFA game and AI turn engine are untouched.
let opponentView='gallery', galleryFocusIndex=1, galleryLastManualChoice=0; // Gallery is the only visible FFA opponent view.
// v0.86: presentation-only target lock. Never change the real engine target,
// attack eligibility, move costs, or the player's selected card.
let galleryTargetLock=null;
const FFA_OFFENSIVE_CARDS=new Set(['hacked','outage','newhire','audit','hunter','seal']);
function lockGalleryTarget(ai,phase='selection'){
 if(!game||!Number.isInteger(ai)||ai<1||ai>=game.players.length)return;
 galleryTargetLock={ai,phase};galleryFocusIndex=ai;galleryLastManualChoice=Date.now();
 updateGalleryTargetBadge();
}
function updateGalleryTargetBadge(){
 const el=$('gallery-target-lock');if(!el)return;
 const lock=galleryTargetLock;
 const active=!!(lock&&game&&opponentView==='gallery');
 el.hidden=!active;
 if(active)el.textContent='◎ TARGET LOCKED · '+game.players[lock.ai].name;
}
function syncGalleryTargetLock(){
 // The attacker's chosen opponent remains fixed throughout a counter event.
 // Do not release the lock merely because the action consumed its hand card.
 const e=game?.event;
 if(e&&(e.attacker===0||e.defender===0)){
  lockGalleryTarget(e.attacker===0?e.defender:e.attacker,'event');
 }else if(!e && selectedHand===null && !dragState){
  galleryTargetLock=null;
 }
 if(galleryTargetLock)galleryFocusIndex=galleryTargetLock.ai;
 updateGalleryTargetBadge();
}

let auditFailedShowing=false;
let finishedResultPresented=false;
const compactTierNames=['SWITCHES','CABLES','COMPUTERS'];
const $=id=>document.getElementById(id);
const html=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const art=t=>'assets/cards/'+t+'.webp';
let hf52WarningTimer;const notify=t=>{const n=$('notification');n.textContent=t;clearTimeout(hf52WarningTimer);n.classList.toggle('hf52-warning',/^⚠/.test(t));if(n.classList.contains('hf52-warning'))hf52WarningTimer=setTimeout(()=>n.classList.remove('hf52-warning'),3500);};
const cardImg=(t,alt='')=>`<img src="${art(t)}" alt="${html(alt||t)}">`;
const icons=['🟢','🔴','🔵','🟣','🟠','🟡'];
function closeDialog(id){const d=$(id);if(!d)return;if(id==='inspect-modal'){d.hidden=true;return}if(d.open)d.close()}
function showGuide(){$('guide-modal').showModal()}
function setupFromUrl(){const params=new URLSearchParams(location.search);const ai=Number(params.get('ai'));if([1,2,3,4,5].includes(ai))$('ai-count').value=String(ai);if(params.get('from')==='menu'){const name=params.get('name');if(name)$('company').value=name.slice(0,28);document.addEventListener('DOMContentLoaded',()=>startMatch(),{once:true});return;}$('setup').showModal()}
function startMatch(){window.WiredMusic?.resumeMatch();
 const count=Number($('ai-count').value),company=$('company').value.trim()||'Company Alpha';
 pendingAIStyle=WiredAIRosters.currentStyle();
 const rivals=pendingAINames=WiredAIRosters.names(pendingAIStyle,count);
 closeDialog('setup');
 if(window.WiredFirstRoll){window.WiredFirstRoll.show([company,...rivals.slice(0,count)],first=>beginMatch(first),()=>{if(new URLSearchParams(location.search).has('evolution')){parent.postMessage({type:'evolution-forfeit',token:new URLSearchParams(location.search).get('evolution')},location.origin);return;}if(new URLSearchParams(location.search).get('from')==='menu'){if(window.WiredMotion)window.WiredMotion.navigate('launcher.html');else location.href='launcher.html';}else $('setup').showModal()});return;}
 beginMatch(0);
}
function beginMatch(firstPlayer=0){aiScheduleEpoch++;window.WiredTurnTransition?.cancel();window.WiredPhysical?.reset();window.WiredDrawReveal?.hide();window.WiredFFASoloParity?.reset();if(aiTimer)clearTimeout(aiTimer);if(compactTierTimer)clearInterval(compactTierTimer);compactTier=0;galleryFocusIndex=1;galleryLastManualChoice=0;galleryTargetLock=null;game=new WiredFFA.Game(Number($('ai-count').value),{name:$('company').value.trim()||'Company Alpha',firstPlayer,style:pendingAIStyle,aiNames:pendingAINames,difficulty:Number(new URLSearchParams(location.search).get("difficulty")),dynamic:WiredDynamicUI.matchSettings()});game.wiredProgressionId=window.WiredProgression?.newMatch();selectedHand=null;closeDialog('setup');closeDialog('finish-modal');closeDialog('inspect-modal');closeDialog('target-modal');closeDialog('event-modal');closeDialog('audit-failed-modal');closeDialog('wired-trade-modal');closeDialog('wired-final-round-modal');auditFailedShowing=false;finishedResultPresented=false;window.WiredDefeat?.stop();window.WiredVictory?.stop();render();document.documentElement.removeAttribute('data-wired-opening');notify(game.players[firstPlayer].name+' won the dice roll and goes first.');if(game.current!==0)advanceAI(900)}
function line(x1,y1,x2,y2,dead,node){return `<path ${node?`data-wp-child="${node.id}" data-wp-parent="${node.parent}"`:""} class="connection${dead?' dead':''}" d="M${x1} ${y1} Q${x1} ${(y1+y2)/2}, ${(x1+x2)/2} ${(y1+y2)/2} T${x2} ${y2}"/>`}
function layoutNetwork(p){
 const geometry=WiredFFALayout.layoutNetwork(p);
 const connections=geometry.connections.map(c=>line(c.fromX,c.fromY,c.toX,c.toY,!game.online(p,c.node),c.node));
 return {...geometry,connections};
}
// Use the actual WIRED attack card art, not just an OFFLINE issue count.
// Each physical debuff is shown independently, including stacked duplicates.
function issueArtSvg(n){
 if(!n.issues.length)return '';
 const total=n.issues.length;
 const visible=n.issues;
 const cardHeight=total>3?Math.min(29,76/(total-1)):total===3?29:total===2?38:46;
 const start=total>=3?7:total===2?20:35;
 return `<g class="wired-attached-issues" pointer-events="none" aria-label="${html(n.issues.map(t=>game.label(t)).join(', '))}">${visible.map((type,i)=>{
  const cy=start+i*cardHeight;
  const displayWidth=53,displayHeight=total>3?27:Math.min(cardHeight-2,35);
  // Turn a portrait attack card sideways just as in the main Solo battlefield.
  const sourceWidth=displayHeight,sourceHeight=displayWidth;
  return `<g class="wired-issue-layer" data-issue="${type}"><rect x="8" y="${cy}" width="56" height="${displayHeight}" rx="3" fill="#1a0b14" opacity=".94" stroke="#ff5a64" stroke-width="1.8"/><image data-wp-issue="${type}" href="${art(type)}" x="0" y="0" width="${sourceWidth}" height="${sourceHeight}" transform="translate(9 ${cy+displayHeight}) rotate(-90)" preserveAspectRatio="xMidYMid meet"/></g>`;
 }).join('')}</g>`;
}
function miniIssues(n){
 if(!n.issues.length)return '';
 return `<span class="mini-issue-stack" aria-label="Debuffs: ${html(n.issues.map(t=>game.label(t)).join(', '))}">${n.issues.slice(0,3).map(t=>`<img class="mini-issue-card" src="${art(t)}" alt="${html(game.label(t))}" title="${html(game.label(t))}">`).join('')}${n.issues.length>3?`<b>+${n.issues.length-3}</b>`:''}</span>`;
}
function netSvg(p,compact=false){const L=layoutNetwork(p),nodes=p.equipment;const visible=compact&&nodes.length>8?nodes.slice(0,8):nodes;
 const connectionParts=L.connections;
 const contents=visible.map((n,k)=>{
  const pt=L.positions.get(n.id),active=game.online(p,n),effects=WiredAttackStatus.state(p,n),label=active?'ONLINE':effects.length?'OFFLINE':n.parent===null?'FLOATING':'OFFLINE';const glow=active?'#5afa9b':'#8294aa';
  return `<g class="card${n.issues.length?' has-issues':''}" data-node="${n.id}"${WiredAttackStatus.attrs(effects,label==='OFFLINE')} transform="translate(${pt.x} ${pt.y})"><g class="${active?'online-card':''}"><title>${html(game.label(n.type))} #${n.id} — ${label}${n.issues.length?' · '+n.issues.map(x=>game.label(x)).join(', '):''}</title><rect class="wired-attack-base-frame" x="-2" y="-2" width="76" height="116" rx="4" fill="#164b37" stroke="${n.issues.length?'#ff667b':glow}" stroke-width="${n.issues.length?2.6:1.5}"/><image class="wired-attack-art" href="${art(n.type)}" x="0" y="0" width="72" height="112" preserveAspectRatio="xMidYMid meet"/>${WiredAttackStatus.effects(effects,0,0,72,112)}${issueArtSvg(n)}<text x="36" y="126" text-anchor="middle" class="${active?'':'off'}">${label}</text></g></g>`;
 }).join('');
 return `<svg class="battle-svg" viewBox="0 0 ${L.width} ${L.height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${html(p.name)} network diagram">${connectionParts.join('')}${contents}${compact&&nodes.length>8?`<text x="${L.width-12}" y="${L.height-10}" text-anchor="end" fill="#cdefff">+${nodes.length-8} more — click to expand</text>`:''}</svg>`;
}
function classCards(p,compact=false){const entries=[...p.classes];if(compact){return `<div class="mini-dock" aria-label="Classification slots">${Array.from({length:2},(_,k)=>entries[k]?(WiredDynamic.protectedPair(game,p,entries[k])?`<span class="wired-pair-mini"${WiredAttackStatus.pairAttrs(true)} title="Protected matching pair">${cardImg(entries[k].type,game.label(entries[k].type))}</span>`:cardImg(entries[k].type,game.label(entries[k].type))):'<div class="empty">+</div>').join('')}</div>`}
 return `<div class="class-dock"><div class="ffa-class-section"><div class="dock-label">✦ CLASSIFICATIONS — 2 SLOTS</div><div class="dock-cards">${Array.from({length:2},(_,k)=>`<div class="class-slot" data-slot="${k}" data-wp-class="${entries[k]?.id??''}"${WiredAttackStatus.pairAttrs(WiredDynamic.protectedPair(game,p,entries[k]))}>${entries[k]?cardImg(entries[k].type,game.label(entries[k].type)):'＋ Empty'}</div>`).join('')}</div></div></div>`;
}
function currentLeaderIndices(){if(!game)return [];const best=Math.max(...game.players.map(p=>p.score));return best>0?game.players.map((p,i)=>p.score===best?i:-1).filter(i=>i>=0):[]}
function isScoreLeader(i){return currentLeaderIndices().includes(i)}
function renderPlayer(){const p=game.players[0];$('player-board').classList.toggle('prismatic-leader',isScoreLeader(0));$('player-board').classList.toggle('wired-current-turn',game.current===0&&!game.ended);document.querySelector('.hand-content')?.classList.toggle('wired-human-leader',isScoreLeader(0));$('player-board').innerHTML=`<div class="board-head"><div><small>● YOU — PLAYER 1</small><b>${html(p.name)}</b><small>${game.mining(p)} mining Computer(s)</small></div><div class="score">${p.score}<small> / ${game.target} 🟠</small></div></div><div class="board-sub">◆ YOUR NETWORK <span style="float:right">+${game.mining(p)} BTC / turn</span></div><div class="battle-zone" id="human-network">${p.equipment.length?netSvg(p):'<div class="empty-connection">SELECT A CARD TO BUILD YOUR NETWORK</div>'}</div>${classCards(p)}`;
 $('human-network').querySelectorAll('.card').forEach(el=>el.addEventListener('click',()=>{if(Date.now()>suppressHandClickUntil)clickHumanNode(Number(el.dataset.node))}));}
function miniCards(p,tier=compactTier){
 // Rotate compact opponent cards through infrastructure in network order.
 // Do not change the real board; the expanded inspection still shows every card.
 const groups=[
  p.equipment.filter(n=>n.type==='switch'),
  p.equipment.filter(n=>n.type==='cable2'||n.type==='cable3'),
  p.equipment.filter(n=>n.type==='computer')
 ];
 if(!p.equipment.length)return '<div class="empty-connection">No equipment yet</div>';
 // Avoid a blank panel for early-game networks without every equipment tier.
 const next=[tier,(tier+1)%3,(tier+2)%3].find(i=>groups[i].length);
 const chosen=groups[next],visible=chosen.slice(0,7);
 return `<div class="mini-stage-label" aria-live="off">${compactTierNames[next]} <span>${chosen.length} total · rotating preview</span></div><div class="mini-cards">${visible.map(n=>`<div class="mini-equipment ${game.online(p,n)?'powered':''}" data-node="${n.id}" title="${html(game.label(n.type))} #${n.id} — ${game.online(p,n)?'Online':n.parent==null?'Floating':'Offline'}${n.issues.length?' | DEBUFFS: '+html(n.issues.map(t=>game.label(t)).join(', ')):''}">${cardImg(n.type)}${miniIssues(n)}<i class="${game.online(p,n)?'live':n.parent==null?'float':'dead'}"></i></div>`).join('')}${chosen.length>7?`<div class="mini-more">+${chosen.length-7}<small>more</small></div>`:''}</div>`;
}
function updateCompactAIPreviews(){
 if(!game)return;
 $('ai-boards').querySelectorAll('.ai-board').forEach(board=>{
  const player=game.players[Number(board.dataset.ai)];
  const preview=board.querySelector('.mini-network');
  // Freeze the preview while pointer is over an opponent card panel.
  if(player&&preview&&!board.matches(':hover'))preview.innerHTML=miniCards(player);
 });
}
function renderAIs(){const count=game.players.length-1;const leaders=currentLeaderIndices();$('ai-boards').style.gridTemplateRows=`repeat(${count},minmax(0,1fr))`;
 $('ai-boards').innerHTML=WiredFFA.opponentTurnOrder(game).map(i=>{const p=game.players[i],k=i-1;return `<div class="ai-board ${leaders.includes(k+1)?'prismatic-leader':''}" style="--accent:#f35466" role="button" tabindex="0" data-ai="${k+1}" aria-label="Expand ${html(p.name)} battlefield"><div class="ai-head"><div><strong>${icons[k+1]} ${html(p.name)}</strong> <small>· ${game.mining(p)} mining</small></div><div class="score">${p.score}<small> / ${game.target} BTC</small></div></div><div class="mini-network">${miniCards(p)}</div>${classCards(p,true)}<span class="expand-hint">⤢ CLICK TO EXPAND</span></div>`}).join('');
 $('ai-boards').querySelectorAll('.ai-board').forEach(el=>{el.onclick=()=>{if(Date.now()>suppressHandClickUntil)openInspect(Number(el.dataset.ai))};el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openInspect(Number(el.dataset.ai))}}});
}
// Opponent Gallery is a presentation of the existing Game.players network state.
// Only these renderers decide what is visible: never mutate equipment or scoring.
// Gallery is now the sole FFA opponent layout (v0.91.5).
// The legacy API is safe for older UI integrations, but List cannot be activated.
function setOpponentView(view){
 if(view!=='gallery')return;
 opponentView='gallery';
 $('opponents-area').dataset.view='gallery';
 updateGalleryTargetBadge();
 if(game){renderGallery();window.WiredV091?.decorateFFA(game,galleryFocusIndex)}
}
function selectGalleryOpponent(index,manual=true){
 if(!game||index<1||index>=game.players.length)return;
 // During an active event the actual participant remains fixed. When a hand
 // card is selected, an explicit click may intentionally choose a new target.
 if(game.event&&(game.event.attacker===0||game.event.defender===0))return;
 if(manual&&(dragState?.dragging||window.WiredTurnTransition?.active()))return;
 if(manual&&galleryFocusIndex!==index)window.WiredPhysical?.completePresentation();
 galleryFocusIndex=index;
 if(manual){
  galleryLastManualChoice=Date.now();
  if(galleryTargetLock?.phase==='selection')lockGalleryTarget(index,'selection');
 }
 renderGallery();
 window.WiredV091?.decorateFFA(game,galleryFocusIndex);
}
// No background rotation. The only automatic Gallery change is AI-turn focus.
function focusActiveAIOpponent(){
 if(!game||game.ended||game.current===0||game.event||galleryTargetLock)return Promise.resolve();
 const i=game.current;
 if(galleryFocusIndex===i)return window.WiredTurnTransition?.wait()||Promise.resolve();
 if(window.WiredPhysical?.remaining()>0)return Promise.resolve();
 const renderNext=()=>{galleryFocusIndex=i;renderGallery();window.WiredV091?.decorateFFA(game,galleryFocusIndex);};
 // Expanded inspection stays under the player's control; no hidden slide behind it.
 if(!$('inspect-modal').hidden||!window.WiredTurnTransition){renderNext();return Promise.resolve();}
 return window.WiredTurnTransition.slide($('gallery-featured'),renderNext);
}
function galleryClassCard(c,ai){
 if(!c)return '<div class="gallery-class-empty" aria-label="Empty Classification slot">+ EMPTY</div>';
 return `<div class="gallery-class-item"${WiredAttackStatus.pairAttrs(WiredDynamic.protectedPair(game,game.players[ai],c))} data-ai="${ai}" data-class-node="${c.id}" role="img" title="${html(game.label(c.type))}">${cardImg(c.type,game.label(c.type))}</div>`;
}
function galleryNetwork(p){
 return p.equipment.length?netSvg(p):'<div class="empty-connection">No equipment yet</div>';
}
function renderGallery(){
 if(!game||opponentView!=='gallery')return;
 const count=game.players.length-1;
 if(galleryFocusIndex<1||galleryFocusIndex>count)galleryFocusIndex=1;
 const active=game.players[galleryFocusIndex],leaders=currentLeaderIndices();
 $('gallery-featured').dataset.ai=String(galleryFocusIndex);
 $('gallery-featured').classList.remove('is-score-leader');
 $('gallery-featured').innerHTML=`
  <div class="gallery-feature-head"><strong><span class="gallery-ai-dot"></span> ${html(active.name)}</strong><span>${game.mining(active)} mining</span><b>${active.score}<small> /${game.target} BTC</small></b></div>
  <div class="gallery-feature-network" aria-label="${html(active.name)} complete network">${galleryNetwork(active)}</div>
  <div class="gallery-feature-bottom"><div class="gallery-class-section"><small>CLASSIFICATIONS — ${active.classes.length}/2</small><div class="gallery-feature-classes">${Array.from({length:2},(_,k)=>galleryClassCard(active.classes[k],galleryFocusIndex)).join('')}</div></div>
  <button class="gallery-expand" type="button" onclick="openInspect(${galleryFocusIndex})">⤢ EXPAND FULL BOARD</button></div>`;
 $('gallery-thumbnails').innerHTML=WiredFFA.opponentTurnOrder(game).map(i=>{
  const p=game.players[i];if(i===galleryFocusIndex)return '';
  return `<button type="button" class="gallery-thumbnail" data-ai="${i}" aria-label="Show ${html(p.name)} in the large Gallery panel" onclick="selectGalleryOpponent(${i})"><span class="gallery-thumb-head"><strong>${html(p.name)}</strong><b>${p.score} <small>BTC</small></b></span><span class="gallery-thumb-network">${galleryNetwork(p)}</span><span class="gallery-thumb-hint">SELECT TO VIEW</span></button>`;
 }).join('');
 $('gallery-scoreboard').style.setProperty('--opponent-count',count);
 $('gallery-scoreboard').innerHTML='<div class="wired-turn-order-banner">TURN ORDER</div>'+WiredFFA.opponentTurnOrder(game).map(i=>{
  const p=game.players[i];
  return `<div class="gallery-summary${i===galleryFocusIndex?' gallery-active':''}${leaders.includes(i)?' gallery-leader':''}${game.current===i&&!game.ended?' is-current-ai':''}" data-ai="${i}" title="${html(p.name)} · ${p.score} / ${game.target} BTC" role="button" tabindex="0" aria-pressed="${i===galleryFocusIndex}" aria-label="Show ${html(p.name)}; ${p.score} Bitcoin" onclick="selectGalleryOpponent(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectGalleryOpponent(${i})}"><div class="gallery-summary-head"><strong><span class="wired-turn-order" title="Turn order ${WiredFFA.turnPosition(game,i)}">${WiredFFA.turnPosition(game,i)}</span> ${html(p.name)}</strong><b>${p.score}<small> /${game.target} BTC</small></b></div>${window.WiredRepUI?.label(game,i)||''}<div class="gallery-summary-caption">CLASSIFICATIONS · ${p.classes.length}/2</div><div class="gallery-summary-classes">${Array.from({length:2},(_,n)=>galleryClassCard(p.classes[n],i)).join('')}</div></div>`;
 }).join('');
 // Gallery uses the SAME SVG card renderer and actual node IDs as expanded AI.
 // A selected attack can be dropped directly onto a card in the featured board.
 $('gallery-featured').querySelectorAll('.gallery-feature-network .battle-svg .card').forEach(card=>{
  card.addEventListener('click',event=>{
   event.stopPropagation();
   const node=Number(card.dataset.node);
   if(selectedHand!==null&&isActionReady()){
    const type=game.players[0].hand[selectedHand];
    if(WiredFFA.ATTACKS.includes(type)){
     directAttack(selectedHand,type,galleryFocusIndex,node);return;
    }
   }
   openInspect(galleryFocusIndex);
  });
 });
 $('gallery-scoreboard').querySelectorAll('.gallery-summary .gallery-class-item').forEach(card=>{
  card.addEventListener('click',event=>{
   event.stopPropagation();
   const ai=Number(card.dataset.ai),node=Number(card.dataset.classNode);
   if(selectedHand!==null&&isActionReady()){
    const type=game.players[0].hand[selectedHand];
    if(type==='hunter'||type==='seal'){
     handleHandDrop(selectedHand,{type:'ai-class',ai,node});return;
    }
   }
   selectGalleryOpponent(ai);
  });
 });
 $('gallery-featured').querySelectorAll('.gallery-feature-classes .gallery-class-item').forEach(card=>{
  card.addEventListener('click',event=>{
   event.stopPropagation();
   if(selectedHand!==null&&isActionReady()){
    const type=game.players[0].hand[selectedHand];
    if(type==='hunter'||type==='seal'){
     handleHandDrop(selectedHand,{type:'ai-class',ai:galleryFocusIndex,node:Number(card.dataset.classNode)});return;
    }
   }
   openInspect(galleryFocusIndex);
  });
 });
 window.WiredResponsive?.afterRender();
}
function renderDeckRemaining(){
 const total=game.deck.length;
 const wrap=$('ffa-deck-remaining');
 if(!wrap)return;
 $('ffa-deck-remaining-value').textContent=String(total);
 $('ffa-deck-shuffle-status').textContent=total===0?(game.discard.length?'RESHUFFLE ON NEXT DRAW':'DRAW PILE EMPTY'):'BEFORE RESHUFFLE';
 wrap.classList.toggle('needs-reshuffle',total===0);
 wrap.title=`${total} cards remaining in the draw pile · ${game.discard.length} in the discard pile`;
}
function renderHand(){const p=game.players[0];
 document.querySelector('.handbar')?.classList.toggle('is-human-turn',game.current===0&&!game.ended);$('hand-title').innerHTML=`<span class="wired-hand-name">${html(p.name)} — HAND</span><span class="wired-hand-order" title="Your fixed position in the turn rotation">TURN #${WiredFFA.turnPosition(game,0)}</span>`;$('deck-count').textContent=`Deck ${game.deck.length} · Discard ${game.discard.length}`;
 $('handcards').innerHTML=p.hand.map((t,i)=>`<button draggable="false" data-hand-index="${i}" class="hand-card ${i===selectedHand?'selected':''}" onclick="if(Date.now()>suppressHandClickUntil)chooseHand(${i})" aria-label="${html(game.label(t))}" title="Play ${html(game.label(t))}">${cardImg(t)}</button>`).join('');
 const count=p.moves;$('move-panel').className='move-panel m'+Math.min(3,count);$('move-panel').innerHTML=`<small>MOVES LEFT</small><div class="num">${count} <span style="font-size:17px">/ 3</span></div>${game.field(p)?`<div class="bonus">⚡ FIELD TECH +${game.field(p)} EQUIPMENT MOVE${game.field(p)===1?'':'S'}</div>`:''}`;
 $('end-turn').disabled=game.current!==0||game.ended||!!game.event||!!game.pendingTrade;
 
}
function render(){if(!game)return;game.checkDynamic();syncGalleryTargetLock();window.WiredFFASoloParity?.before();renderPlayer();renderAIs();renderGallery();renderHand();renderDeckRemaining();window.WiredActivityLog?.render(game);window.WiredHF49?.render(game.players,0,game.current,game.turn,game.target,game.deck.length,game.ended,game.finalRound);$('current-turn').className='turn'+(game.current===0?'':' ai');$('current-turn').innerHTML=`TURN ${game.turn}<b>${game.current===0?'YOUR TURN':html(game.players[game.current].name)+' TURN'}</b>`;
 $('match-meta').textContent=game.finalRound?`${game.players.length} PLAYERS · FINAL ROUND · ${game.finalRound.remaining.length} FINAL TURNS LEFT`:`${game.players.length} PLAYERS · ROUND ${game.round} · FIRST TO ${game.target} BTC`;
 if(!$('inspect-modal').hidden)renderInspect();
 if(game.messages.length){
  notify(game.messages[0]);
  $('notification').classList.toggle('audit-blocked',game.messages[0]==='YOUR AUDIT HAS BEEN BLOCKED');
 }
 if(game.ended)showResult();else if(game.event)showEvent();else closeDialog('event-modal');
 // v0.73: consume the completed player-initiated Audit result exactly once.
 // No counter decision, game rule or move count changes occur here.
 if(!game.event && ['audit-blocked','hunter-blocked'].includes(game.lastEventResult?.kind)){
  const result=game.lastEventResult;
  game.lastEventResult=null;
  showBlockedEventAnnouncement(result.kind);
 }
 window.WiredRepUI?.flush(game);
 window.WiredFFASoloParity?.after(game);
 window.WiredV087?.observeFFA(game);
 window.WiredV089?.observeFFA(game);
 window.WiredV091?.decorateFFA(game,galleryFocusIndex);
 if(game.pendingDraw)showPendingHumanDraw();
 if(game.pendingTrade?.to===0)showIncomingTrade();
 if(game.finalRound&&!game.ended)showFinalRound();
 window.WiredResponsive?.afterRender();WiredDynamicUI.present(WiredDynamic.publicView(game,0),game.players,0,a=>{game.respondDynamic(0,a);selectedHand=null;render();if(!game.dynamic.pending&&game.current!==0)advanceAI(300)},game.ended);window.WiredPhysical?.update(game.players,0,game.current,game,game.deck.length);window.WiredTradeLock?.update({match:game,players:game.players,target:game.target,ended:game.ended,blocked:!!(game.event||game.dynamic?.pending||game.pendingDraw||game.pendingTrade||game.pendingBroadcastTrade),myTurn:game.current===0,button:$('wired-trade-open'),available:game.canTrade(0),reason:game.tradeUnavailableReason(0)});
}
function showBlockedEventAnnouncement(kind){
 // Presentation-only feedback for blocked player events.
 window.WiredFX?.playCue?.('blocked');
 const hunter=kind==='hunter-blocked';
 const dlg=$('audit-failed-modal');
 if(!dlg)return;
 dlg.dataset.eventTheme=hunter?'hunter':'audit';
 $('audit-failed-title').textContent=hunter?'HEAD HUNTER FAILED':'AUDIT FAILED';
 $('audit-failed-message').textContent=window.WiredThemedAnnouncements.withFlavor(hunter?'headHunterBlocked':'auditBlocked',hunter?'Your Head Hunter attempt was blocked.':'Your audit has been blocked.');
 showAuditFailedAnnouncement();
}
function showAuditFailedAnnouncement(){
 const dlg=$('audit-failed-modal');
 if(!dlg || dlg.open || auditFailedShowing)return;
 auditFailedShowing=true;
 const returnFocus=document.activeElement;
 const done=()=>{
  if(dlg.open)dlg.close();
  auditFailedShowing=false;
  if(game&&!game.ended&&!game.event&&game.current!==0)advanceAI();
  if(returnFocus?.isConnected && typeof returnFocus.focus==='function')returnFocus.focus();
 };
 $('audit-failed-continue').onclick=done;
 dlg.addEventListener('close',()=>{auditFailedShowing=false},{once:true});
 closeDialog('event-modal');
 dlg.showModal();
 $('audit-failed-continue').focus();
}
function chooseHand(index){if(!game||game.current!==0||game.event||game.ended)return;selectedHand=index;window.WiredAudio?.play("select");renderHand();const t=game.players[0].hand[index];if(!t)return;
 window.WiredResponsive?.focusForCard(t);
 if(FFA_OFFENSIVE_CARDS.has(t))lockGalleryTarget(galleryFocusIndex,'selection');
 else{galleryTargetLock=null;updateGalleryTargetBadge();}
 const {EQUIPMENT,CLASSES,ATTACKS,REPAIRS}=WiredFFA;
 if(EQUIPMENT.includes(t))equipmentChoice(index,t);
 else if(CLASSES.includes(t))classChoice(index,t);
 else if(ATTACKS.includes(t))targetEquipmentChoice(index,t);
 else if(t==='helpdesk'||REPAIRS[t])repairChoice(index,t);
 else if(t==='audit')targetPlayerChoice(index,'Choose who to AUDIT',j=>game.play(0,index,{target:j}),p=>p.equipment.some(x=>x.type==='computer'));
 else if(t==='hunter'||t==='seal')targetClassificationChoice(index,t);
}
function modalChoices(title,help,items){$('target-title').textContent=title;$('target-help').textContent=help;$('target-options').replaceChildren();$('target-options').classList.remove('guided-cable-options','guided-board-options');const dlg=$('target-modal');dlg.dataset.theme=/CONNECT|PLACE|FLOAT|RELOCATE/.test(title)?'connection':/STEAL|HEAD HUNTER/.test(title)?'hunter':/ATTACK/.test(title)?'attack':'tactical';$('target-kicker').textContent=dlg.dataset.theme==='connection'?'◈ NETWORK CONNECTION · NO EXTRA CONNECTION MOVES':dlg.dataset.theme==='hunter'?'◈ HEAD HUNTER · SELECT CLASSIFICATION':dlg.dataset.theme==='attack'?'⚡ TACTICAL TARGETING':'✧ WIRED ACTION';for(const o of items){const b=document.createElement('button');b.className='choice choice-target';if(o.img){const img=document.createElement('img');img.src=art(o.img);img.alt=o.label;b.append(img)}const strong=document.createElement('strong');strong.textContent=o.label;b.append(strong);if(o.sub){const sm=document.createElement('small');sm.textContent=o.sub;b.append(sm)}b.onclick=()=>o.click();$('target-options').append(b)}if(!$('target-modal').open)$('target-modal').showModal();}
function doAction(res,cue="place"){if(!res.ok){if(window.WiredThemedAnnouncements?.isProtectedError(res.error)){window.WiredThemedAnnouncements.showProtected();return false;}notify('⚠ '+res.error);return false}window.WiredAudio?.play(cue);closeDialog('target-modal');selectedHand=null;syncGalleryTargetLock();render();return true}
// v0.59: all guided connection choices are drawn at their actual table
// coordinates, using the EXACT same geometry as the Free For All battlefield.
// Eligible cards are clickable; non-eligible cards remain visible as context.
function guidedNetworkPicker(root,p,isEligible,isPicked,onPick){
 const geometry=WiredFFALayout.layoutNetwork(p);
 const links=geometry.connections.map(c=>line(c.fromX,c.fromY,c.toX,c.toY,!game.online(p,c.node),c.node)).join('');
 const nodes=p.equipment.map(n=>{
  const pt=geometry.positions.get(n.id),eligible=isEligible(n),picked=isPicked(n);
  if(!pt)return '';
  const state=n.parent===null&&n.type!=='switch'?'FLOATING':game.online(p,n)?'ONLINE':'OFFLINE';
  const caption=eligible?(picked?'✓ SELECTED':'SELECT'):state;
  const cls=eligible?' guided-selectable'+(picked?' picked':''):' guided-ineligible';
  // v0.76: The picker must show the very same physical debuff cards as
  // the battlefield. Use the shared SVG renderer rather than a plain thumbnail.
  // The node is the actual in-play equipment object; never alter its issues.
  const issues=n.issues||[];
  const issueNames=issues.map(t=>game.label(t)).join(', ');
  const issueCaption=issues.map(t=>({hacked:'HACKED',outage:'POWER',newhire:'NEW HIRE'}[t]||game.label(t))).join(' · ');
  return `<g class="guided-position${cls}${issues.length?' guided-has-issues':''}" data-issue-count="${issues.length}" data-pick-node="${eligible?n.id:''}" ${eligible?`role="checkbox" tabindex="0" aria-checked="${picked}"`:'aria-hidden="true"'} aria-label="${html(game.label(n.type))} #${n.id} ${caption}${issues.length?' · '+issueNames:''}" transform="translate(${pt.x} ${pt.y})"><title>${html(game.label(n.type))} #${n.id} · ${caption}${issues.length?' · '+issueNames:''}</title><rect class="guided-frame" x="-4" y="-4" width="80" height="150" rx="6"/><image href="${art(n.type)}" width="72" height="112" preserveAspectRatio="xMidYMid meet"/>${issueArtSvg(n)}<rect class="guided-status-bar" x="0" y="112" width="72" height="19" rx="3"/><text x="36" y="125" text-anchor="middle" class="guided-status-text">#${n.id} ${caption}</text>${issues.length?`<text class="guided-issue-caption" x="36" y="142" text-anchor="middle">${html(issueCaption)}</text>`:''}</g>`;
 }).join('');
 root.innerHTML=`<div class="guided-board-heading">YOUR NETWORK · ACTUAL TABLE POSITIONS</div><div class="guided-board-scroll"><svg class="guided-board-map" viewBox="0 0 ${geometry.width} ${geometry.height}" preserveAspectRatio="xMidYMid meet" aria-label="Select equipment at its actual Free For All board position">${links}${nodes}</svg></div>`;
 for(const el of root.querySelectorAll('.guided-selectable')){
  const choose=()=>onPick(Number(el.dataset.pickNode));
  el.addEventListener('click',choose);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});
 }
}
// v0.66 — Solo parity: choose upstream parent, then floating children.
// Steps with zero eligible cards are omitted. Nothing attaches without consent.
function guidedEquipmentChoice(index,t,preferredParentId=null,release=null){
 function commit(args){const result=game.play(0,index,args);if(result.ok&&release)window.WiredPhysical?.equipmentDrop(t,null,release);try{return doAction(result)}finally{window.WiredPhysical?.clearManual();}}
 const p=game.players[0];
 const decision=WiredFFA.guidedConnectionDecision(game,p,t,preferredParentId);
 const stages=WiredFFA.guidedConnectionSteps(game,p,t,preferredParentId);
 if(!stages.length){
  const args={autoconnect:false};
  if(decision.parent!==null)args.parent=decision.parent;
  return commit(args);
 }
 const capacity=WiredFFA.cap(t);
 let selectedParent=preferredParentId!==null&&p.equipment.some(n=>n.id===preferredParentId)&&
  (t==='computer'||capacity>0)?preferredParentId:null;
 let selectedChildren=new Set(),stageIndex=0;
 const dlg=$('target-modal');dlg.dataset.theme='connection';
 const root=$('target-options');root.replaceChildren();root.classList.remove('guided-cable-options');root.classList.add('guided-board-options');
 const board=document.createElement('div');board.className='guided-board';root.append(board);
 const stats=document.createElement('p');stats.className='guided-summary';root.append(stats);
 const actions=document.createElement('div');actions.className='guided-board-actions';root.append(actions);
 const select=eventButton('CONNECT SELECTED · FREE','defend',()=>advance(false));
 const keep=eventButton('SKIP CONNECTION','allow',()=>advance(true));
 actions.append(keep,select); // v0.83: optional action on left, confirm on right
 function finish(){
  const args={autoconnect:false};
  if(selectedParent!==null)args.parent=selectedParent;
  if(t==='switch'||capacity>0)args.children=[...selectedChildren];
  const selectedCableIds=t==='switch'?[...selectedChildren]:[];
  if(!commit(args))return;
  // Solo also offers floating PCs for each cable connected by a new Switch.
  if(selectedCableIds.length)showFloatingComputersForCables(selectedCableIds);
 }
 function advance(skip){
  const step=stages[stageIndex];
  if(step.kind==='combined-cable'){
   if(skip)selectedChildren.clear(); // preserves chosen Switch, including direct-drop
  }else if(!skip){if(step.kind==='parent-switch'||step.kind==='parent-cable'){
    if(pickedStep.size)selectedParent=[...pickedStep][0];
   }else for(const id of pickedStep)selectedChildren.add(id);
  }else if(step.kind==='parent-switch'||step.kind==='parent-cable')selectedParent=null;
  stageIndex++;
  if(stageIndex>=stages.length)return finish();
  redraw();
 }
 let pickedStep=new Set();
 function redraw(){
  const step=stages[stageIndex];pickedStep=new Set();
  const eligibleIds=new Set(step.ids);
  if(step.kind==='combined-cable'){
   const switchIds=new Set(step.switchIds);
   const computerIds=new Set(step.computerIds);
   function toggleCombined(id){
    if(switchIds.has(id)){
     selectedParent=selectedParent===id?null:id;
    }else if(computerIds.has(id)){
     if(selectedChildren.has(id))selectedChildren.delete(id);
     else if(selectedChildren.size<step.max)selectedChildren.add(id);
    }
    renderCombined();
   }
   function renderCombined(){
    guidedNetworkPicker(board,p,
     n=>eligibleIds.has(n.id),
     n=>n.id===selectedParent||selectedChildren.has(n.id),
     toggleCombined);
    stats.textContent=`${selectedParent===null?'No Switch':'1 Switch'} · ${selectedChildren.size} / ${step.max} floating Computers selected · 0 extra moves`;
    select.disabled=selectedParent===null&&!selectedChildren.size;
    select.textContent='CONNECT SELECTED · FREE';
   }
   $('target-kicker').textContent='◈ GUIDED CONNECTION · NO EXTRA CONNECTION MOVES';
   $('target-title').textContent='CONNECT CABLE · SWITCH + COMPUTERS';
   $('target-help').textContent='Choose an optional Switch and up to '+step.max+' floating Computers together. Selected cards glow yellow; unselected Computers remain floating.';
   keep.textContent=selectedParent!==null?'KEEP SWITCH · SKIP COMPUTERS':'KEEP CABLE FLOATING';
   renderCombined();if(!dlg.open)dlg.showModal();
   return;
  }
  const parentStep=step.kind==='parent-switch'||step.kind==='parent-cable';
  // A direct-drop target was already chosen and must not be silently replaced.
  if(parentStep&&selectedParent!==null&&eligibleIds.has(selectedParent))pickedStep.add(selectedParent);
  function toggle(id){
   if(!eligibleIds.has(id))return;
   if(parentStep)pickedStep=pickedStep.has(id)?new Set():new Set([id]);
   else if(pickedStep.has(id))pickedStep.delete(id);
   else if(pickedStep.size<step.max)pickedStep.add(id);
   renderStage();
  }
  function renderStage(){
   guidedNetworkPicker(board,p,n=>eligibleIds.has(n.id),n=>pickedStep.has(n.id),toggle);
   stats.textContent=`Step ${stageIndex+1} of ${stages.length} · ${pickedStep.size} / ${step.max} selected · 0 extra moves`;
   select.disabled=!pickedStep.size;
   select.textContent=parentStep?'CONNECT TO SELECTED '+(step.kind==='parent-switch'?'SWITCH':'CABLE')+' · FREE':
     `CONNECT ${pickedStep.size} SELECTED · FREE`;
  }
  $('target-kicker').textContent='◈ GUIDED CONNECTION · NO EXTRA CONNECTION MOVES';
  $('target-title').textContent=({
   'parent-switch':'CHOOSE A SWITCH','parent-cable':'CHOOSE A CABLE',
   'children-computers':'CONNECT FLOATING COMPUTERS','children-cables':'CONNECT FLOATING CABLES'
  })[step.kind];
  $('target-help').textContent=`Step ${stageIndex+1} of ${stages.length}: Select eligible ${step.kind.startsWith('parent')?'parent equipment':'floating equipment'} at its actual table position. Unselected cards remain floating.`;
  keep.textContent=stageIndex<stages.length-1?'SKIP THIS STEP':(parentStep?'KEEP FLOATING':'SKIP CONNECTION');
  renderStage();
  if(!dlg.open)dlg.showModal();
 }
 redraw();
}
// Mirrors Solo's Switch -> Cables -> Computers follow-up. This is deliberately
// free, and operates on existing floating Computers only after user selection.
function showFloatingComputersForCables(cableIds){
 const queue=[...cableIds];
 function next(){
  const p=game.players[0];let cable=null,candidates=[],remaining=0;
  while(queue.length){
   cable=game.find(p,queue.shift());
   if(!cable)continue;
   remaining=WiredFFA.cap(cable.type)-p.equipment.filter(n=>n.type==='computer'&&n.parent===cable.id).length;
   candidates=p.equipment.filter(n=>n.type==='computer'&&n.parent===null);
   if(remaining>0&&candidates.length)break;
   cable=null;
  }
  if(!cable)return;
  const targetCableId=cable.id,max=Math.min(remaining,candidates.length),eligibleIds=new Set(candidates.map(n=>n.id));
  const selected=new Set();
  const dlg=$('target-modal');dlg.dataset.theme='connection';
  $('target-kicker').textContent='◈ GUIDED CONNECTION · NO EXTRA CONNECTION MOVES';
  $('target-title').textContent='CONNECT FLOATING COMPUTERS';
  $('target-help').textContent=`Choose up to ${max} floating Computers for Cable #${targetCableId}. Cards appear at their actual table positions.`;
  const root=$('target-options');root.replaceChildren();root.classList.remove('guided-cable-options');root.classList.add('guided-board-options');
  const board=document.createElement('div');board.className='guided-board';root.append(board);
  const stats=document.createElement('p');stats.className='guided-summary';root.append(stats);
  const actions=document.createElement('div');actions.className='guided-board-actions';root.append(actions);
  const select=eventButton('CONNECT SELECTED · FREE','defend',()=>finish(false));
  const skip=eventButton('SKIP CONNECTION','allow',()=>finish(true));
  actions.append(skip,select); // v0.83: optional action on left, confirm on right
  function draw(){
   guidedNetworkPicker(board,p,n=>eligibleIds.has(n.id),n=>selected.has(n.id),id=>{
    if(selected.has(id))selected.delete(id);else if(selected.size<max)selected.add(id);draw();
   });
   stats.textContent=`${selected.size} / ${max} selected · 0 extra moves`;
   select.disabled=!selected.size;
  }
  function finish(skip){
   if(!skip){const result=WiredFFA.attachSelectedFloatingComputers(game,p,targetCableId,[...selected]);
    if(!result.ok){notify('⚠ '+result.error);return;}
   }
   closeDialog('target-modal');render();next();
  }
  draw();if(!dlg.open)dlg.showModal();
 }
 next();
}
function equipmentChoice(index,t,release=null){return guidedEquipmentChoice(index,t,null,release)}
function classChoice(index,t){const p=game.players[0];if(p.classes.length<2){doAction(game.play(0,index));return}modalChoices('REPLACE CLASSIFICATION','Both Classification slots are occupied. Choose one to discard.',p.classes.map(c=>({label:game.label(c.type),img:c.type,click:()=>doAction(game.play(0,index,{replace:c.id}))})))}
function targetPlayerChoice(index,title,perform,eligible=()=>true){const items=game.players.slice(1).map((p,k)=>({p,j:k+1})).filter(x=>eligible(x.p));if(!items.length){notify('No eligible opponent.');return}modalChoices(title,'Each AI is an independent competitor.',items.map(({p,j})=>({label:p.name,sub:`${p.score} BTC · ${p.equipment.length} equipment`,click:()=>doAction(perform(j))})))}
function protectedAttack(t,ai){
 const foe=game.players[ai],shield=WiredFFA.SHIELDS[t];
 if(!foe||!game.has(foe,shield))return false;
 closeDialog('target-modal');
 WiredShieldAnnouncement.show(t,game.label(shield));
 return true;
}
function targetEquipmentChoice(index,t){const options=[];for(let j=1;j<game.players.length;j++){const p=game.players[j];for(const n of p.equipment)options.push({label:`${p.name} — ${game.label(n.type)}`,sub:`#${n.id} · ${game.online(p,n)?'ONLINE':'OFFLINE'}${game.has(p,WiredFFA.SHIELDS[t])?' · PROTECTED':''}`,img:n.type,click:()=>protectedAttack(t,j)||doAction(game.play(0,index,{target:j,node:n.id}))})}
 if(!options.length){notify('No rival equipment to attack.');return}modalChoices('ATTACK RIVAL EQUIPMENT','Choose an AI and the exact equipment to disable.',options)}
function repairChoice(index,t){const p=game.players[0],options=p.equipment.filter(n=>n.issues.length&&(t==='helpdesk'||n.issues.includes(WiredFFA.REPAIRS[t]))).map(n=>({label:`${game.label(n.type)} #${n.id}`,sub:n.issues.map(x=>game.label(x)).join(', '),img:n.type,click:()=>doAction(game.play(0,index,{node:n.id}))}));if(!options.length){notify('No equipment requires this repair.');return}modalChoices('REPAIR EQUIPMENT','Choose your damaged equipment.',options)}
function targetClassificationChoice(index,t){const options=[];for(let j=1;j<game.players.length;j++){const p=game.players[j];for(const c of p.classes){const protectedPair=WiredDynamic.protectedPair(game,p,c);options.push({label:p.name+' · '+game.label(c.type),sub:protectedPair?'🔒 Protected matching pair':undefined,img:c.type,click:()=>doAction(game.play(0,index,{target:j,node:c.id}))})}}if(!options.length){notify('No unprotected rival Classifications to steal.');return}modalChoices('STEAL A CLASSIFICATION',t==='seal'?'SEAL THE DEAL is unblockable.':'HEAD HUNTER can be countered by another Head Hunter.',options)}
function clickHumanNode(nodeId){if(!game||game.current!==0||game.event||game.ended)return;const p=game.players[0],node=game.find(p,nodeId),choices=[{label:'DISCONNECT (FLOAT)',img:node.type,click:()=>doAction(game.relocate(0,node.id,null))}];for(const par of p.equipment){if(par.id===node.id||par.id===node.parent)continue;if(game.parentOK(p,node,par,node.id))choices.push({label:'CONNECT TO '+game.label(par.type),sub:'#'+par.id,img:par.type,click:()=>doAction(game.relocate(0,node.id,par.id))})}if(node.type==='switch'){modalChoices(game.label(node.type),'Switches connect directly to Internet.',[{label:'CONNECTED TO INTERNET',img:'switch',click:()=>closeDialog('target-modal')}]);return}modalChoices('RELOCATE '+game.label(node.type),'Changing equipment connections spends a bonus Field Tech move first, if available.',choices)}
function discardSelected(){if(selectedHand==null)return notify('Choose a hand card to discard first.');doAction(game.discardCard(0,selectedHand),"discard")}
function clearSelection(){selectedHand=null;closeDialog('target-modal');syncGalleryTargetLock();renderHand()}
function showPendingHumanDraw(){
 const pending=game?.pendingDraw;if(!pending||!window.WiredDrawReveal)return;
 window.WiredDrawReveal.show(pending.cards,()=>{
  if(game?.pendingDraw!==pending)return;
  const result=game.finishPendingDraw();if(!result.ok){notify('⚠ '+result.error);return}
  render();if(!game.event&&!game.ended&&game.current!==0)advanceAI();
 });
}
function endHumanTurn(){if(!game||game.current!==0||game.event||game.pendingDraw)return;
 const result=game.endTurn(0,true);if(!result.ok)return notify('⚠ '+result.error);
 selectedHand=null;syncGalleryTargetLock();render();if(!game.pendingDraw)advanceAI();
}
// v0.98 trading dialog, original Vendor chibi, and final-round overlay are in wired-v098-ui.js.
// v0.91.5: Pace legal AI actions individually; no game rule or move cost changes.
const WIRED_AI_ACTION_DELAY_MS=1275;
const WIRED_AI_MAJOR_ACTION_DELAY_MS=1900;
const WIRED_AI_MAJOR_CARDS=new Set(['hacked','outage','newhire','audit','hunter','seal']);
function aiTurnReady(){return !!(game&&!game.ended&&game.current!==0&&!game.dynamic?.pending&&!game.event&&!game.pendingDraw&&!game.pendingTrade&&!$('wired-final-round-modal')?.open&&!auditFailedShowing);}
function advanceAI(delayMs=WIRED_AI_ACTION_DELAY_MS){
 if(aiTimer)clearTimeout(aiTimer);
 const epoch=++aiScheduleEpoch;
 if(!aiTurnReady())return;
 aiTimer=setTimeout(async()=>{
  aiTimer=null;
  if(epoch!==aiScheduleEpoch||!aiTurnReady())return;
  if(window.WiredPhysical?.remaining()>0){advanceAI(0);return;}
  const match=game,actor=game.current;
  const geometryChanged=galleryFocusIndex!==actor||window.WiredTurnTransition?.active();
  await focusActiveAIOpponent();
  // A restart, modal, or rescheduled turn must not run the old callback.
  if(epoch!==aiScheduleEpoch||game!==match||!aiTurnReady()||game.current!==actor)return;
  if(window.WiredPhysical?.remaining()>0){advanceAI(0);return;}
  // Refresh physical geometry AFTER the slide, so no card flies from a thumbnail's old coordinates.
  if(geometryChanged)window.WiredPhysical?.update(game.players,0,game.current,game,game.deck.length);
  const result=game.aiStep();
  if(result.ok&&result.card)window.WiredPhysical?.action({actor,type:result.card,src:art(result.card)});
  render();
  if(result.ok&&!game.ended&&!game.event&&game.current!==0){
   const nextDelay=result.turnCompleted?0:
    WIRED_AI_MAJOR_CARDS.has(result.card)?WIRED_AI_MAJOR_ACTION_DELAY_MS:WIRED_AI_ACTION_DELAY_MS;
   advanceAI(nextDelay);
  }
 },Math.max(window.WiredPhysical?.duration()||0,(window.WiredPhysical?.remaining()||0)+24,window.WiredAISpeed?.scale(delayMs)??delayMs));
}
function eventButton(text,kind,onClick,disabled=false){const b=document.createElement('button');b.className='event-action '+kind;b.textContent=text;b.disabled=disabled;b.onclick=onClick;return b}
function showEvent(){
 const e=game.event;if(!e)return;closeDialog('target-modal');
 const attacker=game.players[e.attacker],defender=game.players[e.defender];const audit=e.kind==='audit';
 $('event-modal').dataset.theme=audit?'audit':'hunter';
 $('event-modal').dataset.huntSource=e.source==='seal'?'seal':'hunter';
 window.WiredEncounter?.event($('event-modal'),game,e,audit?'audit':'hunter');
 $('event-kicker').textContent=audit?'⚠ AUDIT · SECURITY EVENT':'◈ HEAD HUNTER · SECURITY EVENT';
 $('event-visual').innerHTML=`<div class="event-art"><img src="${art(audit?'audit':e.source==='seal'?'seal':'hunter')}" alt="${audit?'AUDIT':'HEAD HUNTER'}"></div><div class="event-stakes"><strong>${html(attacker.name)} <span>→</span> ${html(defender.name)}</strong><small>${audit?'Possible return of half the defender’s Computers (rounded up)':'Attempt to steal one Classification card'} · ${e.chain.length} counter(s)</small>${!audit&&e.source==='seal'?'<em>UNBLOCKABLE · SEAL THE DEAL</em>':''}</div>`;
 if(!audit){
  const targeted=defender.classes.find(c=>c.id===e.target);
  if(targeted){
   const preview=document.createElement('div');preview.className='wired-v098-hunter-target';
   preview.innerHTML='<small>TARGETED CLASSIFICATION</small>'+cardImg(targeted.type,game.label(targeted.type))+'<strong>'+html(game.label(targeted.type))+'</strong>';
   $('event-visual').append(preview);
  }
 }
 $('event-title').textContent=audit?'AUDIT IN PROGRESS':'HEAD HUNTER IN PROGRESS';
 $('event-options').classList.toggle('wired-v0914-loss-mode',e.stage==='announce-loss');
 if(audit&&e.awaitingHelp){
  $('event-title').textContent='AUDIT — REQUEST ASSISTANCE';
  const need=e.chain.length%2===0?'hacked':'secured';
  $('event-help').textContent=need==='secured'?'Audit countered. No SECURED card in hand. Ask another company for help?':'No HACKED card in hand. Ask for help once, or let another company volunteer.';
  $('event-options').replaceChildren();$('event-options').classList.remove('event-selection-grid');
  $('event-options').append(eventButton('🤝 ASK FOR ASSISTANCE','defend',()=>{
    const r=game.requestAuditHelp();if(!r.ok)notify('⚠ '+r.error);render();if(!game.event&&game.current!==0)advanceAI();
  }));
  $('event-options').append(eventButton('CONTINUE WITHOUT REQUESTING HELP','allow',()=>{
    game.passAuditHelp();render();notify(window.WiredThemedAnnouncements.withFlavor('assistanceDeclined','Continued without requesting help.'));if(!game.event&&game.current!==0)advanceAI();
  }));
 }else if(audit&&e.stage==='assistance-offer'){
  const offer=e.assistanceOffer;
  $('event-title').textContent='AUDIT — ASSISTANCE OFFER';
  $('event-help').textContent=game.players[offer.helper].name+' will play '+game.label(offer.counterType||(e.chain.length%2===0?'hacked':'secured'))+' to help you if you trade '+game.label(offer.requestedType)+' from your hand. You may decline. No cards move unless you accept.';
  $('event-options').replaceChildren();$('event-options').classList.remove('event-selection-grid');
  const img=document.createElement('div');img.className='wired-v098-assistance-card';img.innerHTML=cardImg(offer.requestedType);$('event-options').append(img);
  if(game.players[0].hand.includes(offer.requestedType))$('event-options').append(eventButton('ACCEPT TRADE & RECEIVE HELP','defend',()=>{
   const r=game.answerAuditHelpOffer(true);if(!r.ok)notify('⚠ '+r.error);render();if(!game.event&&game.current!==0)advanceAI();
  }));else $('event-help').textContent+=' You do not hold the requested card; decline to continue.';
  $('event-options').append(eventButton('DECLINE OFFER','allow',()=>{
   const r=game.answerAuditHelpOffer(false);if(!r.ok)notify('⚠ '+r.error);render();if(r.ok)notify(window.WiredThemedAnnouncements.withFlavor('assistanceDeclined','Assistance offer declined.'));if(!game.event&&game.current!==0)advanceAI();
  }));
 }else if(e.stage==='counter'){
  const need=audit?(e.chain.length%2===0?'hacked':'secured'):'hunter';const counter=game.players[e.responder].hand.includes(need);const sealCounter=!audit&&game.players[e.responder].hand.includes('seal');
  const last=e.chain.at(-1);
  $('event-help').textContent=audit
    ? `${last?'Latest: '+game.players[last.side].name+' played '+game.label(last.type)+'.  ':''}${game.players[e.responder].name} may play ${game.label(need)} or pass. Other companies may join. Counters use a card, not a move.`
    : `${game.players[e.responder].name} may counter with HEAD HUNTER or SEAL THE DEAL. HEAD HUNTER can counter a defensive SEAL THE DEAL. Counters use a card, not a move. The winner may recruit or discard the employee.`;
  $('event-options').replaceChildren();$('event-options').classList.remove('event-selection-grid');
  if(e.responder!==0)$('event-options').append(Object.assign(document.createElement('p'),{textContent:'AI evaluating response…'}));
  else{
   // v0.84: passive/allow LEFT, active fight back RIGHT. Keep the same callbacks.
   const blockingYourAttempt=e.attacker===0&&e.chain.length%2===1;
   $('event-options').append(eventButton(audit?'PASS · OFFER TO OTHER PLAYERS':blockingYourAttempt?'⚠ ACCEPT BLOCK · END EVENT':'⚠ ALLOW STEAL','allow',()=>{const r=game.respond(0,'pass');if(!r.ok)notify(r.error);render();if(!game.event&&game.current!==0)advanceAI()}));
   const neutralAudit=audit&&e.responder!==e.attacker&&e.responder!==e.defender;
   $('event-options').append(eventButton(`${neutralAudit?'🤝 JOIN AUDIT':'🛡 FIGHT BACK'} · ${game.label(need)}`, 'defend',()=>{const r=game.respond(0,'play');if(!r.ok)notify(r.error);render();if(!game.event&&game.current!==0)advanceAI()},!counter));
   if(!audit)$('event-options').append(eventButton('🔒 FIGHT BACK · SEAL THE DEAL','defend',()=>{const r=game.respond(0,'seal');if(!r.ok)notify(r.error);render();if(!game.event&&game.current!==0)advanceAI()},!sealCounter));
   if(!counter&&!sealCounter){const info=document.createElement('p');info.className='counter-warning';info.textContent='No '+game.label(need)+' in hand · counter unavailable';$('event-options').append(info)}
  }
 }else if(e.stage==='select-computers'){
  const p=defender;selectedAudit=selectedAudit.filter(id=>p.equipment.some(x=>x.id===id));
  $('event-help').textContent=`Select exactly ${e.required} Computers belonging to ${p.name}. They will return directly to ${p.name}'s hand.`;
  $('event-options').replaceChildren();$('event-options').classList.add('event-selection-grid');
  for(const node of p.equipment.filter(x=>x.type==='computer')){const b=document.createElement('button');b.className='choice event-card-choice'+(selectedAudit.includes(node.id)?' picked':'');b.setAttribute('aria-pressed',String(selectedAudit.includes(node.id)));b.innerHTML=`${cardImg('computer')}<strong>Computer #${node.id}</strong><span class="choice-check" aria-hidden="true">✓</span>`;b.onclick=()=>{selectedAudit=selectedAudit.includes(node.id)?selectedAudit.filter(x=>x!==node.id):selectedAudit.length<e.required?[...selectedAudit,node.id]:selectedAudit;showEvent()};$('event-options').append(b)}
  $('event-options').append(eventButton(`CONFIRM ${selectedAudit.length} / ${e.required} COMPUTERS`,'defend event-confirm',()=>{const r=game.finishAudit(selectedAudit);if(!r.ok)notify(r.error);selectedAudit=[];render();if(!game.event&&game.current!==0)advanceAI()},selectedAudit.length!==e.required));
 }else if(e.stage==='announce-loss'){
  const stolen=defender.classes.find(c=>c.id===e.target);
  const type=stolen?.type||'security';
  const className=({security:'SECURITY SPECIALIST',facilities:'FACILITIES',supervisor:'SUPERVISOR',fieldtech:'FIELD TECH'})[type]||game.label(type);
  $('event-title').textContent='HEAD HUNTER — YOU LOST';
  $('event-help').textContent=attacker.name+' won the event. The following Classification will be removed BEFORE your hand is refilled:';
  $('event-options').replaceChildren();$('event-options').classList.remove('event-selection-grid');
  const panel=document.createElement('div');panel.className='wired-v0914-event-loss';
  panel.innerHTML=`${cardImg(type,'Stolen '+className)}<strong>${html(className)}</strong><small>${e.huntChoice?.decision==='discard'?'Classification sent to discard pile':'Classification recruited by '+html(attacker.name)}</small>`;
  $('event-options').append(panel);
  $('event-options').append(eventButton('CONTINUE · RESOLVE THE STEAL','defend',()=>{
   const choice=e.huntChoice||{decision:'recruit',replaceId:null};
   const r=game.finishHunt(choice.replaceId,choice.decision);
   if(!r.ok)notify(r.error);
   render();if(!game.event&&game.current!==0)advanceAI();
  }));
  }else if(e.stage==='choose-hunt'){
  const victim=defender.classes.find(c=>c.id===e.target);
  $('event-title').textContent='HEAD HUNTER SUCCESSFUL';
  $('event-help').textContent=`Recruit or discard ${defender.name}'s ${game.label(victim?.type||'Classification')}. No extra move. ${attacker.classes.length>=2?'Recruiting requires replacing one of your employees.':''}`;
  $('event-options').replaceChildren();$('event-options').classList.remove('event-selection-grid');
  const resolve=(id,decision)=>{const r=game.finishHunt(id,decision);if(!r.ok)notify(r.error);render();if(!game.event&&game.current!==0)advanceAI()};
  const choiceButton=(text,kind,id,decision)=>{const button=eventButton(text,kind,()=>resolve(id,decision));button.dataset.huntDecision=decision;$('event-options').append(button)};
  if(attacker.classes.length<2)choiceButton('RECRUIT · JOIN YOUR COMPANY','defend',null,'recruit');
  else for(const c of attacker.classes)choiceButton('RECRUIT · REPLACE '+game.label(c.type),'defend',c.id,'recruit');
  choiceButton('DISCARD · SEND TO DISCARD PILE','allow',null,'discard');
 }
 const flavorKey=audit?(e.awaitingHelp||e.stage==='assistance-offer'?'assistanceRequested':e.stage==='select-computers'?'auditSuccess':null):e.chain.some((c,i)=>i>0&&c.type==='hunter'&&e.chain[i-1].type==='seal')?'sealCountered':null;
 if(flavorKey)$('event-help').textContent=window.WiredThemedAnnouncements.withFlavor(flavorKey,$('event-help').textContent);
 if(!$('event-modal').open)$('event-modal').showModal();if(!game.event)closeDialog('event-modal')
}
function openInspect(i){if(!game||i<1||i>=game.players.length)return;window.WiredPhysical?.completePresentation();inspectIndex=i;$('inspect-modal').hidden=false;renderInspect()}
function closeInspect(){window.WiredPhysical?.completePresentation();$('inspect-modal').hidden=true}
function stepInspect(delta){if(!game)return;window.WiredPhysical?.completePresentation();const order=WiredFFA.opponentTurnOrder(game),count=order.length;inspectIndex=order[(order.indexOf(inspectIndex)+delta+count)%count];renderInspect()}
function renderInspect(){if(!game||$('inspect-modal').hidden)return;
 const p=game.players[inspectIndex],me=game.players[0];
 $('inspect-name').innerHTML=`<small>EXPANDED VIEW</small> ${icons[inspectIndex]} ${html(p.name)} · <span style="color:#7effb2">${p.score} / ${game.target} BTC</span>`;
 $('inspect-network').dataset.wiredSide=String(inspectIndex);
 $('inspect-network').innerHTML=`<div class="inspect-network-title">${html(p.name)} · FULL NETWORK <span>DROP ATTACK CARDS ON EQUIPMENT</span></div>`+(p.equipment.length?netSvg(p):'<div class="empty-connection">This AI has no equipment yet.</div>');
 $('inspect-player-network').innerHTML=me.equipment.length?netSvg(me):'<div class="empty-connection">DROP EQUIPMENT HERE TO BUILD</div>';
 $('inspect-player-classes').innerHTML=`<strong>YOUR CLASSIFICATIONS</strong><div class="inspect-class-slots">${Array.from({length:2},(_,i)=>`<div class="class-slot" data-slot="${i}"${WiredAttackStatus.pairAttrs(WiredDynamic.protectedPair(game,me,me.classes[i]))}>${me.classes[i]?cardImg(me.classes[i].type):'+ EMPTY'}</div>`).join('')}</div>`;
 $('inspect-player-network').querySelectorAll('.card').forEach(el=>el.addEventListener('click',()=>{if(Date.now()>suppressHandClickUntil)clickHumanNode(Number(el.dataset.node))}));
 const types=p.equipment.reduce((a,n)=>(a[n.type]=(a[n.type]||0)+1,a),{});
 $('inspect-info').innerHTML=`<b>AI EQUIPMENT</b><p>${p.equipment.length} in play · ${game.mining(p)} online Computers · ${p.hand.length} private cards</p><p>Switches: ${types.switch||0}<br>Cables: ${(types.cable2||0)+(types.cable3||0)}<br>Computers: ${types.computer||0}</p><b>CLASSIFICATIONS · ${p.classes.length}/2</b><div class="inspect-foe-classes">${Array.from({length:2},(_,i)=>p.classes[i]?`<div class="inspect-foe-class"${WiredAttackStatus.pairAttrs(WiredDynamic.protectedPair(game,p,p.classes[i]))} data-class-node="${p.classes[i].id}">${cardImg(p.classes[i].type)}</div>`:'<div class="class-slot">+ EMPTY</div>').join('')}</div><p class="inspect-interaction-help">Click or drag from your pinned hand below. Use PREV / NEXT to switch opponents.</p>`;
}
// v0.74 — final results presentation, using unchanged Solo animation assets.
// Important: this function does not change winner determination or scoring.
function showResult(){
 if(finishedResultPresented)return;
 finishedResultPresented=true;
 const winner=game.players[game.winner];
 const won=game.winner===0;const token=new URLSearchParams(location.search).get("evolution");if(token&&parent!==window)parent.postMessage({type:"evolution-result",token,won,scores:game.players.map(p=>p.score)},location.origin);window.WiredMusic?.finish();window.WiredAudio?.play(won?"victory":"defeat");
 const modal=$('finish-modal');
 modal.classList.toggle('ffa-won',won);
 modal.classList.toggle('ffa-lost',!won);
 $('result-title').textContent=won?'🏆 YOU WON':'☠ YOU LOST';
 $('result-subtitle').textContent=won
  ?`${winner.name} wins the Free For All with ${winner.score} BTC.`
  :`${winner.name} wins the Free For All with ${winner.score} BTC.`;
 const standings=game.players.map((p,i)=>({p,i}))
   .sort((a,b)=>b.p.score-a.p.score||a.i-b.i);
 const human=game.players[0];
 $('result-personal-score').innerHTML=`<div class="ffa-personal-spotlight"><span>YOUR COMPANY · ${html(human.name)}</span><strong>${human.score} <small>BTC</small></strong><span>${won?'🏆 WINNER':'YOUR FINAL SCORE'}</span></div>`;
 $('ffa-battle-stats').innerHTML=standings.map(({p})=>`<div class="wired-result-stat"><strong>${html(p.name)}</strong><span>${p.stats?.moves??0} moves · ${p.stats?.equipment??0} equipment played · ${p.stats?.bonus??0} bonus moves</span></div>`).join('');
 $('result-standings').innerHTML=standings.map(({p,i},rank)=>`<div class="stand-row${i===game.winner?' winner':''}${i===0?' is-you':''}"${i===0?' aria-label="Your company"':''}><span class="ffa-rank">${rank+1}.</span><span class="ffa-name">${html(p.name)}${i===0?' <em>YOU</em>':''}${i===game.winner?' 🏆':''}</span><b>${p.score} BTC</b></div>`).join('');
 window.WiredProgression?.complete(game,game.wiredProgressionId,'ffa',game.aiLevel,won,$('result-personal-score'));
 if(!modal.open)modal.showModal();
 if(won){window.WiredDefeat?.stop();window.WiredVictory?.play()}
 else{window.WiredVictory?.stop();window.WiredDefeat?.play()}
}
function reviewBattlefield(){
 window.WiredDefeat?.stop();window.WiredVictory?.stop();
 closeDialog('finish-modal');
}
function rematch(){
 window.WiredDefeat?.stop();window.WiredVictory?.stop();
 closeDialog('finish-modal');$('setup').showModal();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('inspect-modal').hidden)closeInspect()});
// Native pointer-based card drag/drop for mouse and touch/pen. Browsers must not
// capture images with their native image dragging or rerender during a gesture.
function isActionReady(){return !!(game&&game.current===0&&!game.dynamic?.pending&&!game.event&&!game.ended&&!game.pendingDraw)}
function dragOrigin(target){
 const hand=target.closest('#handcards .hand-card');
 if(hand)return {kind:'hand',index:Number(hand.dataset.handIndex),element:hand};
 const node=target.closest('#human-network .card,#inspect-player-network .card');
 if(node)return {kind:'equipment',id:Number(node.dataset.node),element:node};
 return null;
}
function findDrop(x,y){
 const target=document.elementFromPoint(x,y);if(!target)return {type:'none'};
 if(target.closest('.discard'))return {type:'discard'};
 const expanded=target.closest('#inspect-modal');if(expanded){if(target.closest('#inspect-player-network,#inspect-player-classes')){const node=target.closest('#inspect-player-network .card');const slot=target.closest('#inspect-player-classes .class-slot');return {type:slot?'classification':'human',node:node?Number(node.dataset.node):null,slot:slot?Number(slot.dataset.slot):null};}if(target.closest('#inspect-network')){const node=target.closest('#inspect-network .card');return {type:'ai',ai:inspectIndex,node:node?Number(node.dataset.node):null};}const cls=target.closest('.inspect-foe-class');if(cls)return {type:'ai-class',ai:inspectIndex,node:Number(cls.dataset.classNode)};return {type:'none'}}
 const human=target.closest('#player-board');
 if(human){
  const card=target.closest('#human-network .card');
  const classSlot=target.closest('.class-slot:not(.audit-slot)');
  return {type:classSlot?'classification':'human',node:card?Number(card.dataset.node):null,slot:classSlot?Number(classSlot.dataset.slot):null};
 }
 const gallery=target.closest('#gallery-featured,.gallery-thumbnail,.gallery-summary');
 if(gallery&&opponentView==='gallery'){
  const ai=Number(gallery.dataset.ai);
  const cls=target.closest('.gallery-class-item');
  if(cls)return {type:'ai-class',ai,node:Number(cls.dataset.classNode)};
  const card=target.closest('.battle-svg .card');
  return {type:'ai',ai,node:card?Number(card.dataset.node):null};
 }
 const ai=target.closest('.ai-board');
 if(ai){const card=target.closest('.mini-equipment');return {type:'ai',ai:Number(ai.dataset.ai),node:card?Number(card.dataset.node):null};}
 return {type:'none'};
}
function directAttack(index,t,ai,node){
 lockGalleryTarget(ai,'selection');
 const foe=game.players[ai];
 if(protectedAttack(t,ai))return
 if(node!=null){doAction(game.play(0,index,{target:ai,node}));return}
 const eligible=foe.equipment;
 if(eligible.length===1){doAction(game.play(0,index,{target:ai,node:eligible[0].id}));return}
 const options=eligible.map(n=>({label:game.label(n.type),sub:`${foe.name} · #${n.id}`,img:n.type,click:()=>doAction(game.play(0,index,{target:ai,node:n.id}))}));
 if(!options.length)return notify('No equipment to attack on '+foe.name+'\'s board.');
 modalChoices('ATTACK '+foe.name,'Select the exact rival equipment to disable.',options);
}
function handleHandDrop(index,drop,release=null){
 const p=game.players[0],t=p.hand[index];if(!t)return false;
 if((drop.type==='ai'||drop.type==='ai-class')&&FFA_OFFENSIVE_CARDS.has(t))lockGalleryTarget(drop.ai,'selection');
 const {EQUIPMENT,CLASSES,ATTACKS,REPAIRS}=WiredFFA;
 if(drop.type==='discard')return doAction(game.discardCard(0,index),"discard");
 if(EQUIPMENT.includes(t)&&drop.type==='human'){
  if(drop.node!=null){const par=game.find(p,drop.node);if(game.parentOK(p,{type:t},par)){guidedEquipmentChoice(index,t,par.id,release);return true;}}
  // Dropping on an empty part of the board opens the same explicit chooser
  // as clicking the hand card. Never silently attach floating equipment.
  equipmentChoice(index,t,release);
  return true;
 }
 if(CLASSES.includes(t)&&(drop.type==='classification'||drop.type==='human')){
  if(p.classes.length<2)return doAction(game.play(0,index));
  const target=p.classes[drop.slot??-1];
  if(target)return doAction(game.play(0,index,{replace:target.id}));
  classChoice(index,t);return true;
 }
 if(ATTACKS.includes(t)&&drop.type==='ai'){
  directAttack(index,t,drop.ai,drop.node);return true;
 }
 if((REPAIRS[t]||t==='helpdesk')&&drop.type==='human'){
  if(drop.node!=null)return doAction(game.play(0,index,{node:drop.node}));
  repairChoice(index,t);return true;
 }
 if(t==='audit'&&drop.type==='ai'){return doAction(game.play(0,index,{target:drop.ai}));}
 if((t==='hunter'||t==='seal')&&(drop.type==='ai'||drop.type==='ai-class')){
  if(drop.type==='ai-class')return doAction(game.play(0,index,{target:drop.ai,node:drop.node}));
  const foe=game.players[drop.ai];if(foe.classes.length===1)return doAction(game.play(0,index,{target:drop.ai,node:foe.classes[0].id}));
  const options=foe.classes.map(c=>({label:game.label(c.type),img:c.type,click:()=>doAction(game.play(0,index,{target:drop.ai,node:c.id}))}));
  if(options.length)modalChoices('STEAL FROM '+foe.name,'Select the Classification to steal.',options);
  else notify('That AI has no Classifications to steal.');return true;
 }
 return false;
}
function handleEquipmentDrop(id,drop,release=null){
 if(drop.type!=='human')return false;
 const p=game.players[0],node=game.find(p,id);if(!node||node.type==='switch')return false;
 function move(parent){const result=game.relocate(0,id,parent);if(result.ok&&release)window.WiredPhysical?.equipmentDrop(node.type,id,release);try{return doAction(result)}finally{window.WiredPhysical?.clearManual();}}
 if(drop.node!=null){const par=game.find(p,drop.node);if(!game.parentOK(p,node,par,id))return false;return move(drop.node);}
 return move(null);
}
function resetDrag(){
 if(!dragState)return;
 dragState.ghost?.remove();dragState.element?.classList.remove('drag-source');
 document.querySelectorAll('.drop-target').forEach(e=>e.classList.remove('drop-target'));
 dragState=null;
}
function pointerStart(e){
 if(!isActionReady()||e.button!==0||e.target.closest('dialog'))return;
 const source=dragOrigin(e.target);if(!source)return;
 dragState={...source,pointer:e.pointerId,x:e.clientX,y:e.clientY,dragging:false};
 if(source.kind==='hand'&&FFA_OFFENSIVE_CARDS.has(game.players[0].hand[source.index]))lockGalleryTarget(galleryFocusIndex,'selection');
 // Do not capture pointer here: the native click still opens selection on a tap.
}
function pointerMove(e){
 const d=dragState;if(!d||e.pointerId!==d.pointer)return;
 if(!d.dragging&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<9)return;
 if(!d.dragging){
  d.dragging=true;d.element.classList.add('drag-source');
  const ghost=document.createElement('div');ghost.className='wired-drag-ghost';
  if(d.kind==='hand'){const card=game.players[0].hand[d.index];ghost.innerHTML=cardImg(card)}
  else {const node=game.find(game.players[0],d.id);ghost.innerHTML=cardImg(node.type)}
  document.body.append(ghost);d.ghost=ghost;
 }
 if(e.cancelable)e.preventDefault();
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
 document.querySelectorAll('.drop-target').forEach(el=>el.classList.remove('drop-target'));
 const hit=document.elementFromPoint(e.clientX,e.clientY);
 const candidate=hit?.closest('.ai-board,#player-board,.discard,#inspect-network,#inspect-player-network,#inspect-player-classes,.inspect-foe-class,#gallery-featured,.gallery-thumbnail,.gallery-summary');if(candidate)candidate.classList.add('drop-target');
}
function pointerEnd(e){
 const d=dragState;if(!d||d.pointer!==e.pointerId)return;
 const wasDragging=d.dragging;
 const drop=wasDragging?findDrop(e.clientX,e.clientY):null;
 const ghostRect=d.ghost?.getBoundingClientRect();const release=ghostRect?{x:ghostRect.left+ghostRect.width/2,y:ghostRect.top+ghostRect.height/2,w:ghostRect.width,h:ghostRect.height}:{x:e.clientX,y:e.clientY};
 resetDrag();if(!wasDragging)return;
 suppressHandClickUntil=Date.now()+450;
 if(!isActionReady())return;
 if(d.kind==='hand'){
  selectedHand=d.index;
  const t=game.players[0].hand[d.index];if(drop?.node!=null&&['hacked','outage','newhire','secured','powered','trained','helpdesk'].includes(t))window.WiredPhysical?.manualDrop(t,drop.node);
  if(!handleHandDrop(d.index,drop,release)){
   // Dropping without a target cancels cleanly; clicking still opens the chooser.
   renderHand();notify('Drop on your network, an AI board, a Classification slot, or the discard bin.');
  }
  window.WiredPhysical?.clearManual();
 }else if(!handleEquipmentDrop(d.id,drop,release))notify('Drag equipment onto a compatible parent card or empty space in your network.');
}
document.addEventListener('pointerdown',pointerStart);
document.addEventListener('pointermove',pointerMove,{passive:false});
document.addEventListener('pointerup',pointerEnd);
document.addEventListener('pointercancel',()=>{resetDrag();syncGalleryTargetLock()});
document.addEventListener('dragstart',e=>{if(e.target.closest('.hand-card,.battle-svg'))e.preventDefault()});

setupFromUrl();
