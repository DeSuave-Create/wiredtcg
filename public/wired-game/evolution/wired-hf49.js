/* Presentation-only shared battlefield and nameplate layer. All authoritative controls are retained. */
(()=>{'use strict';
 const root=document.documentElement,page=root.dataset.wiredPage,$=id=>document.getElementById(id),q=s=>document.querySelector(s);
 const styles=['classic','scifi','tron','space','fantasy','astral'];
 let ready=false,latest=null,scoreboard=null,deck=null,lastScoreKey=null;
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
 function boxScore(){const n=el('section','hf49-live-score');n.setAttribute('aria-label','Live scoreboard');return n;}
 function deckBox(){const n=el('div','hf49-deck');const img=el('img');img.src='assets/cards/back.webp';img.alt='';deck=el('strong',null,'—');n.append(img,deck,el('span',null,'CARDS LEFT'));return n;}
 function center(log,internet){const n=el('aside','hf49-info');scoreboard=boxScore();n.append(scoreboard,internet,deckBox(),log);return n;}
 function boot(){if(ready)return;ready=true;
  if(page==='ffa'){
   const arena=q('.arena'),hand=q('.handbar'),info=q('.neutral'),actions=q('.hand-controls');if(!arena||!hand||!info||!actions)return;
   const internet=q('.neutral .uplink'),counter=$('ffa-deck-remaining');scoreboard=boxScore();info.prepend(scoreboard);info.append(internet,counter,$('wired-activity-panel'));q('.wired-neutral-cameo-slot')?.remove();actions.prepend($('move-panel'));arena.append(hand);
  }else if(page==='solo'){
   const board=$('board'),hand=q('.handbar'),side=q('.sidebar'),internet=q('.internet-spine');if(!board||!hand||!side||!internet)return;
   q('.network-side.yours').prepend($('score0'));q('.network-side.rival').prepend($('score1'));
   const info=center(side, internet);board.append(info,hand);q('.hand-actions').prepend($('wired-move-meter'));q('.advanced-content')?.append($('inspector'));q('.overview').hidden=true;
  }else if(page==='lan'){
   const grid=q('.boardgrid'),bottom=q('.bottom'),spine=q('.boardgrid>.spine'),log=q('.boardgrid>.cardpanel');if(!grid||!bottom||!spine||!log)return;
   grid.append(center(log,spine));q('.control-group').prepend($('wired-lan-move-meter'));q('.lan-hand-row').append($('lan-hand-avatar'));bottom.prepend($('discardDrop'));
  }else return;
  root.dataset.hf49='true';
  const hand=q(page==='ffa'?'#handcards':'#hand');if(hand&&!window.WiredUnifiedUI){const resize=()=>{const cs=getComputedStyle(hand),w=hand.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=hand.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),n=hand.children.length,gap=parseFloat(cs.columnGap)||4;if(w>0&&h>0){const fit=n?((w-(n-1)*gap)/n)*1054/678:h;const size=Math.floor(Math.min(h,180,Math.max(58,fit-2)));hand.style.setProperty('--hf50-card-h',size+'px');const actual=hand.querySelector('.hand-card,.card,.handbutton')?.getBoundingClientRect().height;root.style.setProperty('--hf52-class-h',(actual>0?actual:size)+'px');}};new ResizeObserver(resize).observe(hand);new MutationObserver(resize).observe(hand,{childList:true});resize();}
  if(latest)render(...latest);
  else if(page==='solo'&&typeof g!=='undefined'&&g?.players?.length)render(g.players,0,g.player,g.turn,WiredDynamic.threshold(g),g.deck.length,g.ended);
 }
 function decorate(plate,score,name,player,target,active){if(!plate||!score||!name)return;
  const style=styles.includes(root.dataset.wiredStyle)?root.dataset.wiredStyle:'classic',profile=window.WiredProgression?.profile||window.WiredInitialProfile;
  const chosen=profile?.selectedNameplates?.[style],variant=profile?.nameplates?.[style]?.find(x=>x.id===chosen);
  const owned=variant&&(!variant.price||profile.ownedNameplates?.includes(chosen)||profile.developerMode||profile.testerUnlock);
  plate.classList.add('wired-company-plate');plate.dataset.plateStyle=style;plate.dataset.plateVariant=owned?chosen.split('-').at(-1):'1';plate.dataset.plateActive=String(active);
  plate.dataset.plateNear=player.score>=target?'reached':player.score>=target-5?'near':'normal';
  name.title=player.name;name.classList.add('hf50-company-name');let status=plate.querySelector('.hf49-turn-status');if(!status){status=el('span','hf49-turn-status');name.after(status)}status.textContent=active?'● YOUR TURN':'WAITING FOR TURN';score.replaceChildren(el('strong','hf49-score-value',String(player.score)),el('span','hf49-btc',' BTC'),el('small','hf49-target','TARGET '+target));
  let bar=plate.querySelector('.hf49-progress');if(!bar){bar=el('div','hf49-progress');bar.append(el('i'));bar.setAttribute('role','progressbar');plate.append(bar)}
  bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(target));bar.setAttribute('aria-valuenow',String(Math.min(target,player.score)));bar.firstChild.style.width=`${Math.max(0,Math.min(100,100*player.score/target))}%`;
 }
 function viewOpponent(i,seat){
  if(i===seat)return;
  if(page==='ffa'){if(typeof selectGalleryOpponent==='function')selectGalleryOpponent(i,true);return;}
  const board=q(page==='solo'?'#board>.rival':'#enemyBoard');
  if(board){board.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});board.setAttribute('tabindex','-1');board.focus({preventScroll:true});}
 }
 function render(players,seat,current,turn,target,count,ended,finalRound){
  latest=[players,seat,current,turn,target,count,ended,finalRound];if(!ready||!scoreboard||!players?.[seat])return;
  target=Number(target)||25;
  const scoreKey=JSON.stringify([players.map(p=>[p.name,p.score,p.onlineCount,window.WiredSharedCore?.mining?.(p)]),seat,current,turn,target,ended,finalRound?.remaining,root.dataset.wiredStyle]);
  if(lastScoreKey!==scoreKey){lastScoreKey=scoreKey;
  let header=el('div','hf49-score-heading','LIVE SCOREBOARD');let meta=el('div','hf49-score-meta',ended?'MATCH COMPLETE':finalRound?`FINAL ROUND · ${finalRound.remaining?.length??0} LEFT`:`TURN ${turn} · TARGET ${target} BTC`);
  const sorted=players.map((p,i)=>({p,i})).sort((a,b)=>b.p.score-a.p.score||a.i-b.i);const rows=el('div','hf49-score-rows');let rank=0,prior=null;
  sorted.forEach(({p,i},idx)=>{if(p.score!==prior)rank=idx+1;prior=p.score;const row=el(i===seat?'div':'button','hf49-score-row');if(i!==seat){row.type='button';row.dataset.opponent=String(i);row.setAttribute('aria-label','View '+p.name+' battlefield');row.addEventListener('click',()=>viewOpponent(i,seat));}row.dataset.active=String(!ended&&current===i);row.dataset.me=String(i===seat);row.dataset.leader=String(rank===1&&p.score>0);const name=el('span','hf49-rank-name',`${rank}. ${p.name}${i===seat?' (YOU)':''}`);name.title=p.name;const income=Number.isFinite(p.onlineCount)?p.onlineCount:window.WiredSharedCore?.mining?.(p);row.append(name,el('b',null,String(p.score)),el('small','hf49-income',Number.isFinite(income)?`+${income}`:''));rows.append(row)});
  scoreboard.replaceChildren(header,meta,rows);}if(deck)deck.textContent=String(count);
  if(page==='ffa')decorate(q('#player-board .board-head'),q('#player-board .board-head .score'),q('#player-board .board-head b'),players[seat],target,!ended&&current===seat);
  if(page==='solo')decorate($('score0'),q('#score0 .big'),q('#score0 .solo-company b'),players[seat],target,!ended&&current===seat);
  if(page==='lan')decorate($('myScore')?.closest('.score'),$('myScore'),$('myName'),players[seat],target,!ended&&current===seat);
 }
 new MutationObserver(()=>{if(latest)render(...latest)}).observe(root,{attributes:true,attributeFilter:['data-wired-style']});
 document.addEventListener('wired-progression-change',()=>{if(latest)render(...latest)});
 window.WiredHF49={render};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
