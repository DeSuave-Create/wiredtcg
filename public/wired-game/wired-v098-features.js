/* WIRED TCG 0.98.2 — trading, optional audit assistance and final-round rankings.
 * Extends the existing FFA Game, keeps the original 143 cards and Solo rules.
 * All transfers are validated before ownership changes. */
(function(root){'use strict';
 const Core=root.WiredSharedCore, FFA=root.WiredFFA;
 if(!Core||!FFA?.Game)return;
 const Game=FFA.Game;
 const R=root.WiredReputation;
 const TYPES=new Set(Object.keys(Core.DECK_COUNTS));
 const VALUE=Object.freeze({switch:8,cable3:7,cable2:6,computer:7,hacked:9,secured:7,audit:8,hunter:7,seal:11,
  facilities:7,fieldtech:8,supervisor:7,security:7,helpdesk:6,trained:5,powered:5,newhire:6,outage:7});
 const val=t=>VALUE[t]||6;
 const ratio=g=>g.aiLevel===5?1.32:[0,.55,.72,.88,1.08,1.22][g.difficulty||3];
 const chance=g=>[0,.98,.95,.90,.96,.99][g.difficulty||3];
 function strategicValue(g,p,t){let v=val(t);if(g.difficulty<4)return v;
  const active=p.equipment.filter(n=>g.online(p,n));
  const free=active.reduce((sum,n)=>sum+Math.max(0,Core.capacity(n.type)-p.equipment.filter(x=>x.parent===n.id).length),0);
  const issues=p.equipment.flatMap(n=>n.issues);
  if(t==='switch')v+=active.some(n=>n.type==='switch')?-4:8;
  if(Core.isCable(t))v+=free>1?-4:!p.equipment.some(n=>Core.isCable(n.type))?7:4;
  if(t==='computer')v+=free>0?6:-2;
  if(t==='seal'||t==='hacked'||t==='secured')v+=2;
  if(t==='helpdesk')v+=issues.length?Math.min(10,issues.length*4):-2;
  if(Core.REPAIR_ISSUES[t])v+=issues.includes(Core.REPAIR_ISSUES[t])?7:-2;
  if(Core.CLASS_CURES[t])v+=issues.includes(Core.CLASS_CURES[t])?8:Core.ownsClassification(p,t)?-5:2;
  if(t==='fieldtech')v+=Core.ownsClassification(p,t)?-3:5;
  return v;}
 const worth=(g,p,types)=>types.reduce((n,t)=>n+strategicValue(g,p,t),0);
 // An AI cannot ask for the very same card type it is giving away.
 // This check is applied before accepting, countering or transferring cards.
 const overlaps=(given,requested)=>given.some(type=>requested.includes(type));
 const error=t=>({ok:false,error:t});
 const sameCardCounts=(a,b)=>{
  if(a.length!==b.length)return false;
  const counts=new Map();for(const t of a)counts.set(t,(counts.get(t)||0)+1);
  for(const t of b){const n=counts.get(t)||0;if(!n)return false;counts.set(t,n-1)}
  return true;
 };
 const hasCards=(hand,types)=>{
  const copy=[...hand];for(const type of types){const k=copy.indexOf(type);if(k<0)return false;copy.splice(k,1)}return true;
 };
 const validTradeSelections=(player,indices,types)=>
  !!player&&Array.isArray(indices)&&Array.isArray(types)&&
  (indices.length+types.length)>0&&indices.length<=6&&types.length<=6&&
  new Set(indices).size===indices.length&&
  indices.every(i=>Number.isInteger(i)&&i>=0&&i<player.hand.length)&&
  types.every(t=>TYPES.has(t));
 // Trading is free and can occur before, between or after normal moves.
 // Only ending the turn, a pending resolution, or the score cutoff closes it.
 Game.prototype.tradeUnavailableReason=function(i=this.current){
  if(this.ended)return 'The match has ended.';
  if(this.players.some(p=>p.score>=20))return 'Trading closes when any company reaches 20 BTC.';
  if(this.current!==i)return 'You can initiate a trade on your own turn.';
  if(this.dynamic?.pending||this.event||this.pendingDraw||this.pendingTrade||this.pendingBroadcastTrade)return 'Finish the current event, draw or negotiation first.';
  return '';
 };
 Game.prototype.tradingOpen=function(){return !this.tradeUnavailableReason()};
 Game.prototype.canTrade=function(i){return !this.tradeUnavailableReason(i)};
 // A proposal is explicit. The target AI may agree or decline, and no cards
 // move without BOTH consents. No physical board cards or Bitcoin can enter it.
 Game.prototype.proposeTrade=function(from,to,giveIndices,askTypes){
  if(!this.canTrade(from))return error(this.tradeUnavailableReason(from));
  const a=this.players[from],b=this.players[to];
  if(!b||from===to)return error('Select a different player.');
  if(!Array.isArray(giveIndices)||!Array.isArray(askTypes)||
     (!giveIndices.length&&!askTypes.length)||giveIndices.length>6||askTypes.length>6||
     new Set(giveIndices).size!==giveIndices.length||
     giveIndices.some(x=>!Number.isInteger(x)||x<0||x>=a.hand.length)||
     askTypes.some(t=>!TYPES.has(t)))return error('Choose valid hand cards to offer or request.');
  const given=giveIndices.map(i=>a.hand[i]);
  const requests=[...askTypes],temp=[...b.hand];
  if(!a.human && overlaps(given,requests))return error('AI trade must exchange different card types.');
  if(!b.human)R?.attempt(this,from,to,given,requests);
  for(const t of requests){const index=temp.indexOf(t);if(index<0){this.log(b.name+' declined a trade proposal.');return {ok:true,accepted:false,reason:'Trade declined.'}}temp.splice(index,1)}
  // AI decisions use its own hand and the offered terms, never an opponent's hidden hand.
  const offerValue=given.reduce((n,t)=>n+val(t),0),askValue=requests.reduce((n,t)=>n+val(t),0);
  const needCard=t=>t==='computer'&&!b.equipment.some(n=>n.type==='computer')?3:0;
  const adjusted=offerValue+given.reduce((n,t)=>n+needCard(t),0);
  const agrees=b.human?false:((this.difficulty>=4?worth(this,b,given)>=worth(this,b,requests)*ratio(this)*(R?.threshold(this,from,to)||1):adjusted>=askValue*ratio(this)*(R?.threshold(this,from,to)||1))&&this.rng()<Math.min(1,chance(this)*(R?.factor(this,from,to)||1)));
  if(b.human){
   this.pendingTrade={from,to,given,requested:requests,offeredIndices:[...giveIndices],counterOfferCount:0};
   return {ok:true,pending:true};
  }
  if(!agrees){this.log(b.name+' declined a trade proposal.');return {ok:true,accepted:false,reason:'Trade declined.'}}
  const result=this._transferTrade(from,to,given,requests);
  if(result.ok)this.log(`${a.name} and ${b.name} agreed to trade ${given.length} for ${requests.length} hand cards.`);
  return result;
 };
 Game.prototype._transferTrade=function(from,to,given,requested){
  const a=this.players[from],b=this.players[to];if(!a||!b||a===b)return error('Invalid trade participants.');
  const ah=[...a.hand],bh=[...b.hand];
  for(const t of given){const index=ah.indexOf(t);if(index<0)return error('Offered card is no longer in hand.');ah.splice(index,1)}
  for(const t of requested){const index=bh.indexOf(t);if(index<0)return error('Requested card is no longer in hand.');bh.splice(index,1)}
  a.hand=ah.concat(requested);b.hand=bh.concat(given);
  R?.trade(this,from,to,given,requested);
  globalThis.WiredChibiChat?.commentOnAction(this,from,'trade',to);
  return {ok:true,accepted:true,given:[...given],received:[...requested]};
 };
 // Human-initiated GLOBAL trade: a single open offer goes to ALL eligible opponents.
 // Opponents evaluate only their OWN hands. No transfer occurs until the
 // human selects and confirms one valid responding offer.
 Game.prototype.proposeGlobalTrade=function(from,giveIndices,askTypes){
  if(!this.canTrade(from))return error(this.tradeUnavailableReason(from));
  const sender=this.players[from];
  if(!sender||!sender.human||!Array.isArray(giveIndices)||!Array.isArray(askTypes)||
   (!giveIndices.length&&!askTypes.length)||giveIndices.length>6||askTypes.length>6||
   new Set(giveIndices).size!==giveIndices.length||
   giveIndices.some(x=>!Number.isInteger(x)||x<0||x>=sender.hand.length)||
   askTypes.some(t=>!TYPES.has(t)))return error('Select valid cards from your hand and valid card types to request.');
  const given=giveIndices.map(j=>sender.hand[j]),requested=[...askTypes],responses=[];
  const possible=this.players.map((p,i)=>({p,i})).filter(x=>x.i!==from);
  for(const {p,i} of possible){
   R?.attempt(this,from,i,given,requested);
   const trust=R?.factor(this,from,i)||1,price=R?.threshold(this,from,i)||1;
   const available=[...p.hand];let canFulfill=true;
   for(const type of requested){let k=available.indexOf(type);if(k<0){canFulfill=false;break}available.splice(k,1)}
   const yourValue=given.reduce((sum,t)=>sum+val(t),0);
   const theirValue=requested.reduce((sum,t)=>sum+val(t),0);
   const networkBonus=given.reduce((sum,t)=>sum+(t==='computer'&&!p.equipment.some(n=>n.type==='computer')?3:0),0);
   const favorable=this.difficulty>=4?worth(this,p,given)>=worth(this,p,requested)*ratio(this)*price:yourValue+networkBonus>=theirValue*ratio(this)*price;
   if(canFulfill&&favorable&&this.rng()<Math.min(1,chance(this)*trust)){
    responses.push({to:i,kind:'accept',given:[...given],requested:[...requested],counterOfferCount:0});
    continue;
   }
   // A real counteroffer may substitute another available hand card for
   // the requested one, or offer a smaller subset of the requested bundle.
   // Never invent a card, inspect other players' private hands, or auto-transfer.
   if(!given.length||!requested.length||!p.hand.length||this.rng()>=.40*trust)continue;
   let alternative=null;
   if(requested.length>1){
    const pool=[...p.hand],partial=[];
    for(const type of requested){const k=pool.indexOf(type);if(k>=0){partial.push(type);pool.splice(k,1)}}
    if(partial.length&&partial.length<requested.length)alternative=partial;
   }
   if(alternative&&overlaps(given,alternative))alternative=null;
   if(!alternative){
    const options=[...new Set(p.hand)].filter(t=>!requested.includes(t) && !given.includes(t) && val(t)<=Math.max(yourValue,1));
    if(options.length){options.sort((a,b)=>val(b)-val(a));alternative=[options[0]]}
   }
   if(alternative&&(this.difficulty>=4?worth(this,p,given)>=worth(this,p,alternative)*ratio(this)*price:yourValue+networkBonus>=alternative.reduce((sum,t)=>sum+val(t),0)*ratio(this)*price)){
    responses.push({to:i,kind:'counter',given:[...given],requested:alternative,counterOfferCount:1});
   }
  }
  this.pendingBroadcastTrade={from,given,requested,responses};
  this.log(`${sender.name} broadcast a trade offer to ${possible.length} opponents. ${responses.length} responded.`);
  return {ok:true,pending:true,responses:responses.map(r=>({to:r.to,kind:r.kind,given:[...r.given],requested:[...r.requested]})),recipients:possible.length};
 };
 Game.prototype.resolveGlobalTrade=function(to,accept){
  const offer=this.pendingBroadcastTrade;
  if(!offer)return error('No global trade offer is pending.');
  if(accept===false){this.pendingBroadcastTrade=null;this.log('The global trade offer was cancelled.');return {ok:true,accepted:false}}
  const chosen=offer.responses.find(x=>x.to===to);
  if(!chosen||chosen.status==='declined')return error('Select an available AI trade response.');
  if(this.ended||this.current!==offer.from||this.event||this.pendingDraw||this.pendingTrade||
     this.players.some(p=>p.score>=20))return error('Trade no longer allowed.');
  const result=this._transferTrade(offer.from,to,chosen.given,chosen.requested);
  if(!result.ok)return result;
  this.pendingBroadcastTrade=null;
  this.log(`${this.players[offer.from].name} accepted ${this.players[to].name}'s ${chosen.kind==='counter'?'counteroffer':'offer'}. ${chosen.given.length} card(s) traded for ${chosen.requested.length}.`);
  return {...result,kind:chosen.kind,partner:to};
 };
 // Exactly one negotiated counter per two-player trade. A responding human
 // offers only cards from their own hand; the AI may accept or decline once.
 // The AI cannot counter the counter. The pending offer is closed either way.
 Game.prototype.counterTrade=function(responder,giveIndices,askTypes){
  const offer=this.pendingTrade;
  if(!offer||offer.to!==responder||!this.players[responder]?.human)
   return error('No incoming trade is available for your counteroffer.');
  if((offer.counterOfferCount||0)>=1)return error('Only one counteroffer is allowed per trade.');
  if(this.ended||this.event||this.pendingDraw||this.current!==offer.from||
     this.players.some(p=>p.score>=20))return error('Trading is no longer available.');
  const human=this.players[responder],ai=this.players[offer.from];
  if(!validTradeSelections(human,giveIndices,askTypes))return error('Select valid cards from your hand and cards to request.');
  const humanGives=giveIndices.map(j=>human.hand[j]),humanRequests=[...askTypes];
  if(sameCardCounts(humanGives,offer.requested)&&sameCardCounts(humanRequests,offer.given))
   return error('Change at least one side of the trade to make a counteroffer.');
  // The offer consumes the only counter opportunity, whether accepted or declined.
  offer.counterOfferCount=1;
  this.pendingTrade=null;
  if(!hasCards(ai.hand,humanRequests)){
   this.log(ai.name+' declined a counteroffer: requested cards unavailable.');
   return {ok:true,accepted:false,kind:'counter',reason:'The AI does not have the requested cards.'};
  }
  const valueToAI=humanGives.reduce((n,t)=>n+val(t),0)+humanGives.reduce((n,t)=>n+(t==='computer'&&!ai.equipment.some(e=>e.type==='computer')?3:0),0);
  const valueFromAI=humanRequests.reduce((n,t)=>n+val(t),0);
  if((this.difficulty>=4?worth(this,ai,humanGives)<worth(this,ai,humanRequests)*ratio(this)*(R?.threshold(this,responder,offer.from)||1):valueToAI<valueFromAI*ratio(this)*(R?.threshold(this,responder,offer.from)||1))||this.rng()>=Math.min(1,chance(this)*(R?.factor(this,responder,offer.from)||1))){
   this.log(ai.name+' declined the one allowed trade counteroffer.');
   return {ok:true,accepted:false,kind:'counter',reason:'The AI declined your counteroffer.'};
  }
  const result=this._transferTrade(responder,offer.from,humanGives,humanRequests);
  if(result.ok)this.log(ai.name+' accepted '+human.name+'’s counteroffer.');
  return {...result,kind:'counter'};
 };
 // Each AI response to a broadcast is its own negotiation. A response marked
 // "counter" already used its one counter. A human may counter an AI acceptance
 // once; the AI then gives a final yes/no and can never counter again.
 Game.prototype.counterGlobalTrade=function(to,giveIndices,askTypes){
  const offer=this.pendingBroadcastTrade,reply=offer?.responses.find(r=>r.to===to);
  if(!offer||offer.from!==0||!reply||reply.status==='declined')
   return error('No available global trade response to counter.');
  if(reply.kind!=='accept'||reply.counterOfferCount>=1)
   return error('This negotiation has already used its one counteroffer.');
  if(this.ended||this.current!==offer.from||this.event||this.pendingDraw||this.pendingTrade||
     this.players.some(p=>p.score>=20))return error('Trading is no longer available.');
  const human=this.players[offer.from],ai=this.players[to];
  if(!validTradeSelections(human,giveIndices,askTypes))return error('Select valid cards from your hand and cards to request.');
  const newGiven=giveIndices.map(j=>human.hand[j]),newRequested=[...askTypes];
  if(sameCardCounts(newGiven,reply.given)&&sameCardCounts(newRequested,reply.requested))
   return error('Change the terms before sending a counteroffer.');
  reply.counterOfferCount=1;
  if(!hasCards(ai.hand,newRequested)){
   reply.status='declined';
   this.log(ai.name+' declined a counteroffer: requested cards unavailable.');
   return {ok:true,accepted:false,kind:'counter',reason:ai.name+' does not have the requested cards.'};
  }
  const aiValue=newGiven.reduce((n,t)=>n+val(t),0)+newGiven.reduce((n,t)=>n+(t==='computer'&&!ai.equipment.some(e=>e.type==='computer')?3:0),0);
  const requestedValue=newRequested.reduce((n,t)=>n+val(t),0);
  if((this.difficulty>=4?worth(this,ai,newGiven)<worth(this,ai,newRequested)*ratio(this)*(R?.threshold(this,offer.from,to)||1):aiValue<requestedValue*ratio(this)*(R?.threshold(this,offer.from,to)||1))||this.rng()>=Math.min(1,chance(this)*(R?.factor(this,offer.from,to)||1))){
   reply.status='declined';
   this.log(ai.name+' declined '+human.name+'’s counteroffer.');
   return {ok:true,accepted:false,kind:'counter',reason:ai.name+' declined your counteroffer.'};
  }
  const result=this._transferTrade(offer.from,to,newGiven,newRequested);
  if(!result.ok)return result;
  this.pendingBroadcastTrade=null;
  this.log(ai.name+' accepted the counteroffer from '+human.name+'.');
  return {...result,kind:'counter',partner:to};
 };
 Game.prototype.answerTrade=function(accept){
  const offer=this.pendingTrade;if(!offer)return error('No trade offer is pending.');
  this.pendingTrade=null;
  if(!accept){this.log(this.players[offer.to].name+' declined the proposed trade.');return {ok:true,accepted:false}}
  if(!this.tradingOpen())return error('Trading is no longer available.');
  const result=this._transferTrade(offer.from,offer.to,offer.given,offer.requested);
  if(result.ok)this.log(this.players[offer.to].name+' accepted a trade with '+this.players[offer.from].name+'.');
  return result;
 };
 // AI can occasionally propose a hand-card trade before using its moves.
 // Requests are chosen from known card types, not by peeking at other hands.
 Game.prototype.maybeAITrade=function(i){
  if(!this.canTrade(i)||this.players[i].human||this._aiTradeCheckedTurn===this.turn)return {ok:false};
  this._aiTradeCheckedTurn=this.turn;
  const p=this.players[i];if(this.finalRound||this.players.some(x=>x.score>=this.target-1||x.score+this.projected(x)>=this.target))return {ok:false};
  if(!p.hand.length||this.rng()>.35)return {ok:false};
  const targets=this.players.map((_,j)=>j).filter(j=>j!==i);
  const target=this.aiLevel>=4?targets.slice().sort((a,b)=>(this.players[a].score+this.projected(this.players[a]))-(this.players[b].score+this.projected(this.players[b])))[0]:targets[Math.floor(this.rng()*targets.length)];
  const offerIndex=this.difficulty>=4?p.hand.map((t,i)=>({i,value:strategicValue(this,p,t)})).sort((a,b)=>a.value-b.value)[0].i:Math.floor(this.rng()*p.hand.length);
  // Prefer cards that advance one's network, but never inspect another hand.
  const requests=(this.aiLevel>=4?Object.keys(VALUE):['computer','switch','cable2','cable3','hacked','secured']).filter(t=>t!==p.hand[offerIndex]);
  if(!requests.length)return {ok:false};
  const request=this.difficulty>=4?requests.sort((a,b)=>strategicValue(this,p,b)-strategicValue(this,p,a))[0]:requests[Math.floor(this.rng()*requests.length)];
  if(this.aiLevel>=4&&strategicValue(this,p,request)<=strategicValue(this,p,p.hand[offerIndex]))return {ok:false};
  const res=this.proposeTrade(i,target,[offerIndex],[request]);
  return res.pending?{ok:true,waiting:true,trade:true}:res;
 };
 // Wrap, do not rewrite, the existing one-action-at-a-time AI animation.
 if(typeof Game.prototype.aiStep==='function'){
  const previous=Game.prototype.aiStep;
  Game.prototype.aiStep=function(){
   if(this.pendingTrade)return {ok:true,waiting:true};
   if(!this.event&&this.current!==0&&this.canTrade(this.current)){
    const trade=this.maybeAITrade(this.current);
    if(trade.pending||trade.waiting)return {ok:true,waiting:true,trade:true};
   }
   return previous.apply(this,arguments);
  };
 }
 Game.prototype.passAuditHelp=function(){
  const e=this.event;if(!e||e.kind!=='audit'||!e.awaitingHelp)return error('No assistance request is pending.');
  e.awaitingHelp=false;e.passed=e.passed||[];if(!e.passed.includes(0))e.passed.push(0);
  this.nextAuditResponder(e);this.autoRespond();return {ok:true,declined:true};
 };
 Game.prototype.requestAuditHelp=function(){
  const e=this.event;if(!e||e.kind!=='audit'||!e.awaitingHelp||e.responder!==0)return error('You cannot request help right now.');
  const need=e.chain.length%2===0?'hacked':'secured';
  if((need==='hacked'?e.defender:e.attacker)!==0)return error('You cannot request help right now.');
  const rival=need==='hacked'?e.attacker:e.defender;
  e.awaitingHelp=false;
  const helpers=this.players.map((p,i)=>({p,i})).filter(x=>x.i!==e.attacker&&x.i!==e.defender&&!(e.passed||[]).includes(x.i)&&x.p.hand.includes(need));
  for(const x of helpers)R?.request(this,0,x.i);
  // AIs may independently decline; favor protecting the lowest-scoring player.
  const eligible=helpers.filter(x=>this.difficulty>=4?this.auditAIWants(x.i,e,need):this.rng()<Math.min(1,(this.difficulty===1?.95:this.difficulty===2?.85:this.players[rival].score>x.p.score?.80:.62)*(R?.factor(this,0,x.i)||1)));
  if(!eligible.length){e.passed=[...new Set([...(e.passed||[]),...helpers.map(x=>x.i)])];if(helpers.some(x=>(R?.score(this,0,x.i)||0)<-19))this.log('Assistance declined: damaged corporate reputation may affect cooperation.');else this.log('No other player offered assistance.');return this.passAuditHelpAfterRequest(e)}
  const {p:helper,i}=eligible[Math.floor(this.rng()*eligible.length)];
  const paymentPossible=this.players.every(x=>x.score<20)&&this.players[0].hand.length>0;
  if(this.difficulty<4&&paymentPossible&&this.rng()<.48){
   // Choose a requested card from public card types and the helper’s needs;
   // never inspect the human’s private hand to choose compensation.
   const useful=['computer','switch','cable3','secured','helpdesk'];
   const wanted=useful[Math.floor(this.rng()*useful.length)];
   e.assistanceOffer={helper:i,requestedType:wanted,counterType:need};e.stage='assistance-offer';
   this.log(helper.name+' offered '+this.label(need)+' assistance in return for '+this.label(wanted)+'.');
   return {ok:true,offer:true,helper:i,requestedType:wanted};
  }
  e.responder=i;
  this.log(helper.name+' volunteered to help with the Audit for free.');
  return this.respond(i,'play');
 };
 Game.prototype.passAuditHelpAfterRequest=function(e){
  if(!e||this.event!==e)return error('Audit no longer active.');
  e.awaitingHelp=false;e.passed=e.passed||[];
  if(!e.passed.includes(0))e.passed.push(0);
  this.nextAuditResponder(e);this.autoRespond();return {ok:true,passed:true};
 };
 Game.prototype.answerAuditHelpOffer=function(accept){
  const e=this.event;if(!e||e.kind!=='audit'||e.stage!=='assistance-offer'||!e.assistanceOffer)return error('No assistance offer is active.');
  const {helper,requestedType}=e.assistanceOffer;
  const need=e.chain.length%2===0?'hacked':'secured';
  if(accept){
   if(!this.players[helper].hand.includes(need))return error('Helper no longer holds '+this.label(need)+'.');
   const transfer=this._transferTrade(0,helper,[requestedType],[]);
   if(!transfer.ok)return transfer;
   this.log(this.players[0].name+' traded '+this.label(requestedType)+' for assistance from '+this.players[helper].name+'.');
   e.reputationPaidHelper=helper;e.stage='counter';e.assistanceOffer=null;e.responder=helper;
   return this.respond(helper,'play');
  }
  e.assistanceOffer=null;e.stage='counter';
  e.passed=e.passed||[];if(!e.passed.includes(helper))e.passed.push(helper);
  return this.passAuditHelpAfterRequest(e);
 };
 Game.prototype.determineWinner=function(){
  // Original physical game tie-break order: Active Computers, Total Computers,
  // Active Equipment, Total Equipment; Thunderdome only for perfect ties.
  const ranked=this.players.map((p,i)=>({i,p,values:[p.score,this.mining(p),
   p.equipment.filter(n=>n.type==='computer').length,
   p.equipment.filter(n=>!n.issues.length&&this.online(p,n)).length,p.equipment.length]}));
  ranked.sort((a,b)=>{for(let k=0;k<a.values.length;k++)if(a.values[k]!==b.values[k])return b.values[k]-a.values[k];return a.i-b.i});
  const top=ranked[0],tie=ranked.filter(x=>x.values.every((v,k)=>v===top.values[k]));
  if(tie.length>1){this.log('THUNDERDOME tie-break: tied players matched on all equipment criteria.');
   return tie[Math.floor(this.rng()*tie.length)].i;}
  return top.i;
 };
 root.WiredV098Features={CARD_TYPES:[...TYPES],cardValue:val};
})(typeof window!=='undefined'?window:globalThis);
