/* WIRED Free-for-All v0.60. Independent competitors, shared 143-card deck.
 * All moves and counter events validated in one deterministic engine. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WiredFFA=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const Core=typeof WiredSharedCore!=='undefined'?WiredSharedCore:(typeof require==='function'?require('./wired-shared-core.js'):null);
const Actions=typeof WiredSharedActions!=='undefined'?WiredSharedActions:(typeof require==='function'?require('./wired-shared-actions.js'):null);
const AIRosters=typeof WiredAIRosters!=='undefined'?WiredAIRosters:(typeof require==='function'?require('./wired-ai-rosters.js'):null);
if(!Core||!Actions)throw Error('WIRED shared game modules were not loaded');
const Balance=globalThis.WiredAIBalance||(typeof require==='function'?require('./wired-ai-balance.js'):null);
const Tactics=typeof WiredTactics!=='undefined'?WiredTactics:(typeof require==='function'?require('./wired-ai-tactics.js'):null);
const Discard=globalThis.WiredAIDiscard||(typeof require==='function'?require('./wired-ai-discard.js'):null);
const Dynamic=globalThis.WiredDynamic||(typeof require==='function'?require('./wired-dynamic-events.js'):null);
const COUNTS=Core.DECK_COUNTS;
const CLASSES=['fieldtech','facilities','security','supervisor'];
const EQUIPMENT=['switch','cable2','cable3','computer'];
const ATTACKS=['hacked','outage','newhire'];
const REPAIRS=Core.REPAIR_ISSUES;
const SHIELDS=Core.CLASS_BLOCKS;
const CLASS_REPAIRS=Core.CLASS_CURES;
const cap=Core.capacity;
// v0.60: determine whether the new equipment has any eligible existing cards
// to connect. This is the same rule used by the guided picker, so no empty
// "0 of 0" modal is presented when deployment has no meaningful choices.
function guidedConnectionCandidates(game,p,type){
 if(type==='switch')return p.equipment.filter(n=>cap(n.type)>0&&n.parent===null);
 if(type==='computer')return p.equipment.filter(n=>cap(n.type)>0&&game.parentOK(p,{type},n));
 if(cap(type)>0)return p.equipment.filter(n=>n.type==='switch'||(n.type==='computer'&&n.parent===null));
 return [];
}
// v0.65: distinguish an actual unanswered connection choice from one already
// specified by dropping a card onto an eligible parent. Never open an empty
// guided connection panel. No equipment is auto-connected by this path.
function guidedConnectionDecision(game,p,type,preferredParentId=null){
 const candidates=guidedConnectionCandidates(game,p,type);
 if(!candidates.length)return {showPicker:false,parent:null,reason:'no-eligible-equipment'};
 const preferred=candidates.find(n=>n.id===preferredParentId);
 if(preferred){
  if(type==='computer')return {showPicker:false,parent:preferred.id,reason:'parent-already-selected'};
  if(cap(type)>0 && preferred.type==='switch' &&
     !candidates.some(n=>n.type==='computer'))
    return {showPicker:false,parent:preferred.id,reason:'no-floating-computers'};
 }
 return {showPicker:true,parent:null,reason:'selection-available'};
}
// v0.66: Solo-style sequence. Each step is optional and only appears if
// there are eligible cards. A chosen drop target is already resolved.
function guidedConnectionSteps(game,p,type,preferredParentId=null){
 const nodes=p.equipment;
 const floatingCables=nodes.filter(n=>cap(n.type)>0&&n.parent===null);
 const floatingPCs=nodes.filter(n=>n.type==='computer'&&n.parent===null);
 const switches=nodes.filter(n=>n.type==='switch');
 const openCables=nodes.filter(n=>cap(n.type)>0&&game.parentOK(p,{type:'computer'},n));
 if(type==='switch')return floatingCables.length?[{kind:'children-cables',ids:floatingCables.map(n=>n.id),max:floatingCables.length}]:[];
 if(type==='computer')return preferredParentId!==null&&openCables.some(n=>n.id===preferredParentId)?[]:
   openCables.length?[{kind:'parent-cable',ids:openCables.map(n=>n.id),max:1}]:[];
 if(cap(type)){
  // Combined choice: one optional Switch plus up to cable capacity floating PCs.
  const parentSet=preferredParentId!==null&&switches.some(n=>n.id===preferredParentId);
  const ids=[...(parentSet?[]:switches.map(n=>n.id)),...floatingPCs.map(n=>n.id)];
  return ids.length?[{
    kind:'combined-cable',
    ids,
    switchIds:parentSet?[]:switches.map(n=>n.id),
    computerIds:floatingPCs.map(n=>n.id),
    max:Math.min(cap(type),floatingPCs.length),
    preferredParentId:parentSet?preferredParentId:null
  }]:[];
 }
 return [];
}
// Solo's follow-up auto-attachment is free, but explicitly selected. This
// engine method checks all IDs before mutating anything and spends NO move.
function attachSelectedFloatingComputers(game,p,cableId,ids){
 const cable=game.find(p,cableId);
 if(!cable||!cap(cable.type)||!Array.isArray(ids)||new Set(ids).size!==ids.length)return {ok:false,error:'Invalid guided connection'};
 const attached=p.equipment.filter(n=>n.type==='computer'&&n.parent===cableId).length;
 if(ids.length>cap(cable.type)-attached||ids.some(id=>{
  const n=game.find(p,id);return !n||n.type!=='computer'||n.parent!==null;
 }))return {ok:false,error:'Invalid floating Computers or Cable capacity'};
 for(const id of ids)game.find(p,id).parent=cableId;
 return {ok:true,connected:ids.length};
}
const randomShuffle=Core.shuffle;
const player=(name,human)=>({name,human,score:0,hand:[],equipment:[],classes:[],fieldUsed:0,moves:3,stats:{moves:0,equipment:0,bonus:0}});
class Game{
 constructor(aiCount=2,opts={}){
  if(!Number.isInteger(aiCount)||aiCount<1||aiCount>5)throw Error('Choose 1–5 AI opponents');
  this.rng=opts.rng||Math.random;
  this.aiLevel=Number.isInteger(opts.difficulty)&&opts.difficulty>=1&&opts.difficulty<=5?opts.difficulty:3;
  this.difficulty=[0,2,3,4,5,5][this.aiLevel];
  const defaultNames=AIRosters.names(opts.style||'classic',aiCount);
  const aiNames=Array.isArray(opts.aiNames)&&opts.aiNames.length===aiCount&&opts.aiNames.every(n=>typeof n==='string'&&n.trim())&&new Set(opts.aiNames).size===aiCount?opts.aiNames:defaultNames;
  this.players=[player(opts.name||'Company Alpha',true),...aiNames.map(name=>player(name,false))];
  if(Array.isArray(opts.playerDifficulties)&&opts.playerDifficulties.length===this.players.length)this.players.forEach((p,i)=>{if(Number.isInteger(opts.playerDifficulties[i])&&opts.playerDifficulties[i]>=1&&opts.playerDifficulties[i]<=5)p.aiLevel=opts.playerDifficulties[i]});
  this.firstPlayer=Number.isInteger(opts.firstPlayer)&&opts.firstPlayer>=0&&opts.firstPlayer<this.players.length?opts.firstPlayer:0;
  this.deck=Core.makeDeck(this.rng);this.discard=[];this.current=this.firstPlayer;this.turn=1;this.round=1;this.nextID=1;this.ended=false;this.winner=null;this.event=null;this.messages=[];this.activity=[];this.activitySerial=0;this.lastEventResult=null;
  Dynamic.init(this,opts.dynamic);this.pendingDraw=null;this.pendingTrade=null;this.finalRound=null;this._aiTradeCheckedTurn=-1;this.players.forEach(p=>this.draw(p));this.log(`Free-for-all started: ${this.players.length} independent competitors. ${this.players.length>=4?'At 25 BTC, every rival gets one last turn.':'First to 25 BTC wins.'}`);
 }
 recordActivity(text,kind=null){
  // Negotiation details and private hand availability never enter the public feed.
  if(/ offered .* assistance in return for /i.test(text))text=text.replace(/ offered .* assistance in return for .*/i,' offered negotiated Audit assistance.');
  if(/requested cards unavailable/i.test(text))text=text.replace(/: requested cards unavailable\.?/i,'.');
  this.activity.push({id:++this.activitySerial,turn:this.turn,text,kind:kind||(/discarded/i.test(text)?'discard':/mined |BTC;/i.test(text)?'mining':/repaired|Resolved .* issue/i.test(text)?'repair':/ used (Hacked|Power Outage|New Hire)|AUDITED|countered|blocked/i.test(text)?'attack':/trade|offer|assistance/i.test(text)?'trade':/placed|connected|hired/i.test(text)?'build':'event')});
  if(this.activity.length>240)this.activity.shift();
 }
 log(t){this.messages.unshift(t);this.messages=this.messages.slice(0,36);this.recordActivity(t)}
 aiDiscard(i,actions=0){const p=this.players[i],result=Discard.apply(this,i,this.aiLevelFor(i),actions);const counts={};for(const t of result.discard)counts[t]=(counts[t]||0)+1;for(const [t,n] of Object.entries(counts))this.log(`${p.name} discarded ${n} × ${this.label(t)}.`);return result.discard.length;}
 draw(p,reserve=false){const cards=[];while(p.hand.length+cards.length<6){if(!this.deck.length){if(!this.discard.length)break;this.deck=randomShuffle(this.discard.splice(0),this.rng)}cards.push(this.deck.pop())}if(!reserve){p.hand.push(...cards);if(cards.length&&this.messages.length)this.recordActivity(`${p.name} drew ${cards.length} card${cards.length===1?'':'s'}.`,'draw')}return cards}
 finishPendingDraw(){const pending=this.pendingDraw;if(!pending)return {ok:false,error:'No cards awaiting confirmation'};
  this.players[pending.player].hand.push(...pending.cards);if(pending.cards.length)this.recordActivity(`${this.players[pending.player].name} drew ${pending.cards.length} card${pending.cards.length===1?'':'s'}.`,'draw');this.pendingDraw=null;
  return pending.reason==='turn'?this.endTurn(pending.player):{ok:true,refilled:true};
 }
 find(p,id){return p.equipment.find(x=>x.id===id)}
 has(p,t){return Core.ownsClassification(p,t)}
 activateClassification(p,type){
  const removed=Core.cureClassification(p,type);
  this.discard.push(...removed);
  return removed.length;
 }
 online(p,node,seen=new Set()){return Core.online(p,node,seen)}
 get target(){return Dynamic.threshold(this)}
 mining(p){return Core.mining(p)}
 projected(p){return Dynamic.projected(this,this.players.indexOf(p),this.mining(p))}
 checkDynamic(){Dynamic.check(this);Dynamic.auto(this,i=>!this.players[i].human);return !!this.dynamic.pending}
 respondDynamic(i,a){Dynamic.respond(this,i,a);Dynamic.auto(this,j=>!this.players[j].human);return {ok:true}}
 field(p){return Core.fieldBonus(p)}
 cost(p,isEquipment){if(isEquipment&&this.field(p)>0){p.fieldUsed++;p.stats.moves++;p.stats.bonus++;return true}if(p.moves>0){p.moves--;p.stats.moves++;return true}return false}
 can(p,isEquipment){return p.moves>0||(isEquipment&&this.field(p)>0)}
 parentOK(p,child,parent,exclude){return Core.parentOK(p,child,parent,exclude)}
 validActor(i){return !this.ended&&!this.dynamic?.pending&&!this.event&&!this.pendingDraw&&!this.pendingTrade&&!this.pendingBroadcastTrade&&i===this.current}
 handCard(i,handIndex,expect){const p=this.players[i];return Number.isInteger(handIndex)&&handIndex>=0&&handIndex<p.hand.length&&(!expect||p.hand[handIndex]===expect)?p.hand[handIndex]:null}
 consume(p,index){const [card]=p.hand.splice(index,1);return card}
 autoConnect(p,node){let count=0;if(node.type==='switch'){
    for(const c of p.equipment.filter(x=>cap(x.type)>0&&x.parent===null)){c.parent=node.id;count++}
  } else if(cap(node.type)){
    if(node.parent===null){const par=p.equipment.find(x=>x.type==='switch'&&!x.issues.length);if(par){node.parent=par.id;count++}}
    for(const pc of p.equipment.filter(x=>x.type==='computer'&&x.parent===null).slice(0,cap(node.type))){pc.parent=node.id;count++}
  } else if(node.type==='computer'&&node.parent===null){const par=p.equipment.find(x=>cap(x.type)>0&&this.parentOK(p,node,x));if(par){node.parent=par.id;count++}}
  return count;
 }
 play(i,handIndex,args={}){
  if(!this.validActor(i))return {ok:false,error:'Not your turn or event underway'};
  const p=this.players[i],t=this.handCard(i,handIndex);if(!t)return {ok:false,error:'Card no longer in hand'};
  const isEq=EQUIPMENT.includes(t);if(!this.can(p,isEq))return {ok:false,error:'No eligible moves left'};
  if(isEq){let parent=null;
    if(args.parent!==undefined&&args.parent!==null){parent=this.find(p,args.parent);if(!this.parentOK(p,{type:t},parent))return {ok:false,error:'Invalid connection or cable full'}}
    // v0.59: human-guided equipment deployment can select specific existing
    // floating children. AI automatic placement remains unchanged.
    // Validate atomically, before the hand card or move is consumed.
    const children=args.children;
    if(children!==undefined){
      const requestedType=t==='switch'?'cable':cap(t)>0?'computer':null;
      if(!requestedType||!Array.isArray(children)||new Set(children).size!==children.length||
        (cap(t)>0&&children.length>cap(t))||
        children.some(id=>!Number.isInteger(id)||!p.equipment.some(x=>
          x.id===id&&x.parent===null&&
          (requestedType==='cable'?cap(x.type)>0:x.type==='computer'))))
        return {ok:false,error:'Choose eligible floating equipment for this card'};
    }
    const node={id:this.nextID++,type:t,parent:parent?parent.id:null,issues:[]};this.consume(p,handIndex);p.equipment.push(node);this.cost(p,true);p.stats.equipment++;
    let auto=0;
    if(children!==undefined){for(const id of children){const pc=this.find(p,id);pc.parent=node.id;auto++}}
    else if(args.autoconnect!==false)auto=this.autoConnect(p,node);
    this.log(`${p.name} placed ${this.label(t)}${auto?' and connected '+auto+' floating card(s)':''}.`);
    globalThis.WiredChibiChat?.commentOnAction(this,i,'build');return {ok:true,node};
  }
  if(CLASSES.includes(t)){
    let replaced=null;if(p.classes.length>=2){replaced=p.classes.find(x=>x.id===args.replace);if(!replaced)return {ok:false,error:'Choose a Classification to replace'};}
    this.consume(p,handIndex);if(replaced){p.classes=p.classes.filter(x=>x.id!==replaced.id);this.discard.push(replaced.type)}
    p.classes.push({id:this.nextID++,type:t});this.cost(p,false);const cured=this.activateClassification(p,t);this.log(`${p.name} hired ${this.label(t)}.${cured?' Resolved '+cured+' '+CLASS_REPAIRS[t].toUpperCase()+' issue(s).':''}`);globalThis.WiredChibiChat?.commentOnAction(this,i,'hire');return {ok:true,cured};
  }
  if(ATTACKS.includes(t)){
    const j=args.target,foe=this.players[j],node=foe&&this.find(foe,args.node);
    if(!Number.isInteger(j)||j===i||!node)return {ok:false,error:'Choose an eligible rival equipment card'};
    const hit=Actions.attack(foe,node,t);if(!hit.ok){if(hit.blockedBy)globalThis.WiredChibiChat?.reactToAction(this,i,j,t,true);return {ok:false,error:'Choose an eligible rival equipment card',blockedBy:hit.blockedBy};}globalThis.WiredChibiChat?.reactToAction(this,i,j,t);
    this.consume(p,handIndex);this.cost(p,false);this.log(`${p.name} used ${this.label(t)} on ${foe.name}'s ${this.label(node.type)}.`);return {ok:true};
  }
  if(t==='helpdesk'||REPAIRS[t]){
    const node=this.find(p,args.node);if(!node)return {ok:false,error:'Choose your damaged equipment'};
    const restored=Actions.repair(p,node,t);if(!restored.ok)return {ok:false,error:'That card cannot repair the selected equipment'};
    this.discard.push(...restored.removed);this.consume(p,handIndex);this.discard.push(t);this.cost(p,false);this.log(`${p.name} repaired ${this.label(node.type)}.`);globalThis.WiredChibiChat?.commentOnAction(this,i,'repair');return {ok:true};
  }
  if(t==='audit'){
    const j=args.target,foe=this.players[j];if(!Number.isInteger(j)||j===i||!foe||!foe.equipment.some(x=>x.type==='computer'))return {ok:false,error:'Choose a rival with Computers'};
    this.consume(p,handIndex);this.discard.push(t);this.cost(p,false);
    // v0.91.9: an AUDIT response phase is open to other FFA competitors.
    // The targeted player answers first for HACKED; the initiator answers
    // first for SECURED; other competitors may volunteer their own card.
    this.event={kind:'audit',attacker:i,defender:j,chain:[],responder:j,
      passed:[],source:'audit',outside:[],stage:'counter'};
    this.log(`${p.name} AUDITED ${foe.name}.`);globalThis.WiredChibiChat?.reactToAction(this,i,j,t);
    this.nextAuditResponder(this.event);this.autoRespond();return {ok:true,event:true};
  }
  if(t==='hunter'||t==='seal'){
    const j=args.target,foe=this.players[j],targetClass=foe&&foe.classes.find(x=>x.id===args.node);
    if(!Number.isInteger(j)||j===i||!targetClass)return {ok:false,error:'Choose a rival Classification'};
    if(Dynamic.protectedPair(this,foe,targetClass))return {ok:false,error:'Matching Classification pair is protected from theft'};
    this.consume(p,handIndex);this.discard.push(t);this.cost(p,false);
    this.event={kind:'hunter',attacker:i,defender:j,target:targetClass.id,chain:[],responder:j,source:t,outside:[],stage:'counter'};
    this.log(`${p.name} used ${this.label(t)} on ${foe.name}'s ${this.label(targetClass.type)}.`);
    globalThis.WiredChibiChat?.reactToAction(this,i,j,t);if(t==='seal')this.resolveEvent(true);else this.autoRespond();return {ok:true,event:true};
  }
  return {ok:false,error:'Unsupported card'};
 }
 label(t){return ({switch:'SWITCH',cable2:'CABLING ×2',cable3:'CABLING ×3',computer:'COMPUTER',outage:'POWER OUTAGE',newhire:'NEW HIRE',hunter:'HEAD HUNTER',seal:'SEAL THE DEAL',fieldtech:'FIELD TECH',audit:'AUDIT'}[t]||t.toUpperCase())}
 relocate(i,nodeId,parentId){if(!this.validActor(i))return {ok:false,error:'Not your turn'};const p=this.players[i],node=this.find(p,nodeId);if(!node||node.type==='switch')return {ok:false,error:'Choose a Cable or Computer'};
   if(!this.can(p,true))return {ok:false,error:'No equipment moves left'};
   if(parentId!==null&&parentId!==undefined){const par=this.find(p,parentId);if(!this.parentOK(p,node,par,node.id))return {ok:false,error:'Invalid parent or capacity'};if(par.id===node.id)return {ok:false,error:'Cannot connect a card to itself'};}
   if(node.parent===parentId)return {ok:false,error:'Already connected here'};
   node.parent=parentId??null;this.cost(p,true);this.log(`${p.name} ${parentId==null?'disconnected':'reconnected'} ${this.label(node.type)}.`);globalThis.WiredChibiChat?.commentOnAction(this,i,'relocate');return {ok:true};
 }
 discardCard(i,handIndex){if(!this.validActor(i)||!this.handCard(i,handIndex))return {ok:false,error:'Cannot discard'};const p=this.players[i],t=this.consume(p,handIndex);this.discard.push(t);this.log(`${p.name} discarded ${this.label(t)}.`);globalThis.WiredChibiChat?.commentOnAction(this,i,'discard');return {ok:true};}
 // AUDIT uses an ordered, voluntary multiplayer response phase. A pass
 // declines one opportunity; it NEVER skips the other eligible players.
 // Only players holding the exact next counter card are offered a response.
 auditResponders(e){
   const primary=e.chain.length%2===0?e.defender:e.attacker;
   const others=this.players.map((_,i)=>i).filter(i=>i!==e.attacker&&i!==e.defender);
   return [primary,...others];
 }
 nextAuditResponder(e){
   if(!e||e.kind!=='audit'||e.stage!=='counter')return false;
   const need=Actions.eventCounterType('audit',e.chain.length);
   const declined=e.passed||[];
   // Either human primary can ask the other companies for the missing counter.
   // Do not reveal whether any helper actually holds the card. One prompt per Audit.
   const primary=need==='hacked'?e.defender:e.attacker;
   if(primary===0&&this.players[0].human&&this.players.length>2&&!declined.includes(0)&&!this.players[0].hand.includes(need)&&!e.helpPromptUsed){
     e.helpPromptUsed=true;e.awaitingHelp=true;e.responder=0;return true;
   }
   const next=this.auditResponders(e).find(i=>!declined.includes(i)&&this.players[i].hand.includes(need));
   if(next===undefined){
     // Only resolve once everyone eligible to respond has declined, or
     // there are no cards of the needed kind in eligible hands.
     this.resolveEvent(Actions.eventSucceeded('audit',e.chain.length));
     return false;
   }
   e.responder=next;
   return true;
 }
 aiLevelFor(i){return this.players[i]?.aiLevel||this.aiLevel;}
 difficultyFor(i){return [0,2,3,4,5,5][this.aiLevelFor(i)];}
 auditAIWants(i,e,need){
   const difficulty=this.difficultyFor(i),level=this.aiLevelFor(i);
   // Only the AI's own hand and public score are consulted. Rival AI players
   // decide independently: assisting is possible, never compulsory.
   if(difficulty>=4 && i!==e.defender && i!==e.attacker){
     const hurt=this.players[need==='hacked'?e.attacker:e.defender],benefit=this.players[need==='hacked'?e.defender:e.attacker];
     const threat=p=>p.score+this.projected(p);
     if(threat(benefit)>=this.target || threat(benefit)>=threat(hurt))return false;
     return threat(hurt)>=this.target || (threat(hurt)-threat(benefit)>= (difficulty===5?5:3) && this.rng()<.65*Math.min(1.2,(globalThis.WiredReputation?.factor(this,need==='hacked'?e.defender:e.attacker,i)||1)));
   }
   const urgent=this.players.some(p=>p.score+this.projected(p)>=this.target);
   if(level===5&&(i===e.defender||i===e.attacker)&&!urgent){
     const q=this.players[e.defender],p=this.players[i];
     const loss=Math.min(this.mining(q),Core.auditReturnCount(q.equipment.filter(n=>n.type==='computer').length));
     // Protect the final matching repair when an Audit offers little immediate value.
     if(loss===0&&p.equipment.some(n=>n.issues.includes('hacked'))&&need==='secured'&&p.hand.filter(t=>t===need).length===1)return false;
   }
   if(i===e.defender||i===e.attacker)
     return urgent||e.chain.length===0||this.rng()<([0,.22,.34,.46,.72,.90][difficulty]);
   const rival=need==='hacked'?this.players[e.attacker]:this.players[e.defender];
   const leaders=Math.max(...this.players.map(p=>p.score));
   const isThreat=rival.score>this.players[i].score;
   const isLeader=leaders>0&&rival.score===leaders;
   const imminent=rival.score+this.projected(rival)>=this.target;
   const chance=(difficulty===1?.48:difficulty===2?.33:.20)+(isThreat?0.18:0)+(isLeader?0.20:0)+(imminent?0.30:0);
   return this.rng()<Math.min(1,chance*(globalThis.WiredReputation?.factor(this,need==='hacked'?e.defender:e.attacker,i)||1));
 }
 respond(i,action){const e=this.event;if(!e||e.stage!=='counter'||e.awaitingHelp||e.responder!==i)return {ok:false,error:'Not awaiting this response'};
   if(action!=='pass'&&action!=='play'&&!(action==='seal'&&e.kind==='hunter'))return {ok:false,error:'Invalid counter action'};
   if(e.kind==='audit'){
     if(action==='pass'){
       const needed=Actions.eventCounterType('audit',e.chain.length);
       if(i!==e.attacker&&i!==e.defender&&this.players[i].hand.includes(needed)){const beneficiary=needed==='hacked'?e.defender:e.attacker; e.reputationDeclines=e.reputationDeclines||[];if(!e.reputationDeclines.includes(i+':'+beneficiary)){e.reputationDeclines.push(i+':'+beneficiary);globalThis.WiredReputation?.refusal(this,i,beneficiary);}}
       if(!e.passed)e.passed=[];
       if(!e.passed.includes(i))e.passed.push(i);
       this.nextAuditResponder(e);
       this.autoRespond();return {ok:true,passed:true};
     }
     const need=Actions.eventCounterType('audit',e.chain.length),p=this.players[i],index=p.hand.indexOf(need);
     if(index<0)return {ok:false,error:`No ${this.label(need)} card in hand`};
     this.consume(p,index);this.discard.push(need);
     e.chain.push({side:i,type:need,thirdParty:i!==e.attacker&&i!==e.defender});
     if(i!==this.current&&!e.outside.includes(i))e.outside.push(i);
     e.passed=[]; // a new response phase opens after each valid counter
     this.log(`${p.name}${i!==e.attacker&&i!==e.defender?' joined the AUDIT and':''} countered with ${this.label(need)} (free response).`);
     this.nextAuditResponder(e);
     this.autoRespond();return {ok:true};
   }
   // A defensive Seal the Deal can be countered by another Head Hunter.
   if(action==='pass'){const succeeds=Actions.eventSucceeded(e.kind,e.chain.length,e.source==='seal');this.resolveEvent(succeeds);return {ok:true};}
   const need=action==='seal'?'seal':Actions.eventCounterType('hunter',e.chain.length);
   const p=this.players[i],index=p.hand.indexOf(need);
   if(index<0)return {ok:false,error:`No ${this.label(need)} card in hand`};
   this.consume(p,index);this.discard.push(need);e.chain.push({side:i,type:need});
   if(i!==this.current&&!e.outside.includes(i))e.outside.push(i);
   this.log(`${p.name} countered with ${this.label(need)} (free response).`);
   if(need==='seal'&&i===e.attacker){this.resolveEvent(true);return {ok:true,unblockable:true};}
   e.responder=i===e.attacker?e.defender:e.attacker;this.autoRespond();return {ok:true};
 }
 autoRespond(){
  // Avoid nested AI loops when respond() triggers the next responder.
  if(this._autoResponding)return;
  this._autoResponding=true;
  try{
   for(let n=0;n<256&&this.event&&this.event.stage==='counter';n++){
    const e=this.event,p=this.players[e.responder];
    if(e.kind==='audit'){
      if(e.awaitingHelp)return;
      const need=Actions.eventCounterType('audit',e.chain.length);
      // If a hand changed mid-response, look for the next legal participant.
      if(!p||!p.hand.includes(need)){
        if(p){if(!e.passed)e.passed=[];if(!e.passed.includes(e.responder))e.passed.push(e.responder)}
        this.nextAuditResponder(e);continue;
      }
      if(p.human)return; // Human decides whether to volunteer their card.
      this.respond(e.responder,this.auditAIWants(e.responder,e,need)?'play':'pass');
      continue;
    }
    // Original two-party Head Hunter behavior, including the UI skip when
    // the human initiator has no available counter.
    if(p.human){
      if(e.attacker===e.responder&&e.chain.length%2===1&&!p.hand.includes('hunter')&&!p.hand.includes('seal'))this.respond(e.responder,'pass');
      return;
    }
    const hasHunter=p.hand.includes('hunter'),hasSeal=p.hand.includes('seal');
    const urgent=this.players.some(q=>q.score+this.projected(q)>=this.target);
    const wants=(hasHunter||hasSeal)&&(urgent||e.chain.length===0||this.rng()<([0,.25,.35,.46,.70,.85][this.difficultyFor(e.responder)]));
    if(!wants){this.respond(e.responder,'pass');break}
    this.respond(e.responder,hasSeal&&(!hasHunter||urgent||e.chain.length>0)?'seal':'play');
   }
  }finally{this._autoResponding=false}
 }
 resolveEvent(success){const e=this.event;if(!e)return;
   if(e.kind==='audit'&&!e.reputationSettled){e.reputationSettled=true;const seen=new Set();for(const c of e.chain){if(!c.thirdParty)continue;const beneficiary=c.type==='hacked'?e.defender:e.attacker,key=c.side+':'+beneficiary;if(seen.has(key))continue;seen.add(key);const helped=c.type==='hacked'?!success:success;const rival=this.players[c.type==='hacked'?e.attacker:e.defender];globalThis.WiredReputation?.assist(this,c.side,beneficiary,e.reputationPaidHelper===c.side,helped,rival.score+this.projected(rival)>=this.target);}}
const attacker=this.players[e.attacker],defender=this.players[e.defender];
   if(success&&e.kind==='audit'){
    const computers=defender.equipment.filter(x=>x.type==='computer');const count=Core.auditReturnCount(computers.length);
    if(count){
      // v0.88: the event has PASSED counterplay before a computer can be returned.
      // The AI uses the same resolved-selection stage as the human attacker.
      e.stage='select-computers';e.required=count;
      if(attacker.human)return;
      this.finishAudit(computers.sort((a,b)=>Number(this.online(defender,b))-Number(this.online(defender,a))).slice(0,count).map(x=>x.id));return}
   }
   if(success&&e.kind==='audit')Dynamic.audit(this);
   if(success&&e.kind==='hunter'){
    const stolen=defender.classes.find(c=>c.id===e.target);
    if(stolen){if(attacker.human){e.stage='choose-hunt';e.responder=e.attacker;return}
      e.stage='apply-hunt';const choice=Actions.huntDecision(attacker,stolen);
      this.finishHunt(choice.replaceId,choice.decision);return}
   }
   if(!success&&attacker.human&&(e.kind==='audit'||e.kind==='hunter')){
    this.lastEventResult=e.kind==='audit'
      ?{kind:'audit-blocked',text:'YOUR AUDIT HAS BEEN BLOCKED'}
      :{kind:'hunter-blocked',text:'Your Head Hunter was blocked'};
    this.log(this.lastEventResult.text);
   }else this.log(`${attacker.name}'s ${this.label(e.kind)} ${success?'resolved without a valid target':'was blocked'}.`);
   this.endEvent();
 }
 finishAudit(ids){const e=this.event;if(!e||e.kind!=='audit'||e.stage!=='select-computers')return {ok:false,error:'Audit counterplay must resolve first'};
  const defender=this.players[e.defender],eligible=defender.equipment.filter(n=>n.type==='computer'),required=Core.auditReturnCount(eligible.length);
  if(!Array.isArray(ids)||ids.length!==required||new Set(ids).size!==ids.length||ids.some(id=>!eligible.some(n=>n.id===id)))return {ok:false,error:`Choose exactly ${required} Computers`};
  for(const id of ids){const node=this.find(defender,id);defender.equipment.splice(defender.equipment.indexOf(node),1);defender.hand.push('computer');this.discard.push(...node.issues)}
  Dynamic.audit(this);this.log(`${this.players[e.attacker].name}'s AUDIT returned ${required} Computers to ${defender.name}'s hand.`);this.endEvent();return {ok:true};
 }
 finishHunt(replaceId,decision='recruit'){const e=this.event;if(!e||e.kind!=='hunter'||!['choose-hunt','apply-hunt'].includes(e.stage)||!['recruit','discard'].includes(decision))return {ok:false,error:'Head Hunter counterplay must resolve first'};
  const attacker=this.players[e.attacker],defender=this.players[e.defender],victim=defender.classes.find(x=>x.id===e.target);
  if(!victim){this.endEvent();return {ok:false,error:'Classification no longer exists'}}
  if(decision==='discard'){defender.classes.splice(defender.classes.indexOf(victim),1);this.discard.push(victim.type);this.log(`${attacker.name} discarded ${defender.name}'s ${this.label(victim.type)} after Head Hunter.`);globalThis.WiredChibiChat?.huntOutcome?.(this,e.attacker,e.defender,decision);this.endEvent();return {ok:true,decision}}
  if(attacker.classes.length>=2){const repl=attacker.classes.find(c=>c.id===replaceId);if(!repl)return {ok:false,error:'Choose a Classification to replace'};attacker.classes.splice(attacker.classes.indexOf(repl),1);this.discard.push(repl.type)}
  defender.classes.splice(defender.classes.indexOf(victim),1);attacker.classes.push(victim);const cured=this.activateClassification(attacker,victim.type);this.log(`${attacker.name} stole ${this.label(victim.type)} from ${defender.name}.${cured?' Resolved '+cured+' existing issue(s).':''}`);globalThis.WiredChibiChat?.huntOutcome?.(this,e.attacker,e.defender,decision);this.endEvent();return {ok:true,cured,decision};
 }
 endEvent(){if(this.event){
  // Audit: refill all counter-card participants except the player who initiated AUDIT,
  // regardless of whose normal turn it is. Passing or trading alone does not qualify.
  const e=this.event;const recipients=e.kind==='audit'?
    [...new Set(e.chain.map(x=>x.side))].filter(i=>i!==e.attacker):e.outside;
  for(const i of recipients){
   if(this.players[i].human){const cards=this.draw(this.players[i],true);
    if(cards.length)this.pendingDraw={player:i,cards,reason:'counter'};
   }else this.draw(this.players[i]);
  }}this.event=null;}
 endTurn(i,previewHumanDraw=false){if(this.dynamic.pending)return {ok:false,error:"Emergency event in progress"};if(this.checkDynamic())return {ok:true,waiting:true};if(!this.validActor(i))return {ok:false,error:'Cannot end turn during an event'};
  const p=this.players[i];if(previewHumanDraw&&p.human){const cards=this.draw(p,true);
   if(cards.length){this.pendingDraw={player:i,cards,reason:'turn'};return {ok:true,drawPending:true,cards:[...cards]};}
  }this.draw(p);const gain=Dynamic.score(this,i,this.mining(p));p.score+=gain;this.log(`${p.name} mined ${gain} BTC; total ${p.score}.`);
  if(p.score>=this.target&&!this.finalRound){
   if(this.players.length<=3){this.ended=true;this.winner=i;this.log(`🏆 ${p.name} WON the free-for-all.`);return {ok:true,win:true}}
   this.finalRound={trigger:i,remaining:this.players.map((_,j)=>j).filter(j=>j!==i),startedTurn:this.turn};
   this.log(`🏁 FINAL ROUND! ${p.name} reached ${p.score} BTC. Every other player gets exactly one last turn.`);
  }else if(this.finalRound&&i!==this.finalRound.trigger){
   this.finalRound.remaining=this.finalRound.remaining.filter(j=>j!==i);
  }
  if(this.finalRound&&!this.finalRound.remaining.length){
   this.winner=this.determineWinner();this.ended=true;this.log(`🏆 ${this.players[this.winner].name} WINS after the final round.`);return {ok:true,win:true,finalRoundComplete:true};
  }
  this.current=(this.current+1)%this.players.length;if(this.current===this.firstPlayer)this.round++;
  if(this.finalRound&&this.current===this.finalRound.trigger)this.current=(this.current+1)%this.players.length;
  this.turn++;const next=this.players[this.current];next.moves=3;next.fieldUsed=0;
  return {ok:true,gain,finalRoundStarted:this.finalRound?.startedTurn===this.turn-1};
 }
 // Choose legal actions based on independent opponents' public equipment and scores.
 aiOptions(i,projecting=false){const p=this.players[i],opts=[];if(!this.validActor(i)||p.human)return opts;
  const ownIncome=this.mining(p);
  for(let h=0;h<p.hand.length;h++){const t=p.hand[h];if(!this.can(p,EQUIPMENT.includes(t)))continue;
   if(EQUIPMENT.includes(t)){
    opts.push({h,args:{},score:t==='switch'?(!p.equipment.some(x=>x.type==='switch')?13:2):t==='computer'?4:6});
    if(t==='computer'||cap(t))for(const par of p.equipment){if(this.parentOK(p,{type:t},par))opts.push({h,args:{parent:par.id},score:this.online(p,par)?(t==='computer'?15:11):6});}
   }else if(CLASSES.includes(t)&&p.moves>0){if(p.classes.length<2)opts.push({h,args:{},score:t==='fieldtech'?12:5});else for(const c of p.classes)if(c.type!==t)opts.push({h,args:{replace:c.id},score:t==='fieldtech'?8:3});}
   else if(ATTACKS.includes(t)&&p.moves>0){for(let j=0;j<this.players.length;j++)if(j!==i){const foe=this.players[j];if(this.has(foe,SHIELDS[t]))continue;
      for(const node of foe.equipment){const before=this.mining(foe);node.issues.push(t);const delta=before-this.mining(foe);node.issues.pop();
       opts.push({h,args:{target:j,node:node.id},score:4+delta*6+(foe.score/this.target)*4-(node.issues.includes(t)?5:0)});}}}
   else if((t==='helpdesk'||REPAIRS[t])&&p.moves>0)for(const node of p.equipment){if(node.issues.length&&(t==='helpdesk'||node.issues.includes(REPAIRS[t])))opts.push({h,args:{node:node.id},score:7+(node.type==='switch'?5:0)+this.mining(p)});}
   else if(t==='audit'&&p.moves>0){for(let j=0;j<this.players.length;j++)if(j!==i){const foe=this.players[j],count=foe.equipment.filter(x=>x.type==='computer').length;if(count)opts.push({h,args:{target:j},score:6+count*.9+foe.score/7});}}
   else if((t==='hunter'||t==='seal')&&p.moves>0){for(let j=0;j<this.players.length;j++)if(j!==i)for(const c of this.players[j].classes)if(!Dynamic.protectedPair(this,this.players[j],c))opts.push({h,args:{target:j,node:c.id},score:8+(c.type==='fieldtech'?3:0)+(t==='seal'?3:0)+this.players[j].score/8});}
  }
  // Project public board state using the same repair and connection rules as play().
  const currentIncome=ownIncome;
  const urgent=p.score>=(this.target-1) || p.score+this.projected(p)>=this.target || !!this.finalRound;
  const projectedFinish=other=>other.score+this.projected(other);
  for(const candidate of opts){
   const type=p.hand[candidate.h];
   if(EQUIPMENT.includes(type)||REPAIRS[type]||type==='helpdesk'||CLASSES.includes(type)){
    const projection={...p,equipment:p.equipment.map(n=>({...n,issues:[...n.issues]})),classes:p.classes.map(c=>({...c}))};
    if(EQUIPMENT.includes(type)){
     const node={id:-1,type,parent:candidate.args.parent??null,issues:[]};
     projection.equipment.push(node);this.autoConnect(projection,node);
    }else if(CLASSES.includes(type)){
     Core.cureClassification(projection,type);if(candidate.args.replace!=null)projection.classes=projection.classes.filter(c=>c.id!==candidate.args.replace);projection.classes.push({id:-1,type});
     if(p.classes.some(c=>c.type===type)){const pair=projection.classes.filter(c=>c.type===type).length===2;candidate.score+=pair&&this.aiLevel>=4&&this.dynamic.settings.pairProtection?(type==='fieldtech'?5:2):-12;}
    }else{
     Actions.repair(projection,projection.equipment.find(n=>n.id===candidate.args.node),type);
    }
    const gain=this.mining(projection)-currentIncome;
    if(!projecting&&this.aiLevel===5&&this.dynamic.settings.enabled){const players=this.players.map((q,j)=>j===i?projection:q);candidate.score+=Dynamic.strategicImpact(this,i,players)-Dynamic.strategicImpact(this,i);}
    candidate.score+=gain*(urgent?60:12);
    if(gain===0&&(type==='helpdesk'||REPAIRS[type]))candidate.score-=5;
    if(this.difficulty>=4){
      const elite=this.difficulty===5;
      candidate.score+=gain*(elite?16:8);
      if(EQUIPMENT.includes(type)&&type!=='computer'){
       const freeSlots=q=>q.equipment.filter(n=>cap(n.type)>0&&this.online(q,n)).reduce((a,n)=>a+Math.max(0,cap(n.type)-q.equipment.filter(c=>c.type==='computer'&&c.parent===n.id).length),0);
       candidate.score+=(freeSlots(projection)-freeSlots(p))*(elite?3:1.5);
      }
    }
    if(gain>0&&p.score+this.projected(p)<this.target&&p.score+Dynamic.projected(this,i,this.mining(projection))>=this.target)candidate.score+=120;
   }
   if(ATTACKS.includes(type)){
    const foe=this.players[candidate.args.target];
    const node=foe.equipment.find(n=>n.id===candidate.args.node);
    const before=this.mining(foe),risk=!projecting&&this.aiLevel===5?Dynamic.strategicImpact(this,i):0;node.issues.push(type);
    const stopped=before-this.mining(foe);if(!projecting&&this.aiLevel===5)candidate.score+=Dynamic.strategicImpact(this,i)-risk;node.issues.pop();
    if(!stopped)candidate.score-=8;
    if(this.difficulty>=4&&stopped)candidate.score+=stopped*(this.difficulty===5?6:3)*(Math.min(this.target,projectedFinish(foe))/this.target);
    if(stopped&&projectedFinish(foe)>=this.target)candidate.score+=38*stopped;
    if(stopped&&projectedFinish(foe)>=this.target&&projectedFinish(foe)-stopped<this.target)candidate.score+=45;
   }
  }
  const ranked=this.aiLevel>=3?Tactics.rank(this,i,opts,ownIncome):opts.sort((a,b)=>b.score-a.score);
  return projecting||this.aiLevel<3?ranked:Tactics.plan(this,i,ranked);
 }
 executeAIAction(i,a){if(!a.relocate)return this.play(i,a.h,a.args);const result=this.relocate(i,a.relocate.node,a.relocate.parent);if(result.ok&&a.relocate.parent===null)this._gambitTurn=this.turn;return result;}
 aiChoice(i,options){
  if(!options.length)return null;
  if(this.aiLevel===2){const pool=options.slice(0,Balance.profile(2).choicePool).filter(x=>x.score>=options[0].score-4);return pool[Math.floor(this.rng()*pool.length)];}
  if(this.difficulty<3){const pool=options.slice(0,this.difficulty===1?8:5);return pool[Math.floor(this.rng()*pool.length)];}
  if(this.difficulty>=4)return options[0];
  const critical=!!this.finalRound||this.players.some(x=>x.score>=(this.target-1)||x.score+this.projected(x)>=this.target);
  const close=options.slice(0,3).filter(x=>x.score>=options[0].score-3);
  return critical?options[0]:close[Math.floor(this.rng()*close.length)];
 }
 aiTurn(){const i=this.current,p=this.players[i];if(p.aiLevel){this.aiLevel=p.aiLevel;this.difficulty=this.difficultyFor(i);}if(p.human||this.ended)return {ok:false,error:'Not an AI turn'};let actions=0;
  for(let n=0;n<7&&!this.ended&&!this.dynamic.pending;n++){
    if(this.event){this.autoRespond();if(this.event){break}}
    if(!this.can(p,true))break;
    const options=this.aiOptions(i);if(!options.length)break;
    const best=this.aiChoice(i,options);const played=this.executeAIAction(i,best);
    if(!played.ok)break;actions++;
    if(this.event){this.autoRespond();if(this.event)break}
  }
  if(this.event||this.dynamic.pending)return {ok:true,waiting:true};
  // Refresh unplayable hands, with no move charge. AI never reads other hands.
  this.aiDiscard(i,actions);
  const result=this.endTurn(i);return {...result,actions};
 }
}
// Evaluate only after a completed legal mutation; nested operations settle first.
for(const key of ['play','relocate','discardCard','respond','finishAudit','finishHunt','finishPendingDraw','executeAIAction']){
 const original=Game.prototype[key];if(typeof original!=='function')continue;
 Game.prototype[key]=function(...args){this._dynamicDepth=(this._dynamicDepth||0)+1;let result;try{result=original.apply(this,args);return result}finally{this._dynamicDepth--;if(!this._dynamicDepth&&result?.ok!==false)this.checkDynamic()}};
}
function turnPosition(game,index){const n=game.players.length;return (index-game.firstPlayer+n)%n+1;}
function opponentTurnOrder(game){const n=game.players.length;return Array.from({length:n},(_,offset)=>(game.firstPlayer+offset)%n).filter(i=>i!==0);}
return {Game,turnPosition,opponentTurnOrder,COUNTS,CLASSES,EQUIPMENT,ATTACKS,REPAIRS,SHIELDS,cap,guidedConnectionCandidates,guidedConnectionDecision,guidedConnectionSteps,attachSelectedFloatingComputers};
});
