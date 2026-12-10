
const DEF={switch:{label:'SWITCH',icon:'🔀',desc:'Connects directly to Internet',kind:'equipment'},cable2:{label:'CABLE ×2',icon:'🔌',desc:'Holds 2 computers',kind:'equipment'},cable3:{label:'CABLE ×3',icon:'🔌',desc:'Holds 3 computers',kind:'equipment'},computer:{label:'COMPUTER',icon:'💻',desc:'Earns 1 Bitcoin each turn if online',kind:'equipment'},hacked:{label:'HACKED',icon:'☠️',desc:'Disable rival equipment',kind:'action'},outage:{label:'POWER OUTAGE',icon:'⚡',desc:'Disable rival equipment',kind:'action'},newhire:{label:'NEW HIRE',icon:'👤',desc:'Disable rival equipment',kind:'action'},helpdesk:{label:'HELPDESK',icon:'🛠️',desc:'Remove all issues from equipment',kind:'action'},secured:{label:'SECURED',icon:'🛡️',desc:'Remove one HACKED issue',kind:'action'},powered:{label:'POWERED',icon:'🔋',desc:'Remove one POWER OUTAGE issue',kind:'action'},trained:{label:'TRAINED',icon:'🎓',desc:'Remove one NEW HIRE issue',kind:'action'},security:{label:'SECURITY SPECIALIST',icon:'🔐',desc:'Protect against HACKED',kind:'classification'},facilities:{label:'FACILITIES',icon:'🏭',desc:'Protect against POWER OUTAGE',kind:'classification'},supervisor:{label:'SUPERVISOR',icon:'📋',desc:'Protect against NEW HIRE',kind:'classification'},fieldtech:{label:'FIELD TECH',icon:'🧰',desc:'One extra equipment move / turn',kind:'classification'},audit:{label:'AUDIT',icon:'📑',desc:'Return half rival computers to hand',kind:'action'},hunter:{label:'HEAD HUNTER',icon:'🕵️',desc:'Steal a rival employee',kind:'classification'},seal:{label:'SEAL THE DEAL',icon:'🎯',desc:'Unblockable employee theft',kind:'classification'}};
function art(t){return 'assets/cards/'+t+'.webp'}
function cardArt(t,extra=''){return `<img class="card-art ${extra}" src="${art(t)}" alt="${esc(d(t).label)}" loading="lazy">`}
const LIMIT=25;let g=null,selection=null,view='self',idSeq=0;let draggingCard=null;const rand=(n)=>Math.floor(Math.random()*n);const id=()=>++idSeq;
const fresh=(name)=>({name,score:0,hand:[],equipment:[],classes:[],fieldUsed:0});
const me=()=>g.players[g.player],them=()=>g.players[1-g.player];const pool=(p)=>p.equipment;const equip=(p,i)=>p.equipment.find(x=>x.id===i);const d=(type)=>DEF[type];const has=(p,type)=>p.classes.some(c=>c.type===type);
const DECK_COUNTS=WiredSharedCore.DECK_COUNTS;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function makeDeck(){return WiredSharedCore.makeDeck()}
function newGame(){document.getElementById('names').showModal()}
function startGame(){autoQueue=[];autoStep=null;autoPicked=[];document.getElementById('connectmodal')?.close();idSeq=0;g={players:[fresh(document.getElementById('name0').value||'Company Alpha'),fresh(document.getElementById('name1').value||'Company Beta')],deck:makeDeck(),discard:[],player:0,moves:3,turn:1,ended:false,log:[],audit:null,hunter:null};for(let p of g.players)draw(p,6);document.getElementById('names').close();selection=null;view='self';msg('Solo match started. Build your network before CyberCorp AI does.');render()}
function draw(p,target){while(p.hand.length<target){if(!g.deck.length){if(!g.discard.length)break;g.deck=shuffle(g.discard.splice(0))}p.hand.push(g.deck.pop())}}
function msg(t){g.log.unshift(t);g.log=g.log.slice(0,40)}
function fieldBonusRemaining(p){return WiredSharedCore.fieldBonus(p)}
function myMove(isEquipment){if(isEquipment&&fieldBonusRemaining(me())>0){me().fieldUsed=Number(me().fieldUsed||0)+1;return true}if(g.moves>0){g.moves--;return true}return false}
function available(isEquipment){return g.moves>0||(isEquipment&&fieldBonusRemaining(me())>0)}
function online(p,node,visited=new Set()){return WiredSharedCore.online(p,node,visited)}
function mineCount(p){return WiredSharedCore.mining(p)}
// Pure, deterministic tree layout. Coordinates expand as cards are added;
// independent viewBoxes auto-fit the complete network on either side.
const CARD_W=77,CARD_H=77*1054/678,ROW_GAP=43,COL_GAP=17,TOP=22;
// Top-down tree: switches above cables above computers. Each subtree receives
// the width it needs, so adjacent branches never overlap at their natural size.
function networkGeometry(p){
 const items=p.equipment, byId=new Map(items.map(n=>[n.id,n]));
 const children=id=>items.filter(n=>n.parent===id);
 const roots=items.filter(n=>n.type==='switch'||n.parent===null||!byId.has(n.parent));
 const positions=new Map();let cursor=TOP,maxDepth=0;
 function place(n,depth,stack=new Set()){
  if(stack.has(n.id))return null; const next=new Set(stack);next.add(n.id);
  const kids=children(n.id).filter(k=>!next.has(k.id));
  const xs=kids.map(k=>place(k,depth+1,next)).filter(x=>x!==null);
  const x=xs.length?(xs[0]+xs[xs.length-1])/2:cursor+CARD_W/2;
  if(!xs.length)cursor+=CARD_W+COL_GAP;
  positions.set(n.id,{x,y:TOP+depth*(CARD_H+ROW_GAP)});
  maxDepth=Math.max(maxDepth,depth); return x;
 }
 roots.forEach(n=>place(n,0));items.filter(n=>!positions.has(n.id)).forEach(n=>place(n,0));
 return {positions,width:Math.max(300,cursor+TOP-COL_GAP),height:Math.max(380,TOP*2+(maxDepth+1)*CARD_H+maxDepth*ROW_GAP)};
}
function renderNetworkSvg(p,index){
 const geo=networkGeometry(p),{positions,width,height}=geo;
 const svg=document.getElementById('svg'+index);svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
 const links=[];
 for(const n of p.equipment){const a=positions.get(n.id),b=positions.get(n.parent);if(!a||!b)continue;
  const x1=b.x, x2=a.x, y1=b.y+CARD_H,y2=a.y;
  const bend=(y1+y2)/2, offline=!online(p,n);
  links.push(`<path class="netlink ${offline?'offline':''}" d="M ${x1} ${y1} C ${x1} ${bend}, ${x2} ${bend}, ${x2} ${y2}"/>`);
 }
 const nodes=[];
 for(const n of p.equipment){const pos=positions.get(n.id);if(!pos)continue;const up=online(p,n),floating=!up&&!n.issues.length,x=pos.x-CARD_W/2,y=pos.y;
  const title=esc(`${d(n.type).label} #${n.id} • ${up?'ONLINE':floating?'FLOATING':'OFFLINE'}${n.issues.length?' • '+n.issues.join(', '):''}`);
  const potential=isLegalNodeTarget(index,n,selection) || (draggingCard!==null && isLegalNodeTarget(index,n,handSelection(draggingCard))) || (selection?.mode==='relocate-from'&&index===0&&n.type!=='switch');
  const attackOverlays=n.issues.map((t,j)=>{const ow=CARD_W*.63,oh=ow*1.55,ox=x+(CARD_W-ow)/2+((j%3)-1)*3,oy=y+CARD_H*.18+(Math.floor(j/3)*11)+(j%3)*7;return `<g class="debuff-overlay" pointer-events="none"><image href="${art(t)}" x="${ox}" y="${oy}" width="${ow}" height="${oh}" preserveAspectRatio="xMidYMid meet" transform="rotate(90 ${ox+ow/2} ${oy+oh/2})"/><rect x="${x+3}" y="${y+CARD_H-31}" width="${CARD_W-6}" height="12" rx="3" fill="#802538"/><text x="${x+CARD_W/2}" y="${y+CARD_H-22}" text-anchor="middle" font-size="9" font-weight="bold" fill="white">${n.issues.length} DEBUFF${n.issues.length>1?'S':''}</text></g>`}).join('');
  nodes.push(`<g class="node-svg ${up?'online':'offline'} ${potential?'target':''}" onclick="selectBoardNode(${index},${n.id})" ondragover="allowNodeDrop(event,${index},${n.id})" ondrop="dropNode(event,${index},${n.id})" onmouseenter="inspectEquipment(${index},${n.id})" onpointerdown="equipPointerDown(event,${index},${n.id})" onpointermove="equipPointerMove(event)" onpointerup="equipPointerUp(event)" onpointercancel="equipPointerCancel(event)" tabindex="0" role="button" aria-label="${title}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectBoardNode(${index},${n.id})}"><title>${title}</title><rect class="node-frame" x="${x-3}" y="${y-3}" width="${CARD_W+6}" height="${CARD_H+6}" rx="7"/><image href="${art(n.type)}" x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" preserveAspectRatio="xMidYMid meet"/><rect x="${x}" y="${y+CARD_H-17}" width="${CARD_W}" height="17" rx="2" fill="${up?'#124c36':floating?'#715728':'#6b2736'}"/><text x="${x+CARD_W/2}" y="${y+CARD_H-5}" fill="white" font-size="10" font-weight="bold" text-anchor="middle">${up?'● ONLINE':floating?'◇ FLOATING':'✕ OFFLINE'}</text>${attackOverlays}</g>`)
 }
 if(!nodes.length)nodes.push(`<text x="${width/2}" y="${height/2}" fill="#9cc9c4" font-size="13" text-anchor="middle" pointer-events="none">${index===0?'SELECT A CARD TO BUILD':'AI has no equipment yet'}</text>`);
 svg.innerHTML=links.join('')+nodes.join('');
 document.getElementById('yield'+index).textContent=`+${mineCount(p)} ₿ / turn`;
 document.getElementById('zones'+index).innerHTML=`<div class="slot-wrap"><div class="slot-title">CLASSIFICATIONS · 2 SLOTS</div><div class="slot-strip" ondragover="allowClassDrop(event,${index})" ondrop="dropClassification(event,${index})" onclick="clickClassificationZone(${index},event)">${[0,1].map(k=>{let c=p.classes[k];return c?`<button class="slot filled" onclick="event.stopPropagation();selectBoardClass(${index},${c.id})" title="${esc(d(c.type).label)}"><img src="${art(c.type)}" alt="${esc(d(c.type).label)}"></button>`:`<div class="slot">+ Empty</div>`}).join('')}</div></div><div class="slot-wrap"><div class="slot-title">Audit / returned computers</div><div class="slot-strip">${g.audit&&g.audit.defender===index&&g.audit.stage==='select'?`<div class="slot" style="width:100%">${g.audit.selected.map(id=>`<img src=\"${art('computer')}\" style=\"height:37px;width:24px;object-fit:contain\" title=\"Computer #${id}\">`).join('')||'0 selected'} / ${g.audit.required}</div>`:`<div class="slot" style="width:100%">Awaiting event</div>`}</div></div>`;
}

// The original full card face follows the cursor during all drag operations.
function showDragAvatar(src,x,y){const a=document.getElementById('drag-avatar');if(!a)return;a.src=src;a.style.left=x+'px';a.style.top=y+'px';a.classList.add('visible')}
function moveDragAvatar(x,y){const a=document.getElementById('drag-avatar');if(a&&a.classList.contains('visible')){a.style.left=x+'px';a.style.top=y+'px'}}
function hideDragAvatar(){document.getElementById('drag-avatar')?.classList.remove('visible')}
document.addEventListener('dragover',e=>{if(draggingCard!==null)moveDragAvatar(e.clientX,e.clientY)},true);
document.addEventListener('dragend',hideDragAvatar,true);
// Floating equipment drag: dragging never spends a move until a valid target is released.
let equipmentDrag=null,suppressNodeClick=false;
function svgNodeAt(clientX,clientY,side){
 const el=document.elementFromPoint(clientX,clientY);
 const node=el?.closest?.('.node-svg');
 if(!node)return null;
 const m=/selectBoardNode\((\d+),(\d+)\)/.exec(node.getAttribute('onclick')||'');
 return m&&Number(m[1])===side?Number(m[2]):null;
}
function equipPointerDown(e,side,nodeId){
 if(side!==0||!g||g.player!==0||g.audit||g.ended||!available(true))return;
 const node=equip(g.players[0],nodeId);
 if(!node||node.type==='switch')return;
 equipmentDrag={side,nodeId,x:e.clientX,y:e.clientY,moved:false};
 e.currentTarget.setPointerCapture?.(e.pointerId);
}
function equipPointerMove(e){
 if(!equipmentDrag)return;
 const a=equipmentDrag;
 if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<7&&!a.moved)return;
 a.moved=true;
 showDragAvatar(art(equip(g.players[0],a.nodeId).type),e.clientX,e.clientY);
 const target=svgNodeAt(e.clientX,e.clientY,0),moving=equip(g.players[0],a.nodeId);
 const valid=target!==null&&target!==a.nodeId&&validParent(moving.type,equip(g.players[0],target),g.players[0])&&target!==moving.parent;
 document.getElementById('placementhint').textContent=valid?'Release to connect · 1 move':'Drag onto a compatible parent; release elsewhere to cancel';
}
function equipPointerUp(e){
 if(!equipmentDrag)return;
 const a=equipmentDrag;equipmentDrag=null;hideDragAvatar();
 if(!a.moved)return;
 suppressNodeClick=true;setTimeout(()=>suppressNodeClick=false,0);
 const target=svgNodeAt(e.clientX,e.clientY,0),moving=equip(g.players[0],a.nodeId);
 if(moving&&target!==null&&target!==a.nodeId&&target!==moving.parent&&validParent(moving.type,equip(g.players[0],target),g.players[0])&&available(true)){
  moving.parent=target;myMove(true);selection=null;msg(`Connected floating ${d(moving.type).label} #${moving.id}.`);render();
 }else{gentleHint('No connection made. Floating equipment unchanged; 0 moves spent.');render()}
}
function equipPointerCancel(e){equipmentDrag=null;hideDragAvatar();}

let toastHandle=null;
function eventToast(title,description){
 const el=document.getElementById('event-toast');if(!el)return;
 el.innerHTML=`<b>${esc(title)}</b><small>${esc(description)}</small>`;
 el.classList.remove('active');void el.offsetWidth;el.classList.add('active');
 if(toastHandle)clearTimeout(toastHandle);
 toastHandle=setTimeout(()=>el.classList.remove('active'),2100);
}
function showShieldWarning(protectedBy,side){
 const area=document.querySelector(side===0?'.network-side.yours':'.network-side.rival');
 if(area){area.classList.remove('shield-flash');void area.offsetWidth;area.classList.add('shield-flash');setTimeout(()=>area.classList.remove('shield-flash'),1650)}
 const attack={security:'hacked',facilities:'outage',supervisor:'newhire'}[protectedBy];
 if(!window.WiredShieldAnnouncement?.show(attack,d(protectedBy).label))eventToast('🛡 ATTACK BLOCKED',`${d(protectedBy).label} prevents this attack. No card or MOVE spent.`);
}
function selectBoardNode(side,nodeId){
 if(suppressNodeClick)return;
 if(side===1&&selection?.mode==='audit-ready'){commitAudit();return;}
 if(selection && !isLegalNodeTarget(side,equip(g.players[side],nodeId),selection) && selection.mode!=='relocate-from'){
  gentleHint('Not a valid target — no move spent. Choose a glowing location or cancel.');return;
 }
 view=side===0?'self':'enemy';chooseNode(nodeId)
}
function selectBoardClass(side,classId){view=side===0?'self':'enemy';chooseClass(classId)}
function inspectEquipment(side,nodeId){if(!g)return;const p=g.players[side],n=equip(p,nodeId);if(!n)return;let up=online(p,n);document.getElementById('inspector').innerHTML=`<img src="${art(n.type)}" alt=""><div><b>${esc(d(n.type).label)} #${n.id}</b><span class="${up?'good':'bad'}">${up?'● ONLINE':'● OFFLINE'}</span><div class="muted">${esc(d(n.type).desc)}</div>${n.issues.length?`<div class="bad">Issues: ${esc(n.issues.join(', '))}</div>`:''}</div>`}
function render(){if(!g)return;let p=g.players[0],enemy=g.players[1];for(let i=0;i<2;i++){let x=g.players[i],el=document.getElementById('score'+i);el.className='score'+(i===0?' current':'');el.innerHTML=`<div><small>${i===0?'● YOU':'● AI OPPONENT'}</small><div><b>${esc(x.name)}</b></div><small>${x.equipment.filter(e=>e.type==='computer'&&online(x,e)).length} mining computer(s)</small></div><div class="big">${x.score}<span> / 25 ₿</span></div>`}
document.getElementById('turnnum').textContent=g.turn;document.getElementById('phase').textContent=g.ended?'MATCH COMPLETE':g.player===1?'AI THINKING…':'YOUR TURN';document.getElementById('deck').textContent='Deck: '+g.deck.length;renderNetworkSvg(p,0);renderNetworkSvg(enemy,1);

document.getElementById('discardcount').textContent=g.discard.length;document.getElementById('handtitle').textContent=p.name+' — Hand';document.getElementById('movecount').textContent=g.moves+' moves'+(fieldBonusRemaining(p)>0?' + 1 equipment move':'');document.getElementById('hand').innerHTML=p.hand.map((t,i)=>`<button draggable="false" onpointerdown="handPointerDown(event,${i})" class="card ${d(t).kind} ${selection?.index===i?'active':''}" onclick="if(!suppressHandClick)chooseCard(${i})" aria-pressed="${selection?.index===i}" title="Click to select; drag onto highlighted target">${cardArt(t)}<small>${d(t).label} · 1 MOVE</small></button>`).join('')||'<div class="empty">No cards in hand</div>';document.getElementById('log').innerHTML=g.log.map(t=>`<div>${esc(t)}</div>`).join('');document.getElementById('guide').innerHTML=guide();document.getElementById('end').disabled=g.ended||g.player!==0||!!autoStep;document.getElementById('placementhint').innerHTML=placementHint();document.getElementById('svg0').classList.toggle('board-ready',['place-switch','place'].includes(selection?.mode)||(draggingCard!==null&&d(me().hand[draggingCard]).kind==='equipment'));document.getElementById('svg1').classList.toggle('audit-board-ready',selection?.mode==='audit-ready'||(draggingCard!==null&&me().hand[draggingCard]==='audit'));document.getElementById('pass').disabled=g.ended||g.player!==0;document.getElementById('move').disabled=g.ended||g.player!==0||!available(true);renderEventZone();renderAuditModal();renderHunterModal()}
function guide(){if(g.ended)return 'Game complete. Choose <b>New game</b> to play again.';if(g.hunter)return '<b>HEAD HUNTER EVENT:</b> Respond or pass in the event window.';if(g.audit)return '<b>AUDIT EVENT:</b> Use the event dialog to counter or select computers.';if(g.player===1)return '<b>AI is taking its turn.</b> It may build, repair, attack, or relocate equipment.';if(!selection)return '<b>Choose a card</b> from your hand, or relocate network equipment. Both networks remain visible, so click equipment on the appropriate side.';if(selection.mode==='relocate-from')return 'Select your own <b>CABLE or COMPUTER</b> to relocate.';if(selection.mode==='relocate-to')return 'Select a valid new parent: a SWITCH for a cable, or a CABLE with capacity for a computer.';if(selection.mode==='hunt')return 'Select a rival <b>employee</b> to initiate Head Hunter. The defender may counter with another Head Hunter.';if(selection.mode==='target')return selection.enemy?'Select <b>rival equipment</b> to disable.':'Select <b>your equipment</b> to repair.';if(selection.mode==='place')return 'Drop on empty space for FLOATING equipment, or click a glowing parent to connect. A Computer can sit beneath a Switch but earns no Bitcoin without a Cable.';if(selection.mode==='place-switch')return 'Place SWITCH by clicking the empty player network background.';if(selection.mode==='class-ready')return 'Place this employee in the classification slots below your network.';if(selection.mode==='audit-ready')return 'Click or drop AUDIT anywhere on the AI board. Counterplay begins only after the valid board target is confirmed.';return 'Choose an action.'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function cancelSelection(){selection=null;view='self';render()}
function discardHandIndex(index){
 // Discarding is free and does not require any remaining moves.
 // Invalid/cancelled drags must never mutate the hand or discard pile.
 if(!g||g.audit||g.hunter||g.player!==0||g.ended||!Number.isInteger(index)||index<0||index>=g.players[0].hand.length)return false;
 const card=g.players[0].hand.splice(index,1)[0];
 g.discard.push(card);
 msg(`${g.players[0].name} discarded ${d(card).label}.`);
 selection=null;view='self';render();return true;
}
function discardSelected(){
 if(!selection||selection.index===undefined){gentleHint('Select a hand card, or drag any card into the trash slot.');return false;}
 return discardHandIndex(selection.index);
}
function setView(v){view=v;render()}
function useCard(index){let type=me().hand.splice(index,1)[0];if((d(type).kind==='action'&&!['hacked','newhire','outage'].includes(type))||type==='hunter'||type==='seal')g.discard.push(type);myMove(d(type).kind==='equipment');msg(`${me().name} played ${d(type).label}.`);selection=null;render()}
function chooseCard(index){if(g?.hunter||g?.audit)return;
 if(!g||g.audit||g.ended||g.player!==0||index<0||index>=me().hand.length)return;
 if(selection?.index===index){cancelSelection();return}
 const type=me().hand[index],spec=d(type);
 // You may always select and discard any hand card, even with zero moves.
 // Legal-play functions check moves at the time of actual commitment.
 selection=handSelection(index);
 view=selection.enemy?'enemy':'self';render();
}
function handSelection(index){
 const type=g?.players[0].hand[index];if(!type)return null;
 const spec=d(type),s={index,type};
 if(type==='switch'){s.mode='place-switch';}
 else if(type==='audit'){s.mode='audit-ready';}
 else if(type==='hunter'||type==='seal'){s.mode='hunt';s.enemy=true;}
 else if(spec.kind==='classification'){s.mode=g.players[0].classes.length>=2?'replace-class':'class-ready';}
 else if(spec.kind==='equipment'){s.mode='place';}
 else{s.mode='target';s.enemy=['hacked','outage','newhire'].includes(type)}
 return s;
}
// Auto-attaching never calls myMove(): only the initial card play costs a move.
// A floating PC includes PCs staged directly under a switch without a cable.
function floatingNodes(p,type){return p.equipment.filter(n=>n.type===type&&!validExistingConnection(n,p));}
function validExistingConnection(n,p){if(n.parent===null)return false;const parent=equip(p,n.parent);return !!parent&&validConnectionType(n.type,parent.type)}
function validConnectionType(type,parentType){return type==='computer'?parentType.startsWith('cable'):type.startsWith('cable')?parentType==='switch':false}
// Auto-connect decisions are queued after the card is played. They never call myMove().
// Each step displays the complete current board geometry so choices are grounded in position.
let autoQueue=[],autoStep=null,autoPicked=[];
function queueAutoStep(step){if(step.candidates.length&&step.max>0)autoQueue.push(step)}
function autoCompleteForNewEquipment(newId){
 if(!guidedMode||!g||g.player!==0)return;
 const p=me(),created=equip(p,newId);if(!created)return;
 if(created.type==='switch'){
  const cables=p.equipment.filter(n=>n.type.startsWith('cable')&&!validExistingConnection(n,p));
  queueAutoStep({kind:'children-cables',target:newId,candidates:cables.map(n=>n.id),max:cables.length,label:'floating Cables',followup:true});
 }else if(created.type.startsWith('cable')){
  if(!validExistingConnection(created,p)){
   const switches=p.equipment.filter(n=>n.type==='switch');
   queueAutoStep({kind:'parent-switch',target:newId,candidates:switches.map(n=>n.id),max:1,label:'Switch'});
  }
  queueComputersForCable(created.id);
 }else if(created.type==='computer'&&!validExistingConnection(created,p)){
  const cables=p.equipment.filter(n=>n.type.startsWith('cable')&&validParent('computer',n,p));
  queueAutoStep({kind:'parent-cable',target:newId,candidates:cables.map(n=>n.id),max:1,label:'Cable'});
 }
 showNextAutoStep();
}
function queueComputersForCable(cableId){
 const p=me(),cable=equip(p,cableId);if(!cable)return;
 const cap=cable.type==='cable2'?2:3;
 const attached=p.equipment.filter(n=>n.type==='computer'&&n.parent===cable.id).length;
 const floating=floatingNodes(p,'computer');
 queueAutoStep({kind:'children-computers',target:cable.id,candidates:floating.map(n=>n.id),max:Math.max(0,cap-attached),label:'floating Computers'});
}
function showNextAutoStep(){
 if(autoStep)return;
 while(autoQueue.length){
  const next=autoQueue.shift(),p=me(),valid=next.candidates.filter(id=>{
    const n=equip(p,id),target=equip(p,next.target);if(!n||!target)return false;
    if(next.kind==='children-cables')return n.type.startsWith('cable')&&!validExistingConnection(n,p);
    if(next.kind==='children-computers')return n.type==='computer'&&!validExistingConnection(n,p);
    if(next.kind==='parent-switch')return n.type==='switch';
    return n.type.startsWith('cable')&&validParent('computer',n,p);
  });
  if(!valid.length||next.max<=0)continue;
  autoStep={...next,candidates:valid};autoPicked=[];renderAutoConnectModal();return;
 }
}
function renderAutoConnectModal(){
 if(!autoStep)return;
 const step=autoStep,p=me(),map=document.getElementById('connect-map'),modal=document.getElementById('connectmodal');
 const geo=networkGeometry(p),{positions,width,height}=geo;
 map.setAttribute('viewBox',`0 0 ${width} ${height}`);
 const links=[];
 for(const n of p.equipment){const a=positions.get(n.id),b=positions.get(n.parent);if(!a||!b)continue;
  const y1=b.y+CARD_H,y2=a.y,bend=(y1+y2)/2;
  links.push(`<path class="preview-link" d="M ${b.x} ${y1} C ${b.x} ${bend}, ${a.x} ${bend}, ${a.x} ${y2}"/>`);
 }
 const nodes=p.equipment.map(n=>{
  const pos=positions.get(n.id);if(!pos)return '';
  const eligible=step.candidates.includes(n.id),chosen=autoPicked.includes(n.id),x=pos.x-CARD_W/2,y=pos.y;
  const label=esc(d(n.type).label),state=online(p,n)?'ONLINE':n.issues.length?'DISABLED':'FLOATING';
  return `<g class="preview-node ${eligible?'eligible':'ineligible'} ${chosen?'picked':''}" ${eligible?`onclick="toggleAutoCandidate(${n.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleAutoCandidate(${n.id})}" role="checkbox" aria-checked="${chosen}" tabindex="0"`:'aria-hidden="true"'} aria-label="${label} #${n.id} ${state}"><title>${label} #${n.id} · ${state}${n.issues.length?' · '+n.issues.length+' debuffs':''}</title><rect class="preview-frame" x="${x-4}" y="${y-4}" width="${CARD_W+8}" height="${CARD_H+8}" rx="7"/><image class="preview-card" href="${art(n.type)}" x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" preserveAspectRatio="xMidYMid meet"/><rect x="${x}" y="${y+CARD_H-17}" width="${CARD_W}" height="17" rx="2" fill="${chosen?'#11654b':eligible?'#28564a':'#1b2b38'}"/><text class="preview-status" x="${pos.x}" y="${y+CARD_H-5}">#${n.id} ${eligible?(chosen?'✓ SELECTED':'SELECT'):'· '+state}</text>${chosen?`<text class="preview-check" x="${x+CARD_W-8}" y="${y+18}">✓</text>`:''}</g>`;
 }).join('');
 map.innerHTML=links.join('')+nodes;
 const subject=equip(p,step.target);
 document.getElementById('connect-title').textContent=step.kind==='children-cables'?'Connect floating Cables':step.kind==='children-computers'?'Connect floating Computers':step.kind==='parent-switch'?'Choose a Switch':'Choose a Cable';
 document.getElementById('connect-help').textContent=`Select up to ${step.max} ${step.label} for ${d(subject.type).label} #${subject.id}. Cards appear in their actual relative board locations. Leave unselected cards floating.`;
 document.getElementById('connect-count').textContent=`${autoPicked.length} / ${Math.min(step.max,step.candidates.length)} selected · 0 extra moves`;
 document.getElementById('connect-confirm').disabled=!autoPicked.length;
 if(!modal.open)modal.showModal();
}
function toggleAutoCandidate(id){
 if(!autoStep||!autoStep.candidates.includes(id))return;
 if(autoPicked.includes(id))autoPicked=autoPicked.filter(x=>x!==id);
 else if(autoPicked.length<autoStep.max)autoPicked.push(id);
 else if(autoStep.max===1)autoPicked=[id];
 renderAutoConnectModal();
}
function finishAutoConnect(skip=false){
 const step=autoStep;if(!step)return;
 document.getElementById('connectmodal').close();autoStep=null;
 let count=0;
 if(!skip){for(const candidateId of autoPicked){
  const n=equip(me(),candidateId),target=equip(me(),step.target);if(!n||!target)continue;
  if(step.kind==='children-cables'||step.kind==='children-computers')n.parent=target.id;
  else target.parent=n.id;
  count++;
  // A moved node retains its issues array (and therefore all debuff overlays).
  if(step.kind==='children-cables')queueComputersForCable(n.id);
 }}
 if(count)msg(`Auto-connected ${count} card${count===1?'':'s'} for free.`);
 autoPicked=[];render();showNextAutoStep();
}
function autoFillCable(cable,p){if(g?.player!==0||!guidedMode)return 0;queueComputersForCable(cable.id);showNextAutoStep();return 0;}
function commitSwitch(){
 if(!selection||selection.mode!=='place-switch'||!available(true))return false;
 const i=selection.index;const node={id:id(),type:'switch',parent:null,issues:[]};me().equipment.push(node);useCard(i);autoCompleteForNewEquipment(node.id);return true;
}
function commitAudit(){
 if(!selection||selection.mode!=='audit-ready'||!available(false))return false;
 if(!them().equipment.some(n=>n.type==='computer')){gentleHint('AI has no computers to Audit — no move spent.');return false}
 const i=selection.index;useCard(i);startAudit(0);return true;
}
function commitClass(){
 if(!selection||selection.mode!=='class-ready'||!available(false))return false;
 if(me().classes.length>=2){gentleHint('Both employee slots are full. Select a classification to replace.');return false}
 const i=selection.index,type=selection.type;
 me().classes.push({id:id(),type});onHire(type);useCard(i);return true;
}
let guidedMode=true;
function toggleConnectionMode(){guidedMode=!guidedMode;document.getElementById('difficulty').textContent=guidedMode?'GUIDED · ON':'PRO · ON';gentleHint(guidedMode?'Guided connection prompts enabled.':'Pro mode: free placement without prompts.');}
function guidedPlacement(type){
 if(!guidedMode)return undefined;
 const parents=me().equipment.filter(n=>validParent(type,n,me()));
 if(!parents.length)return null;
 const names=parents.map((n,i)=>`${i+1}. ${d(n.type).label} #${n.id}${online(me(),n)?' (online)':' (offline)'}`).join('\n');
 const text=`Choose connection for ${d(type).label}:\n${names}\n\nEnter a number, or Cancel to keep floating.`;
 const answer=window.prompt(text,'1');
 if(answer===null)return null;
 const i=Number(answer)-1;
 return Number.isInteger(i)&&parents[i]?parents[i].id:null;
}
function commitFloating(){
 if(!selection||selection.mode!=='place'||!available(true))return false;
 const type=selection.type;
 if(type!=='computer'&&!type.startsWith('cable'))return false;
 const i=selection.index;
 const parent=null; // Guided connection choices are handled visually after placement.
 const node={id:id(),type,parent:null,issues:[]};me().equipment.push(node);
 useCard(i);msg(parent===null?`Placed floating ${d(type).label}. Connect it later to bring it online.`:`Placed ${d(type).label} on #${parent}.`);autoCompleteForNewEquipment(node.id);return true;
}
function clickBoardBackground(event,side=0){
 if(event.target.closest('.node-svg'))return;
 if(side===1){if(selection?.mode==='audit-ready')commitAudit();return;}
 if(selection?.mode==='place-switch')commitSwitch();
 else if(selection?.mode==='place')commitFloating();
 else if(selection?.mode==='relocate-to'){const moving=equip(me(),selection.from);if(moving&&moving.parent!==null&&available(true)){moving.parent=null;myMove(true);msg('Equipment disconnected: now floating.');selection=null;render();}}
}

function clickEventZone(){if(selection?.mode==='audit-ready')commitAudit()}
function clickClassificationZone(side,event){
 if(side===0&&selection?.mode==='class-ready')commitClass();
}
function isLegalNodeTarget(side,n,s){
 if(!n||!s||!g||g.player!==0||g.ended||g.audit||g.hunter)return false;
 if(s.mode==='place')return side===0&&(validParent(s.type,n,g.players[0])||(s.type==='computer'&&n.type==='switch'));
 if(s.mode==='target'){
  if(side!==(s.enemy?1:0))return false;
  if(s.enemy)return true; // protected equipment remains targetable so the player sees why it was blocked
  return s.type==='helpdesk'?n.issues.length>0:n.issues.includes({secured:'hacked',powered:'outage',trained:'newhire'}[s.type]);
 }
 if(s.mode==='relocate-from')return side===0&&n.type!=='switch';
 if(s.mode==='relocate-to'){
  const moving=equip(g.players[0],s.from);
  return side===0&&!!moving&&n.id!==moving.parent&&n.id!==moving.id&&validParent(moving.type,n,g.players[0]);
 }
 return false;
}
function placementHint(){
 if(g.ended)return 'Match complete.';
 if(g.player===1)return 'AI is playing…';
 if(!selection)return 'Click a card to arm it; drag to a valid zone. Esc cancels without spending a move.';
 return ({'place-switch':'SWITCH READY · click empty space in your network, or drag onto it.','place':'EQUIPMENT READY · drop on an empty space to FLOAT, or attach to a glowing parent.','target':'TARGET READY · choose a glowing equipment card on the correct side.','class-ready':'EMPLOYEE READY · click or drop onto your Classification slots.','replace-class':'SLOTS FULL · click the employee you want to replace.','audit-ready':'AUDIT READY · target ANYWHERE on the AI board, or use the Event Area.','hunt':'HEAD HUNTER · choose an AI employee to steal.','relocate-from':'RELOCATE · click your cable or computer.','relocate-to':'RELOCATE · choose a glowing new connection.'})[selection.mode]||'Select a valid target';
}
function gentleHint(t){const el=document.getElementById('placementhint');if(el){el.textContent=t;el.classList.add('warning');setTimeout(()=>el.classList.remove('warning'),900)}}
function onHire(type,p=me()){g.discard.push(...WiredSharedCore.cureClassification(p,type))}
function chooseClass(classId){
 if(selection?.mode==='hunt'&&view==='enemy'){
  const defender=them(),employee=defender.classes.find(c=>c.id===classId);
  if(!employee||!available(false))return;
  const side=0,type=selection.type,ix=selection.index;
  useCard(ix); // initial card costs one regular MOVE
  beginHunter(side,classId,type==='seal');return;
 }
 if(selection?.mode==='replace-class'&&view==='self'){
  let p=me(),i=p.classes.findIndex(c=>c.id===classId);if(i<0)return;
  g.discard.push(p.classes[i].type);p.classes.splice(i,1);
  p.classes.push({id:id(),type:selection.type});onHire(selection.type);useCard(selection.index);
 }
}
function validParent(type,n,p){return WiredSharedCore.parentOK(p,{type},n)}
function chooseNode(nodeId){if(g.audit||g.hunter||!selection||g.ended||g.player!==0)return;
 if(!available(d(selection.type).kind==='equipment') && !selection.mode.startsWith('relocate')){gentleHint('No moves left to play this card. You may still discard it for free.');return;}let p=view==='self'?me():them(),n=equip(p,nodeId);if(!n)return;let s=selection;
if(s.mode==='place'){if(view!=='self'||!(validParent(s.type,n,me())||(s.type==='computer'&&n.type==='switch'))){gentleHint('Invalid placement — no move spent.');return}const floating=s.type==='computer'&&n.type==='switch';const created={id:id(),type:s.type,parent:n.id,issues:[]};me().equipment.push(created);useCard(s.index);autoCompleteForNewEquipment(created.id);if(floating)msg('Computer placed beneath Switch as FLOATING equipment — add a Cable and relocate it to earn Bitcoin.');return}
if(s.mode==='target'){if(view!==(s.enemy?'enemy':'self'))return;let t=s.type;if(s.enemy){const result=WiredSharedActions.attack(p,n,t);if(!result.ok){if(result.blockedBy){msg('Blocked by '+d(result.blockedBy).label+'!');showShieldWarning(result.blockedBy,side)}else gentleHint(result.error);render();return}}else{const result=WiredSharedActions.repair(p,n,t);if(!result.ok){msg(result.error);render();return}g.discard.push(...result.removed)}useCard(s.index);return}
if(s.mode==='relocate-from'){if(view!=='self'||n.type==='switch')return;selection={mode:'relocate-to',from:nodeId,type:n.type};render();return}
if(s.mode==='relocate-to'){if(view!=='self')return;let moving=equip(me(),s.from);if(n.id===moving.parent||!validParent(moving.type,n,me())){msg('Choose another valid parent.');render();return}moving.parent=n.id;myMove(true);msg(`${me().name} relocated ${d(moving.type).label} #${moving.id}.`);selection=null;render()}}
function beginMove(){if(g.player!==0||!available(true))return;selection={mode:'relocate-from'};view='self';render()}
function passTurn(){endTurn()}
function endTurn(){
  if(!g||g.audit||g.hunter||g.ended||g.player!==0)return;
  const p=g.players[0];draw(p,6);
  const gain=mineCount(p);p.score+=gain;
  msg(`${p.name} mined ${gain} Bitcoin; total ${p.score}.`);
  if(checkWin(p))return;
  g.player=1;g.turn++;g.moves=3;g.players[1].fieldUsed=0;selection=null;view='self';render();
  // AI actions execute on the next browser tick so the phase change is visible.
  window.setTimeout(runAITurn,450);
}
// HEAD HUNTER event: defender and attacker can counter with HEAD HUNTER
// or SEAL THE DEAL. Counter parity determines the result. A SEAL THE DEAL
// initiation or response resolves immediately and cannot itself be countered.
function beginHunter(attacker,targetId,sealed=false){
 const defender=1-attacker, victim=g.players[defender].classes.find(c=>c.id===targetId);
 if(!victim)return false;
 g.hunter={attacker,defender,targetId,targetType:victim.type,sealed,
  chain:[{side:attacker,type:sealed?'seal':'hunter'}],responder:defender,
  outside:new Set(),status:sealed?'resolved':'counter'};
 msg(`${g.players[attacker].name} played ${sealed?'SEAL THE DEAL':'HEAD HUNTER'} against ${d(victim.type).label}.`);
 eventToast(sealed?'🔒 UNBLOCKABLE HEAD HUNTER':'🎯 HEAD HUNTER',`${g.players[defender].name}'s ${d(victim.type).label} is targeted.`);
 render();
 if(sealed)setTimeout(()=>finishHunter(true),850);else scheduleHunterAI();
 return true;
}
function hunterPlayCounter(side,index){
 const h=g?.hunter;if(!h||h.status!=='counter'||h.responder!==side)return false;
 const p=g.players[side],type=p.hand[index];if(type!=='hunter'&&type!=='seal')return false;
 p.hand.splice(index,1);g.discard.push(type);h.chain.push({side,type});
 if(side!==g.player)h.outside.add(side);
 if(type==='seal'){
  msg(`${p.name} COUNTERED Head Hunter with SEAL THE DEAL — UNBLOCKABLE.`);
  eventToast('🔒 SEAL THE DEAL COUNTER',`${p.name} ended the Head Hunter counter battle.`);
  finishHunter(WiredSharedActions.eventSucceeded('hunter',h.chain.length-1));
  return true;
 }
 h.responder=1-side;
 msg(`${p.name} COUNTERED Head Hunter with another Head Hunter.`);
 eventToast('⚡ HEAD HUNTER COUNTER',`${p.name} played HEAD HUNTER · chain length ${h.chain.length}`);
 render();scheduleHunterAI();return true;
}
function hunterPass(side){
 const h=g?.hunter;if(!h||h.status!=='counter'||h.responder!==side)return;
 const counterCount=h.chain.length-1;
 finishHunter(WiredSharedActions.eventSucceeded('hunter',counterCount,h.sealed));
}
function scheduleHunterAI(){
 const h=g?.hunter;if(!h||h.responder!==1||h.status!=='counter')return;
 setTimeout(()=>{
  if(g?.hunter!==h||h.status!=='counter'||h.responder!==1)return;
  const ai=g.players[1];let index=ai.hand.indexOf('hunter');
  if(index<0)index=ai.hand.indexOf('seal');
  if(index>=0)hunterPlayCounter(1,index);else hunterPass(1);
 },750);
}
function finishHunter(success){
 const h=g?.hunter;if(!h)return;
 if(success){
  const victim=g.players[h.defender].classes.find(c=>c.id===h.targetId);
  if(victim && h.attacker===0){
   // Pause the resolution. Theft is NOT committed until player picks a slot.
   h.status='choose-hunt';h.responder=0;
   eventToast('HEAD HUNTER SUCCESSFUL','Recruit or discard the captured Classification.');
   render();return;
  }
  if(victim){const choice=WiredSharedActions.huntDecision(g.players[h.attacker],victim);return completeHunter(success,choice.replaceId,choice.decision);}

 }
 completeHunter(success,null);
}
function hunterChooseReplacement(classId){
 const h=g?.hunter;if(!h||h.status!=='choose-hunt'||h.attacker!==0)return false;
 if(!g.players[0].classes.some(c=>c.id===classId))return false;
 completeHunter(true,classId);return true;
}
function hunterChooseOutcome(decision){const h=g?.hunter;if(!h||h.status!=='choose-hunt'||h.attacker!==0||!['recruit','discard'].includes(decision))return false;if(decision==='recruit'&&g.players[0].classes.length>=2)return false;completeHunter(true,null,decision);return true;}
function completeHunter(success,replaceId,decision='recruit'){
 const h=g?.hunter;if(!h)return;
 if(success){
  const victim=g.players[h.defender].classes.find(c=>c.id===h.targetId);
  if(victim){
   const target=g.players[h.attacker];
   if(decision==='discard'){g.players[h.defender].classes=g.players[h.defender].classes.filter(c=>c.id!==h.targetId);g.discard.push(victim.type);}else{
   if(target.classes.length>=2){
    const i=target.classes.findIndex(c=>c.id===replaceId);
    if(i<0){msg('Select a Classification to replace.');return;}
    g.discard.push(target.classes[i].type);target.classes.splice(i,1);
   }
   g.players[h.defender].classes=g.players[h.defender].classes.filter(c=>c.id!==h.targetId);
   target.classes.push({id:id(),type:victim.type});onHire(victim.type,target);}
   window.WiredChibiChat?.huntOutcome?.(g,h.attacker,h.defender,decision);
  }
 }
 msg(`HEAD HUNTER ${success?(decision==='discard'?'SUCCEEDED — employee discarded.':'SUCCEEDED — employee transferred.'):'BLOCKED — employee stays.'}`);
 eventToast(success?'✅ HEAD HUNTER SUCCESS':'🛡 HEAD HUNTER BLOCKED',success?'Classification resolved.':'The defender kept their employee.');
 for(const side of h.outside)draw(g.players[side],6);
 g.hunter=null;
 const modal=document.getElementById('huntermodal');if(modal.open)modal.close();
 selection=null;view='self';render();
 if(g.player===1&&!g.ended)setTimeout(runAITurn,420);
}
function renderHunterModal(){
 const h=g?.hunter,modal=document.getElementById('huntermodal');
 if(!h){if(modal.open)modal.close();return}
 if(!modal.open)modal.showModal();
 document.getElementById('hunterhead').textContent=`${g.players[h.attacker].name} targets ${g.players[h.defender].name}'s ${d(h.targetType).label}`;
 const stack=h.chain.map((entry,i)=>`<div class="stack-card"><img src="${art(entry.type)}" alt="${d(entry.type).label}"><span>${entry.side===0?'YOU':'AI'}${i?' · COUNTER':' · ATTACK'}</span></div>`).join('<span class="counter-arrow">↔</span>');
 const body=document.getElementById('hunterbody');
 if(h.status==='choose-hunt'){
  const full=g.players[0].classes.length>=2;
  body.innerHTML=`<h3>HEAD HUNTER SUCCESSFUL</h3><p>Recruit or discard the captured <b>${esc(d(h.targetType).label)}</b>. No additional move.</p><div class="wired-hunt-captured"><img src="${art(h.targetType)}" alt="${esc(d(h.targetType).label)}"></div><div class="hunter-replace-options">${full?g.players[0].classes.map(c=>`<button onclick="hunterChooseReplacement(${c.id})"><img src="${art(c.type)}" alt=""><span>RECRUIT · REPLACE ${esc(d(c.type).label)}</span></button>`).join(''):`<button class="primary" onclick="hunterChooseOutcome('recruit')">RECRUIT</button>`}<button class="wired-hunt-discard" onclick="hunterChooseOutcome('discard')">DISCARD CAPTURED EMPLOYEE</button></div>`;
  return;
 }
 const idx=g.players[0].hand.indexOf('hunter'),sealIdx=g.players[0].hand.indexOf('seal');
 body.innerHTML=`<p>${h.sealed?'SEAL THE DEAL cannot be countered.':'Players can counter with HEAD HUNTER or SEAL THE DEAL. SEAL THE DEAL is unblockable and ends the counter battle immediately.'}</p><div class="hunter-counter-stack">${stack}</div>${h.status==='counter'?`<p><b>${h.responder===0?'YOUR RESPONSE':'AI IS DECIDING...'}</b> · ${h.chain.length-1} counter(s) played.</p>${h.responder===0?`<div class="hunter-buttons"><button class="primary" ${idx<0?'disabled':''} onclick="hunterPlayCounter(0,g.players[0].hand.indexOf('hunter'))">PLAY HEAD HUNTER (FREE RESPONSE)</button><button class="primary" ${sealIdx<0?'disabled':''} onclick="hunterPlayCounter(0,g.players[0].hand.indexOf('seal'))">SEAL THE DEAL (UNBLOCKABLE)</button><button onclick="hunterPass(0)">PASS / RESOLVE</button></div>`:'<p class="muted">AI is considering a counter…</p>'}`:'<p>Unblockable theft resolving…</p>'}<small>Counter cards cost 0 moves. Players responding outside their turn draw back to six when the event ends.</small>`;
}
// AUDIT (EVENT): alternating HACKED / SECURED counter chain.
// The player who played Audit chooses the affected computers if the Audit succeeds.
// The opponent may play a response outside their regular turn, free of MOVE cost.
function startAudit(attacker){
 const defender=1-attacker,required=Math.ceil(g.players[defender].equipment.filter(n=>n.type==='computer').length/2);
 g.audit={attacker,defender,required,chain:[{side:attacker,type:'audit'}],responder:defender,stage:'counter',selected:[],respondedOutside:new Set()};
 msg(`${g.players[attacker].name} began AUDIT; ${required} computers at risk.`);render();scheduleAuditAI();
}
function auditResponseType(){const a=g.audit;if(!a)return null;return WiredSharedActions.responseChoice('audit',a.chain,true).nextCard}
function scheduleAuditAI(){if(!g?.audit)return;const a=g.audit;if(a.stage==='counter'&&a.responder===1){window.setTimeout(()=>{
 if(!g?.audit||g.audit!==a||a.stage!=='counter'||a.responder!==1)return;
 const type=auditResponseType(),p=g.players[1],i=p.hand.indexOf(type);
 const want=i>=0&&(type==='hacked'?a.required>0:true);
 if(want)auditPlayCounter(1,i);else auditPass(1);
 },500)}}
function auditPlayCounter(side,handIndex){const a=g?.audit;if(!a||a.stage!=='counter'||a.responder!==side)return false;
 const p=g.players[side],expected=auditResponseType();if(p.hand[handIndex]!==expected)return false;
 p.hand.splice(handIndex,1);g.discard.push(expected);a.chain.push({side,type:expected});
 if(side!==g.player)a.respondedOutside.add(side);
 a.responder=1-side;msg(`${p.name} countered with ${d(expected).label}.`);render();scheduleAuditAI();return true;
}
function auditPass(side){const a=g?.audit;if(!a||a.stage!=='counter'||a.responder!==side)return;
 const success=WiredSharedActions.eventSucceeded('audit',a.chain.length-1);
 msg(`${g.players[side].name} passed: AUDIT ${success?'proceeds':'is blocked'}.`);
 if(!success){finishAudit(false);return}
 a.stage='select';a.selected=[];render();
 if(a.attacker===1)window.setTimeout(()=>{
  if(g.audit!==a||a.stage!=='select')return;
  const target=g.players[a.defender];const chosen=target.equipment.filter(n=>n.type==='computer').sort((x,y)=>Number(online(target,y))-Number(online(target,x))).slice(0,a.required);
  a.selected=chosen.map(n=>n.id);confirmAuditSelection();
 },650)
}
function toggleAuditComputer(id){const a=g?.audit;if(!a||a.stage!=='select'||a.attacker!==0)return;
 const target=g.players[a.defender];if(!target.equipment.some(n=>n.id===id&&n.type==='computer'))return;
 if(a.selected.includes(id))a.selected=a.selected.filter(n=>n!==id);
 else if(a.selected.length<a.required)a.selected.push(id);
 render();
}
function confirmAuditSelection(){const a=g?.audit;if(!a||a.stage!=='select'||a.selected.length!==a.required)return;
 const defender=g.players[a.defender];for(const id of a.selected){const idx=defender.equipment.findIndex(n=>n.id===id&&n.type==='computer');if(idx>=0){defender.equipment.splice(idx,1);defender.hand.push('computer')}}
 msg(`${g.players[a.attacker].name} completed AUDIT: ${a.selected.length} computers returned to ${defender.name}'s hand.`);
 finishAudit(true);
}
function finishAudit(success){const a=g.audit;if(!a)return;
 for(const side of a.respondedOutside)draw(g.players[side],6);
 g.audit=null;const dialog=document.getElementById('auditmodal');if(dialog.open)dialog.close();render();
 if(g.player===1&&!g.ended)window.setTimeout(runAITurn,300);
}
function renderAuditModal(){const a=g.audit,dialog=document.getElementById('auditmodal');if(!a){if(dialog.open)dialog.close();return}
 if(!dialog.open)dialog.showModal();
 document.getElementById('audithead').textContent=`${g.players[a.attacker].name} → ${g.players[a.defender].name} · ${a.required} computer(s) at risk`;
 const stack=`<div class="audit-stack">${a.chain.map((x,i)=>`<div class="stack-card"><img src="${art(x.type)}" alt=""><span>${i===0?'AUDIT':esc(d(x.type).label)}<br><small>${x.side===0?'YOU':'AI'}</small></span></div>`).join('')}</div>`;
 const body=document.getElementById('auditbody');
 if(a.stage==='counter'){
  const type=auditResponseType(),side=a.responder,player=g.players[side],available=player.hand.indexOf(type)>=0;
  body.innerHTML=`<p>${a.chain.length===1?'Audit played. Defender may counter with HACKED.':'Counter chain continues. HACKED and SECURED alternate.'} The last uncountered response determines whether Audit succeeds.</p>${stack}<div class="line"></div><p><b>${side===0?'YOUR RESPONSE':'AI RESPONSE'}</b> · ${esc(d(type).label)} can ${type==='hacked'?'block Audit':'restore Audit'}.</p>${side===0?`<div class="audit-buttons"><button class="primary" ${available?'':'disabled'} onclick="auditPlayCounter(0,g.players[0].hand.indexOf('${type}'))"><img src="${art(type)}" alt="">Play ${esc(d(type).label)} (free response)</button><button onclick="auditPass(0)">Pass / stop countering</button></div>`:'<p class="muted">AI is deciding whether to counter…</p>'}<small>Response cards do not spend a MOVE. A responder playing outside their turn draws back to six after the event.</small>`;
 }else{
  const defender=g.players[a.defender],computers=defender.equipment.filter(n=>n.type==='computer');
  body.innerHTML=`<p><b>${a.attacker===0?'Choose the AI computers to return.':'AI is choosing your computers.'}</b> Select exactly ${a.required} of ${computers.length}. The returned computers go to the defender's hand, not the discard pile.</p>${stack}<p>Selected: <b>${a.selected.length} / ${a.required}</b></p><div class="audit-choices">${computers.map(n=>`<button class="${a.selected.includes(n.id)?'checked':''}" ${a.attacker===0?`onclick="toggleAuditComputer(${n.id})"`:'disabled'}><img src="${art('computer')}" alt="Computer"><span>#${n.id} ${online(defender,n)?'● Online':'○ Offline'}</span></button>`).join('')}</div><div class="audit-buttons">${a.attacker===0?`<button class="primary" ${a.selected.length===a.required?'':'disabled'} onclick="confirmAuditSelection()">Return selected computers</button>`:'<span class="muted">AI resolving Audit…</span>'}</div>`;
 }
}
function renderEventZone(){const h=g.hunter;if(h){document.getElementById('eventzone').innerHTML=`<img src="${art(h.chain[0]?.type==='seal'?'seal':'hunter')}" alt="${h.chain[0]?.type==='seal'?'Seal the Deal':'Head Hunter'}"><b>HEAD HUNTER EVENT</b><small>${h.chain.length} cards in counter chain · ${d(h.targetType).label} targeted</small>`;return;}const a=g.audit;document.getElementById('eventzone').innerHTML=a?`<img src="${art('audit')}" alt="Audit"><b>AUDIT EVENT</b><small>${a.stage==='counter'?'Counter chain: '+a.chain.map(x=>d(x.type).label).join(' → '):'Selecting '+a.required+' computers to return'}</small>`:'<b>EVENT AREA</b><small>Audit / counter stack appears here during resolution</small>'}
// Pointer drag uses DOM hit testing and captures the pointer at document scope.
// No state mutation or MOVE deduction occurs until a validated destination commits.
let handPointer=null,suppressHandClick=false;
function handPointerDown(e,index){
 if(e.button!==0||!g||g.player!==0||g.audit||g.hunter||g.ended)return;
 const t=me().hand[index];if(!t)return; // dragging to DISCARD stays available at 0 MOVES
 handPointer={index,x:e.clientX,y:e.clientY,moving:false};
}
function handPointerMove(e){
 const drag=handPointer;if(!drag)return;
 if(!drag.moving&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
 if(!drag.moving){drag.moving=true;document.body.classList.add('drag-active');}
 showDragAvatar(art(me().hand[drag.index]),e.clientX,e.clientY);
 const under=document.elementFromPoint(e.clientX,e.clientY);
 const discardZone=document.getElementById('dropzone');
 discardZone?.classList.toggle('over',!!under?.closest?.('#dropzone'));
 document.querySelectorAll('.pointer-valid').forEach(el=>el.classList.remove('pointer-valid'));
 const node=under?.closest?.('.node-svg'),m=node&&/selectBoardNode\((\d+),(\d+)\)/.exec(node.getAttribute('onclick')||'');
 if(m&&isLegalNodeTarget(+m[1],equip(g.players[+m[1]],+m[2]),handSelection(drag.index)))node.classList.add('pointer-valid');
}
function handPointerUp(e){
 const drag=handPointer;if(!drag)return;handPointer=null;
 hideDragAvatar();document.body.classList.remove('drag-active');
 document.getElementById('dropzone')?.classList.remove('over');
 document.querySelectorAll('.pointer-valid').forEach(el=>el.classList.remove('pointer-valid'));
 if(!drag.moving)return; // native click selects, never spends a move
 suppressHandClick=true;setTimeout(()=>suppressHandClick=false,60);
 const el=document.elementFromPoint(e.clientX,e.clientY);if(!el)return;
 const i=drag.index,s=handSelection(i);if(!s)return;
 const node=el.closest?.('.node-svg');
 if(node){
  const m=/selectBoardNode\((\d+),(\d+)\)/.exec(node.getAttribute('onclick')||'');
  if(m){const side=Number(m[1]),nid=Number(m[2]);
   if(s.mode==='audit-ready'&&side===1){selection=s;commitAudit();return;}
   if(isLegalNodeTarget(side,equip(g.players[side],nid),s)){selection=s;selectBoardNode(side,nid);return;}
  }
 }
 if(el.closest('#dropzone')){discardHandIndex(i);return;}
 if(el.closest('#eventzone')&&s.mode==='audit-ready'){selection=s;commitAudit();return;}
 if(el.closest('#zones0')&&s.mode==='class-ready'){selection=s;commitClass();return;}
 const side=el.closest('.network-side.yours')?0:el.closest('.network-side.rival')?1:-1;
 if(side===1&&s.mode==='audit-ready'){selection=s;commitAudit();return;}
 if(side===0){if(s.mode==='place-switch'){selection=s;commitSwitch();return;}
  if(s.mode==='place'){selection=s;commitFloating();return;}}
 gentleHint('Drop cancelled. Card and moves unchanged.');
}
document.addEventListener('pointermove',handPointerMove,true);
document.addEventListener('pointerup',handPointerUp,true);
document.addEventListener('pointercancel',()=>{handPointer=null;hideDragAvatar();document.body.classList.remove('drag-active');document.getElementById('dropzone')?.classList.remove('over')},true);
// Dragging is transaction-like: only validated destinations call useCard/myMove.
// A failed drop, outside drop, Escape, or cancelled drag changes no game state.
function dragCard(e,index){
 if(!g||g.audit||g.player!==0||g.ended||index<0||index>=me().hand.length||!available(d(me().hand[index]).kind==='equipment')){e.preventDefault();return}
 draggingCard=index;e.currentTarget.classList.add('dragging');showDragAvatar(art(me().hand[index]),e.clientX,e.clientY);
 e.dataTransfer.setData('text/plain',`wired-card:${index}`);e.dataTransfer.effectAllowed='move';
 const img=e.currentTarget.querySelector('.card-art');
 if(img){try{const blank=new Image();blank.src='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';e.dataTransfer.setDragImage(blank,0,0)}catch(_){}}
 document.body.classList.add('is-dragging');
 document.querySelectorAll('.node-svg').forEach(el=>{
  const match=/selectBoardNode\((\d+),(\d+)\)/.exec(el.getAttribute('onclick')||'');
  if(match && isLegalNodeTarget(+match[1],equip(g.players[+match[1]],+match[2]),handSelection(index)))el.classList.add('drag-legal');
 });
 document.getElementById('svg0').classList.toggle('board-ready',d(me().hand[index]).kind==='equipment');document.getElementById('svg1').classList.toggle('audit-board-ready',me().hand[index]==='audit');
 document.getElementById('eventzone').classList.toggle('event-ready',me().hand[index]==='audit');
 document.querySelector('#zones0 .slot-strip')?.classList.toggle('class-ready',d(me().hand[index]).kind==='classification'&&!['hunter','seal'].includes(me().hand[index]));
}
function dragEnd(e){hideDragAvatar();draggingCard=null;document.body.classList.remove('is-dragging');document.querySelectorAll('.drag-legal,.dragging,.over,.board-ready,.audit-board-ready,.event-ready,.class-ready').forEach(x=>x.classList.remove('drag-legal','dragging','over','board-ready','event-ready','class-ready'));if(['place-switch','place'].includes(selection?.mode))document.getElementById('svg0').classList.add('board-ready');if(selection?.mode==='audit-ready')document.getElementById('svg1').classList.add('audit-board-ready')}
function dropIndex(e){const raw=e.dataTransfer.getData('text/plain'),m=/^wired-card:(\d+)$/.exec(raw);const i=m?Number(m[1]):-1;return i===draggingCard&&i>=0&&i<g.players[0].hand.length?i:-1}
function allowDrop(e){if(g&&!g.audit&&g.player===0&&draggingCard!==null){e.preventDefault();e.dataTransfer.dropEffect='move';e.currentTarget.classList.add('over')}}
function allowNodeDrop(e,side,nodeId){if(draggingCard===null)return;const n=equip(g.players[side],nodeId);if(isLegalNodeTarget(side,n,handSelection(draggingCard))){e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move'}}
function allowBoardDrop(e,side=0){if(draggingCard!==null&&(side===0&&d(me().hand[draggingCard]).kind==='equipment'||side===1&&me().hand[draggingCard]==='audit')){e.preventDefault();e.dataTransfer.dropEffect='move'}}
function allowClassDrop(e,side){if(side===0&&draggingCard!==null){const t=me().hand[draggingCard];if(d(t).kind==='classification'&&!['hunter','seal'].includes(t)){e.preventDefault();e.dataTransfer.dropEffect='move'}}}
function allowEventDrop(e){if(draggingCard!==null&&me().hand[draggingCard]==='audit'&&them().equipment.some(n=>n.type==='computer')){e.preventDefault();e.dataTransfer.dropEffect='move'}}
function dropDiscard(e){e.preventDefault();e.stopPropagation();e.currentTarget.classList.remove('over');const i=dropIndex(e);if(i>=0)discardHandIndex(i)}
function dropOnBoard(e,side=0){e.preventDefault();if(e.target.closest('.node-svg'))return;const i=dropIndex(e);if(i<0)return;selection=handSelection(i);if(side===1){if(selection.mode==='audit-ready')commitAudit();else gentleHint('Not a valid drop — no move spent.');return}if(selection.mode==='place-switch')commitSwitch();else if(selection.mode==='place')commitFloating();else gentleHint('Not a valid drop — no move spent.')}
function dropNode(e,side,nodeId){e.preventDefault();e.stopPropagation();const i=dropIndex(e);if(i<0)return;const s=handSelection(i),n=equip(g.players[side],nodeId);if(side===1&&s.mode==='audit-ready'){selection=s;commitAudit();return;}if(!isLegalNodeTarget(side,n,s)){gentleHint('Invalid drop — card and moves unchanged.');return}selection=s;selectBoardNode(side,nodeId)}
function dropClassification(e,side){e.preventDefault();e.stopPropagation();const i=dropIndex(e);if(i<0||side!==0)return;const s=handSelection(i);if(s?.mode==='class-ready'){selection=s;commitClass()}else if(s?.mode==='replace-class'){selection=s;render();gentleHint('Choose which existing employee to replace; nothing spent yet.')}}
function dropEvent(e){e.preventDefault();e.stopPropagation();const i=dropIndex(e);if(i<0||me().hand[i]!=='audit')return;selection=handSelection(i);commitAudit()}
// Capture-level drop routing works even when an SVG image or an issue overlay is beneath the cursor.
for(const side of [0,1]){
 const svg=document.getElementById('svg'+side);
 svg.addEventListener('dragover',e=>{
  if(draggingCard===null)return;
  const node=e.target.closest?.('.node-svg');
  if(!node)return;
  const m=/selectBoardNode\((\d+),(\d+)\)/.exec(node.getAttribute('onclick')||'');
  if(!m)return;
  if(isLegalNodeTarget(side,equip(g.players[side],Number(m[2])),handSelection(draggingCard))){e.preventDefault();e.dataTransfer.dropEffect='move';}
 },true);
 svg.addEventListener('drop',e=>{
  if(draggingCard===null)return;
  const node=e.target.closest?.('.node-svg');if(!node)return;
  const m=/selectBoardNode\((\d+),(\d+)\)/.exec(node.getAttribute('onclick')||'');if(!m)return;
  e.preventDefault();e.stopImmediatePropagation();dropNode(e,side,Number(m[2]));
 },true);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&g&&!g.audit&&!g.ended){cancelSelection();gentleHint('Cancelled — no card or move spent.')}});
function checkWin(p){
  if(p.score<LIMIT)return false;
  g.ended=true;render();
  document.getElementById('handofftitle').textContent=p===g.players[0]?'🏆 You win!':'🤖 AI wins!';
  document.getElementById('handoffbody').textContent=`${p.name} finished with ${p.score} Bitcoin.`;
  document.getElementById('handoff').showModal();return true;
}
// Each candidate represents a legal card play or equipment relocation.
function aiOptions(){
  const ai=g.players[1],human=g.players[0],actions=[];
  const active=mineCount(ai),enemyActive=mineCount(human);
  const hand=ai.hand;
  const add=(data,score)=>actions.push({...data,score:score+Math.random()*0.12});
  for(let i=0;i<hand.length;i++){
    const t=hand[i],kind=d(t).kind;
    if(kind==='equipment'){
      if(!(g.moves>0||(fieldBonusRemaining(ai)>0)))continue;
      if(t==='switch')add({kind:'place',i,t,parent:null},ai.equipment.some(n=>n.type==='switch'&&!n.issues.length)?0.28:4.8);
      else {add({kind:'place',i,t,parent:null},t==='computer'?0.4:0.9);for(const parent of ai.equipment){
        if(!validParent(t,parent,ai))continue;
        if(t==='computer')add({kind:'place',i,t,parent:parent.id},online(ai,parent)?6.5:0.6);
        else add({kind:'place',i,t,parent:parent.id},online(ai,parent)?(ai.equipment.some(n=>n.type==='computer'&&n.parent===parent.id)?1.8:3.3):0.5);
      }}
    }else if(kind==='classification'){
      if(g.moves<1)continue;
      if(['hunter','seal'].includes(t)){if(!human.classes.length)continue;for(const c of human.classes)add({kind:'hunt',i,t,node:c.id},3.8+(c.type==='fieldtech'?1.2:0));continue}if(ai.classes.some(c=>c.type===t))continue;
      const replace=ai.classes.length>=2?ai.classes.find(c=>c.type!=='fieldtech')||ai.classes[0]:null;
      const value=({fieldtech:4.6,security:3.1,facilities:2.8,supervisor:2.6})[t];
      add({kind:'class',i,t,replace:replace?.id},value-(replace?1.2:0));
    }else if(g.moves>0){
      if(t==='audit'){if(human.equipment.some(n=>n.type==='computer'))add({kind:'audit',i,t},4+enemyActive*0.7);continue}
      if(['hacked','outage','newhire'].includes(t)){
        const shield=WiredSharedCore.CLASS_BLOCKS[t];
        if(has(human,shield))continue;
        for(const n of human.equipment){
          const before=enemyActive;n.issues.push(t);const after=mineCount(human);n.issues.pop();
          add({kind:'attack',i,t,node:n.id},0.8+(before-after)*2.4+(n.type==='switch'?0.6:0)+(n.issues.length?0.15:1.5));
        }
      }else{
        for(const n of ai.equipment){
          if(!n.issues.length)continue;
          const matching={secured:'hacked',powered:'outage',trained:'newhire'}[t];
          if(t!=='helpdesk'&&!n.issues.includes(matching))continue;
          const before=active,backup=n.issues.slice();
          if(t==='helpdesk')n.issues=[];else n.issues.splice(n.issues.indexOf(matching),1);
          const after=mineCount(ai);n.issues=backup;
          add({kind:'repair',i,t,node:n.id},1.5+(after-before)*3.3);
        }
      }
    }
  }
  if(g.moves>0||(fieldBonusRemaining(ai)>0)){
    for(const moving of ai.equipment.filter(n=>n.type!=='switch')){
      const base=mineCount(ai),old=moving.parent;
      for(const target of ai.equipment){
        if(target.id===old||!validParent(moving.type,target,ai))continue;
        moving.parent=target.id;const next=mineCount(ai);moving.parent=old;
        if(next>base)add({kind:'move',from:moving.id,to:target.id},2+(next-base)*3.5);
      }
    }
  }
  return actions;
}
function performAI(a){
  const ai=g.players[1],human=g.players[0];
  if(a.kind==='move'){
    const n=equip(ai,a.from);n.parent=a.to;myMove(true);
    msg(`🤖 ${ai.name} reconnected ${d(n.type).label} #${n.id}.`);return;
  }
  const t=ai.hand.splice(a.i,1)[0];
  if(a.kind==='place'){
    const created={id:id(),type:t,parent:a.parent,issues:[]};
    ai.equipment.push(created);
    const connected=WiredStrategy.freeAuto(ai,created);
    myMove(true);
    if(connected.length)msg(`🤖 Auto-connected ${connected.length} floating equipment card(s) for free.`);
    msg(`🤖 ${ai.name} placed ${d(t).label}.`);
  }else if(a.kind==='class'){
    if(a.replace){const index=ai.classes.findIndex(c=>c.id===a.replace);if(index>=0){g.discard.push(ai.classes[index].type);ai.classes.splice(index,1)}}
    ai.classes.push({id:id(),type:t});onHire(t,ai);myMove(false);
    msg(`🤖 ${ai.name} hired ${d(t).label}.`);
  }else if(a.kind==='audit'){
    myMove(false);startAudit(1);
  }else if(a.kind==='hunt'){
    myMove(false);beginHunter(1,a.node,t==='seal');
  }else if(a.kind==='attack'){
    equip(human,a.node).issues.push(t);myMove(false);
    msg(`🤖 ${ai.name} attacked your ${d(equip(human,a.node).type).label} #${a.node} with ${d(t).label}.`);
  }else if(a.kind==='repair'){
    const n=equip(ai,a.node);if(t==='helpdesk'){g.discard.push(...n.issues);n.issues=[];}
    else {const removed=n.issues.splice(n.issues.indexOf(({secured:'hacked',powered:'outage',trained:'newhire'})[t]),1);g.discard.push(...removed);}
    myMove(false);msg(`🤖 ${ai.name} repaired ${d(n.type).label} #${n.id}.`);
  }
  if((d(t).kind==='action'&&!['hacked','newhire','outage'].includes(t))||t==='hunter'||t==='seal')g.discard.push(t);
  // Equipment cards stay on the network; employee cards stay in the employee zone.
}
// AI discard phase: never lock a six-card hand that cannot progress.
// This is separate from the 3-move action budget, matching the human discard phase.
function aiDiscardPhase(actionsTaken){
  const ai=g.players[1], enemy=g.players[0];
  if(!ai.hand.length)return 0;
  const switches=ai.equipment.filter(n=>n.type==='switch').length;
  const cables=ai.equipment.filter(n=>n.type.startsWith('cable')).length;
  const connectedCables=ai.equipment.filter(n=>n.type.startsWith('cable')&&n.parent!==null).length;
  const floatingComputers=ai.equipment.filter(n=>n.type==='computer'&&n.parent===null).length;
  const enemyComputers=enemy.equipment.some(n=>n.type==='computer');
  const enemyClasses=enemy.classes.length>0;
  const issueCounts=ai.equipment.flatMap(n=>n.issues);
  const scores=ai.hand.map((t,i)=>{
    let value=1;
    if(t==='switch') value=switches===0?12:switches===1?3:0.6;
    else if(t==='cable2'||t==='cable3') value=switches===0?5:connectedCables===0?12:4;
    else if(t==='computer') value=cables===0?3:(floatingComputers>2?2:9);
    else if(t==='fieldtech')value=has(ai,'fieldtech')?0.5:6;
    else if(['security','facilities','supervisor'].includes(t))value=has(ai,t)?0.5:3;
    else if(t==='audit')value=enemyComputers?4:0.2;
    else if(t==='hunter'||t==='seal')value=enemyClasses?4:0.2;
    else if(['hacked','outage','newhire'].includes(t)){
      const shield=WiredSharedCore.CLASS_BLOCKS[t];
      value=enemy.equipment.length&&!has(enemy,shield)?4:0.3;
    }else if(t==='helpdesk')value=issueCounts.length?5:0.1;
    else if(['secured','powered','trained'].includes(t)){
      const need={secured:'hacked',powered:'outage',trained:'newhire'}[t];
      value=issueCounts.includes(need)?5:0.1;
    }
    return {t,i,value};
  });
  // In a stalled opening, aggressively cycle the hand until a missing
  // Switch or Cable arrives. Otherwise retain the four most useful cards.
  const stalled=actionsTaken===0;
  const missingCore=switches===0||connectedCables===0;
  const keepLimit=stalled&&missingCore?2:stalled?3:4;
  const ranked=[...scores].sort((a,b)=>b.value-a.value||a.i-b.i);
  const kept=new Set(ranked.filter((x,j)=>j<keepLimit&&x.value>=0.5).map(x=>x.i));
  const removed=[];
  ai.hand=ai.hand.filter((t,i)=>{
    if(kept.has(i))return true;
    removed.push(t);return false;
  });
  if(removed.length){
    g.discard.push(...removed);
    msg(`🤖 ${ai.name} discarded ${removed.length} card${removed.length===1?'':'s'} to refresh its hand.`);
  }
  return removed.length;
}
// Competitive planner: searches full three-move sequences and replans after each
// real action. The planner receives only public board state plus the AI hand.
function runAITurn(){
  if(!g||g.audit||g.hunter||g.ended||g.player!==1)return;
  const ai=g.players[1];
  let actionsTaken=0;
  let repeats=new Set();
  for(let n=0;n<4&&!g.audit&&!g.hunter;n++){
    const snapshot=WiredStrategy.publicSnapshot(g,idSeq+1);
    const result=WiredStrategy.decide(snapshot,14);
    const chosen=result.action;
    if(!chosen)break;
    // Search actions are validated against the live legal action generator.
    const legal=WiredStrategy.options(snapshot);
    if(!legal.some(x=>JSON.stringify(x)===JSON.stringify(chosen)))break;
    const signature=JSON.stringify(chosen);
    if(repeats.has(signature)&&chosen.kind==='move')break;
    repeats.add(signature);
    performAI(chosen);
    actionsTaken++;
  }
  if(g.audit||g.hunter)return;
  aiDiscardPhase(actionsTaken);
  draw(ai,6);const gain=mineCount(ai);ai.score+=gain;
  msg(`🤖 ${ai.name} mined ${gain} Bitcoin; total ${ai.score}.`);
  if(checkWin(ai))return;
  g.player=0;g.turn++;g.moves=3;g.players[0].fieldUsed=0;
  selection=null;view='self';render();
}
function closeHandoff(){document.getElementById('handoff').close()}
function showRules(){document.getElementById('rules').showModal()}
document.getElementById('connectmodal').addEventListener('cancel',event=>{event.preventDefault();finishAutoConnect(true)});document.getElementById('auditmodal').addEventListener('cancel',event=>event.preventDefault());document.getElementById('huntermodal').addEventListener('cancel',event=>event.preventDefault());
newGame();
