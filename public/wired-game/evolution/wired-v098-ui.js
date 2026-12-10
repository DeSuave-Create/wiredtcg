/* WIRED TCG 0.98.2 — FFA trade UI. Exact original Vendor chibi assets.
   No card art is generated. Classic and Sci-Fi use the established characterStyle setting. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const flavor=(id,text)=>window.WiredThemedAnnouncements?.withFlavor(id,text)??text;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let giving=[],requesting=[],incoming=false,counterContext=null, pendingReceipt=null, shownRound=new WeakSet();
 function setTradeHeadings(left,right){
  const headings=$('wired-trade-modal')?.querySelectorAll('.wired-v098-trade-shell>h3');
  if(headings?.[0])headings[0].textContent=left;
  if(headings?.[1])headings[1].textContent=right;
 }
 function hasCards(hand,types){
  const pool=[...hand];return types.every(t=>{const k=pool.indexOf(t);if(k<0)return false;pool.splice(k,1);return true});
 }
 function indicesForCards(hand,types){
  const remaining=hand.map((t,i)=>({t,i})),indices=[];
  for(const t of types){const index=remaining.findIndex(x=>x.t===t);if(index<0)continue;
   indices.push(remaining[index].i);remaining.splice(index,1)}return indices;
 }
 function vendorAsset(){return window.WiredV090?.characterAsset?.('vendor') ||
   'assets/characters/'+(['scifi','tron','space','fantasy','astral'].includes(document.documentElement.dataset.wiredStyle)?document.documentElement.dataset.wiredStyle+'/':'')+'vendor.webp';}
 function vendorHero(){
  const dlg=$('wired-trade-modal');if(!dlg)return;
  let hero=dlg.querySelector('.wired-v0918-event-hero');
  if(!hero){hero=document.createElement('div');hero.className='wired-v0918-event-hero';
   hero.setAttribute('aria-hidden','true');hero.innerHTML='<span class="wired-v0918-event-hero-glow"></span><img alt="" draggable="false">';
   dlg.prepend(hero)}
  const pose=window.WiredV0918Events?.perchAsset('vendor');hero.dataset.perchPose=pose?'leaning':'original';
  const src=pose||vendorAsset(),img=hero.querySelector('img');if(img.getAttribute('src')!==src)img.src=src;
 }
 function tradeCard(type,index,selected,mode,count){
  return `<button type="button" class="wired-v098-trade-card${selected?' selected':''}" data-mode="${mode}" data-key="${index}" title="${esc(type)}" aria-pressed="${selected}">
   <img src="assets/cards/${esc(type)}.webp" alt="${esc(type)}"><span>${esc(type.replace(/[0-9]/g,''))}${count?` ×${count}`:''}</span></button>`;
 }
 function refreshTrade(){
  if(!game||(incoming&&!counterContext))return;
  const give=$('wired-trade-give'),ask=$('wired-trade-ask');
  give.innerHTML=window.WiredTradeQuantities.grouped(game.players[0].hand,(t,i)=>tradeCard(t,i,giving.includes(i),'give',0))||'<p>No cards in your hand</p>';
  const Q=window.WiredTradeQuantities;
  ask.innerHTML=Q.grouped(window.WiredV098Features.CARD_TYPES,(t,i)=>{const n=Q.count(requesting,t);return `<div class="wired-qty-tile">${tradeCard(t,i,n>0,'ask',n)}<div class="wired-qty-controls"><button type="button" data-qty="-1" data-key="${i}" aria-label="Request one fewer ${esc(t)}" ${n?'':'disabled'}>−</button><output aria-label="${esc(t)} quantity">${n}</output><button type="button" data-qty="1" data-key="${i}" aria-label="Request one more ${esc(t)}" ${requesting.length<Q.LIMIT?'':'disabled'}>+</button></div></div>`});
  give.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
   const n=Number(b.dataset.key);giving=giving.includes(n)?giving.filter(i=>i!==n):giving.length<Q.LIMIT?[...giving,n]:giving;refreshTrade();
  }));
  ask.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
   const t=window.WiredV098Features.CARD_TYPES[Number(b.dataset.key)];
   const delta=Number(b.dataset.qty||1),key=b.dataset.key,scroll=ask.scrollTop;
   requesting=Q.adjust(requesting,t,delta);refreshTrade();ask.scrollTop=scroll;
   const next=ask.querySelector(`[data-key="${key}"][data-qty="${delta}"]`);if(next&&!next.disabled)next.focus({preventScroll:true});
  }));
  $('wired-trade-summary').textContent=counterContext
   ?`COUNTEROFFER 1 OF 1 · Your offer: ${giving.length} card(s) · Your request: ${requesting.length} / 6 card(s). The other player can only accept or decline.`
   :`GLOBAL OFFER to all ${game.players.length-1} opponents · Give ${giving.length} card(s) · Request ${requesting.length} / 6 card(s). Use + or − to adjust quantities. No board cards or BTC are tradable.`;
 }
 window.openWiredTrade=function(){
  if(window.WiredTradeLock?.explain())return;
  if(!game?.canTrade(0)){notify(game?.tradeUnavailableReason(0)||'Trading is unavailable.');return}
  giving=[];requesting=[];incoming=false;counterContext=null;pendingReceipt=null;
  const dlg=$('wired-trade-modal');if(!dlg)return;
  window.WiredEncounter?.clear(dlg);
  dlg.querySelector('.wired-rep-warning')?.remove();
  $('wired-trade-title').textContent='GLOBAL TRADE MARKET';
  $('wired-trade-info').textContent='Broadcast your offer to every opponent. Select your hand cards and the cards you want. Review responses before choosing a trading partner.';
  $('wired-trade-partner').hidden=true;
  $('wired-trade-ask').hidden=false;
  $('wired-trade-give').hidden=false;
  dlg.querySelectorAll('h3').forEach(el=>el.hidden=false);
  setTradeHeadings('YOUR OFFER · CARDS FROM YOUR HAND','YOUR REQUEST · CARD TYPES');
  $('wired-trade-responses').hidden=true;$('wired-trade-responses').replaceChildren();
  $('wired-trade-actions').innerHTML='<button type="button" class="wired-v098-confirm" onclick="submitWiredTrade()">📡 BROADCAST OFFER</button><button type="button" onclick="closeWiredTrade()">CANCEL</button>';
  vendorHero();refreshTrade();if(!dlg.open)dlg.showModal();
 };
 window.submitWiredTrade=function(){
  if(!game||incoming||counterContext)return;
  const r=game.proposeGlobalTrade(0,giving,requesting);
  if(!r.ok){$('wired-trade-summary').textContent='⚠ '+r.error;return}
  showGlobalResponses();
  window.WiredRepUI?.flush(game);
 };
 function showGlobalResponses(notice){
  const offer=game?.pendingBroadcastTrade;
  if(!offer)return;
  counterContext=null;incoming=false;
  $('wired-trade-title').textContent='GLOBAL TRADE RESPONSES';
  $('wired-trade-give').hidden=true;$('wired-trade-ask').hidden=true;
  dlgHideTradeHeadings(true);
  const responses=$('wired-trade-responses');responses.hidden=false;
  $('wired-trade-info').textContent='Your offer was broadcast to every opponent. Choose one willing trading partner or decline all. Each pair can make at most one counteroffer.';
  responses.replaceChildren();window.WiredEncounter?.clear($('wired-trade-modal'));
  const available=offer.responses.filter(r=>r.status!=='declined');
  if(!offer.responses.length){
   $('wired-trade-summary').textContent=flavor('tradeDeclined','No opponents accepted or counteroffered. No cards moved.');
   responses.innerHTML='<p class="wired-v098-no-offers">No offers received. Try offering different cards.</p>';
  } else {
   $('wired-trade-summary').textContent=(notice?notice+' · ':'')+`${available.length} available response(s) from ${game.players.length-1} opponents. Choose ONE; the others expire.`;
   for(const reply of offer.responses){
    const partner=game.players[reply.to];
    const item=document.createElement('div');item.className='wired-v098-response';
    const header=document.createElement('div');header.className='wired-v098-response-header';
    const title=document.createElement('strong');title.textContent=partner.name+' · '+partner.score+' BTC';
    const type=document.createElement('span');type.textContent=reply.status==='declined'?'COUNTER DECLINED':reply.kind==='counter'?'COUNTEROFFER · 1 OF 1':'ACCEPTS ORIGINAL';
    header.append(title,type);item.append(header);
    const cards=document.createElement('div');cards.className='wired-v098-response-cards';
    const offered=document.createElement('div');offered.innerHTML='<small>THEIR OFFER</small>'+window.WiredTradeQuantities.grouped(reply.requested,(t,i)=>tradeCard(t,i,false,'shown',0));
    const asked=document.createElement('div');asked.innerHTML='<small>THEIR REQUEST</small>'+window.WiredTradeQuantities.grouped(reply.given,(t,i)=>tradeCard(t,i,false,'shown',0));
    cards.append(offered,asked);item.append(cards);
    const btn=document.createElement('button');btn.type='button';btn.className='wired-v098-choose';btn.textContent=reply.status==='declined'?'DECLINED · CLOSED':'ACCEPT '+partner.name.toUpperCase()+' OFFER';
    btn.disabled=reply.status==='declined';
    btn.addEventListener('click',()=>window.chooseWiredGlobalTrade(reply.to));item.append(btn);
    if(reply.status!=='declined'&&reply.kind==='accept'&&(reply.counterOfferCount||0)===0){
     const counter=document.createElement('button');counter.type='button';counter.className='wired-v098-counter-button';
     counter.textContent='⇄ COUNTER OFFER · 1 OF 1';counter.addEventListener('click',()=>window.startWiredCounterTrade('global',reply.to));item.append(counter);
    }
    const review=()=>window.WiredEncounter?.show($('wired-trade-modal'),game, 'trade',0,reply.to,reply.status==='declined'?'declined':reply.kind==='counter'?'counter':reply.given.length>reply.requested.length?'generous':'fair',reply.to);
    item.addEventListener('pointerenter',review);item.addEventListener('focusin',review);
    responses.append(item);if(offer.responses[0]===reply)review();
   }
  }
  $('wired-trade-actions').innerHTML='<button type="button" onclick="closeWiredTrade()">CLOSE / DECLINE ALL</button>';
 }
 function dlgHideTradeHeadings(hidden){$('wired-trade-modal')?.querySelectorAll('h3').forEach(el=>el.hidden=hidden)}
 window.chooseWiredGlobalTrade=function(to){
  const r=game?.resolveGlobalTrade(to,true);
  if(!r?.ok){$('wired-trade-summary').textContent='⚠ '+(r?.error||'Trade failed');return}
  window.closeWiredTrade(r.received);
 };
 function tradeReceipt(received){
  return received.length?'✓ Trade completed · Received: '+received.map(t=>game.label(t)).join(', '):'✓ Trade completed · No incoming cards (gift).';
 }
 function refreshReceivedHand(received){
  selectedHand=null;renderHand();
  const hand=$('handcards');if(hand&&received.length)hand.scrollLeft=hand.scrollWidth;
 }
 window.closeWiredTrade=function(received=null){
  const receipt=Array.isArray(received)?received:pendingReceipt;pendingReceipt=null;
  if(game?.pendingBroadcastTrade)game.resolveGlobalTrade(null,false);
  const dlg=$('wired-trade-modal');if(dlg?.open)dlg.close();window.WiredEncounter?.clear(dlg);incoming=false;counterContext=null;if(game){if(receipt)selectedHand=null;window.WiredRepUI?.flush(game);render();if(receipt){refreshReceivedHand(receipt);notify(flavor('tradeAccepted',tradeReceipt(receipt)));}}
 };
 window.finishWiredTrade=function(received=null){
  window.closeWiredTrade(received);if(game.current!==0&&!game.event)advanceAI();
 };
 window.showIncomingTrade=function(){
  const offer=game?.pendingTrade;if(!offer||offer.to!==0)return;
  const dlg=$('wired-trade-modal');incoming=true;counterContext=null;vendorHero();window.WiredEncounter?.show(dlg,game,'trade',offer.from,offer.to,'start');
  $('wired-trade-title').textContent='INCOMING TRADE';
  $('wired-trade-info').textContent=game.players[offer.from].name+' proposes a trade. Your approval is required.';
  $('wired-trade-partner').hidden=true;
  $('wired-trade-responses').hidden=true;
  dlg.querySelectorAll('h3').forEach(el=>el.hidden=false);
  setTradeHeadings('THEIR OFFER:','THEIR REQUEST:');
  $('wired-trade-give').hidden=false;
  $('wired-trade-give').innerHTML=window.WiredTradeQuantities.grouped(offer.given,(t,i)=>tradeCard(t,i,false,'incoming',0));
  $('wired-trade-ask').hidden=false;
  $('wired-trade-ask').innerHTML=window.WiredTradeQuantities.grouped(offer.requested,(t,i)=>tradeCard(t,i,false,'requested',0));
  const canAccept=hasCards(game.players[0].hand,offer.requested);
  $('wired-trade-summary').textContent=canAccept?'They offer the card(s) above in exchange for the requested card(s). Accept, counter once, or decline.':'You do not hold all requested cards. You may counteroffer or decline.';
  $('wired-trade-actions').innerHTML=`<button type="button" class="wired-v098-confirm" ${canAccept?'':'disabled'} onclick="respondWiredTrade(true)">ACCEPT TRADE</button><button type="button" class="wired-v098-counter-button" onclick="startWiredCounterTrade('incoming')">⇄ COUNTER OFFER · 1 OF 1</button><button type="button" onclick="respondWiredTrade(false)">DECLINE</button>`;
  if(!dlg.open)dlg.showModal();
 };
 window.startWiredCounterTrade=function(kind,partner){
  if(!game)return;
  if(kind==='incoming'){
   const offer=game.pendingTrade;
   if(!offer||offer.to!==0||(offer.counterOfferCount||0)>=1)return;
   incoming=true;counterContext={kind:'incoming',partner:offer.from};window.WiredEncounter?.show($('wired-trade-modal'),game,'trade',offer.from,0,'counter');
   giving=indicesForCards(game.players[0].hand,offer.requested);requesting=[...offer.given];
   $('wired-trade-info').textContent='Modify the exchange below. You may make one counteroffer; the proposing AI will then accept or decline.';
  }else if(kind==='global'){
   const reply=game.pendingBroadcastTrade?.responses.find(r=>r.to===partner);
   if(!reply||reply.kind!=='accept'||reply.status==='declined'||(reply.counterOfferCount||0)>=1)return;
   incoming=false;counterContext={kind:'global',partner};window.WiredEncounter?.show($('wired-trade-modal'),game,'trade',0,partner,'counterInitiator');
   giving=indicesForCards(game.players[0].hand,reply.given);requesting=[...reply.requested];
   $('wired-trade-info').textContent='Modify your offer to '+game.players[partner].name+'. This is the only counteroffer allowed in this negotiation.';
  }else return;
  $('wired-trade-title').textContent='COUNTER OFFER · 1 OF 1';
  $('wired-trade-partner').hidden=true;
  $('wired-trade-responses').hidden=true;
  $('wired-trade-give').hidden=false;$('wired-trade-ask').hidden=false;
  dlgHideTradeHeadings(false);
  setTradeHeadings('YOUR OFFER · CARDS FROM YOUR HAND','YOUR REQUEST · CARD TYPES');
  $('wired-trade-actions').innerHTML='<button type="button" class="wired-v098-confirm" onclick="submitWiredCounterTrade()">⇄ SEND COUNTER OFFER</button><button type="button" onclick="cancelWiredCounterTrade()">BACK</button>';
  refreshTrade();
 };
 window.cancelWiredCounterTrade=function(){
  const ctx=counterContext;if(!ctx)return;counterContext=null;
  if(ctx.kind==='incoming')showIncomingTrade();else showGlobalResponses();
 };
 window.submitWiredCounterTrade=function(){
  const ctx=counterContext;if(!ctx||!game)return;
  const r=ctx.kind==='incoming'?game.counterTrade(0,giving,requesting):game.counterGlobalTrade(ctx.partner,giving,requesting);
  if(!r.ok){$('wired-trade-summary').textContent='⚠ '+r.error;return}
  counterContext=null;
  if(ctx.kind==='global'){
   if(r.accepted){window.closeWiredTrade(r.received);return}
   showGlobalResponses('COUNTEROFFER DECLINED · '+(r.reason||'No cards moved'));
   return;
  }
  // The AI decision is final; no further negotiation, and no card can transfer
  // before its acceptance. Keep the result visible until the user continues.
  window.WiredEncounter?.show($('wired-trade-modal'),game,'trade',ctx.partner,0,r.accepted?'accepted':'declined');
  incoming=true; // Keep the incoming result modal resumable even when dismissed with Escape.
  if(r.accepted){pendingReceipt=r.received;refreshReceivedHand(pendingReceipt);}
  $('wired-trade-title').textContent=r.accepted?'COUNTER OFFER ACCEPTED':'COUNTER OFFER DECLINED';
  $('wired-trade-info').textContent=flavor(r.accepted?'tradeAccepted':'tradeDeclined',r.accepted?tradeReceipt(r.received):(r.reason||'The AI declined. No cards were exchanged.'));
  $('wired-trade-give').hidden=true;$('wired-trade-ask').hidden=true;dlgHideTradeHeadings(true);
  $('wired-trade-summary').textContent='The one allowed counteroffer for this negotiation has been used.';
  $('wired-trade-actions').innerHTML='<button type="button" class="wired-v098-confirm" onclick="finishWiredTrade()">CONTINUE ❯</button>';
 };
 window.respondWiredTrade=function(accept){
  const r=game.answerTrade(!!accept);if(!r.ok)notify('⚠ '+r.error);
  else notify(r.accepted?'Trade completed.':'Trade declined.');
  window.finishWiredTrade(r.ok&&r.accepted?r.given:null);
 };
 window.showFinalRound=function(){
  if(!game?.finalRound||game.ended||shownRound.has(game))return;
  shownRound.add(game);
  const round=game.finalRound;
  $('wired-final-round-desc').textContent=game.players[round.trigger].name+' reached '+game.players[round.trigger].score+' BTC. Each of the '+round.remaining.length+' other players gets exactly one final turn. Highest BTC wins; official equipment tie-breakers apply.';
  const dlg=$('wired-final-round-modal');if(!dlg.open)dlg.showModal();
 };
 window.closeWiredFinalRound=function(){
  const dlg=$('wired-final-round-modal');if(dlg?.open)dlg.close();
  if(game&&!game.ended&&game.current!==0)advanceAI();
 };
 const watch=new MutationObserver(()=>{if($('wired-trade-modal')?.open)vendorHero()});
 watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-wired-style']});
 // The trade dialog cannot be dismissed to bypass an incoming AI decision.
 document.addEventListener('DOMContentLoaded',()=>{
  $('wired-trade-modal')?.addEventListener('cancel',e=>{
   if(counterContext){e.preventDefault();window.cancelWiredCounterTrade()}
   else if(incoming&&game?.pendingTrade){e.preventDefault();window.respondWiredTrade(false)}
   else if(incoming){e.preventDefault();window.finishWiredTrade()}
   else window.closeWiredTrade();
  });
 });
})();
