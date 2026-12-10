(function(root){'use strict';
const C=root.WiredSharedCore|| (typeof require==='function'?require('./wired-shared-core.js'):null);
const clone=p=>({...p,equipment:p.equipment.map(n=>({...n,issues:[...n.issues]})),classes:p.classes.map(c=>({...c}))});
// Only public card zones, own hand, and hidden zone sizes. No deck contents.
function count(g,i){const known={};const add=t=>{if(typeof t==='string')known[t]=(known[t]||0)+1;};g.discard.forEach(add);let hidden=0;g.players.forEach((p,j)=>{p.equipment.forEach(n=>{add(n.type);n.issues.forEach(add)});p.classes.forEach(c=>add(c.type));if(j===i)p.hand.forEach(add);else hidden+=p.hand.length;});const pool=g.deck.length+hidden;return Object.fromEntries(Object.entries(C.DECK_COUNTS).map(([t,n])=>{const unseen=Math.max(0,n-(known[t]||0));return [t,{unseen,probability:pool?Math.min(1,unseen/pool):0,estimatedDeck:pool?unseen*g.deck.length/pool:0}]}));}
function rank(g,i,opts,income){const p=g.players[i],level=g.aiLevel,knowledge=level===5?count(g,i):null;
 const rivals=g.players.filter((_,j)=>j!==i);const threat=Math.max(...rivals.map(q=>q.score+g.mining(q)));const projected=p.score+income;
 const ownTypes=new Set(['switch','cable2','cable3','computer','fieldtech','facilities','security','supervisor','helpdesk','secured','powered','trained']);
 for(const a of opts){const t=p.hand[a.h];if(ownTypes.has(t))a.score+=level===3?3:7;
  if(a.args.target!=null){const q=g.players[a.args.target],qScore=q.score+g.mining(q);if(qScore<g.target&&projected<g.target)a.score-=level===3?4:8;
   if((t==='hunter'||t==='seal')&&p.moves>=2){const role=q.classes.find(c=>c.id===a.args.node);if(role){let gain=0;for(const atk of p.hand){if(C.CLASS_BLOCKS[atk]!==role.type||q.classes.filter(c=>c.type===role.type).length>1)continue;for(const n of q.equipment){const copy=clone(q);copy.equipment.find(x=>x.id===n.id).issues.push(atk);gain=Math.max(gain,g.mining(q)-g.mining(copy));}}a.score+=gain*(level===3?15:level===4?24:32)+(gain&&qScore>=g.target?35:0);}}
   if(knowledge){if(t==='hunter')a.score-=12*(knowledge.hunter.probability+knowledge.seal.probability);if(t==='audit')a.score-=15*knowledge.hacked.probability;}
  }
  if(knowledge&&ownTypes.has(t))a.score+=3*(1-(knowledge[t]?.probability||0));
 }
 // Real legal reconnections, scored by immediate mining improvement.
 if(g.can(p,true)){for(const n of p.equipment){if(n.type==='switch')continue;for(const par of p.equipment){if(par.id===n.parent||!g.parentOK(p,n,par,n.id))continue;const copy=clone(p);copy.equipment.find(x=>x.id===n.id).parent=par.id;const gain=g.mining(copy)-income;if(gain>0)opts.push({relocate:{node:n.id,parent:par.id},score:20+gain*(projected>=(g.target-1)||g.finalRound?90:35)});else if(level>=4&&gain===0&&exposure(g,copy)<exposure(g,p))opts.push({relocate:{node:n.id,parent:par.id},score:12});}}
 // Delay only when triggering now likely loses, exact 24 is possible, and a full next turn can score higher.
 if(level>=4&&g.players.length>=4&&!g.finalRound&&projected>=g.target&&p.score<g.target&&threat>=projected&&(g.target-1)+income>threat){for(const n of p.equipment){if(n.parent==null||n.type==='switch')continue;const copy=clone(p);copy.equipment.find(x=>x.id===n.id).parent=null;if(p.score+g.mining(copy)!==(g.target-1))continue;const restore=g.find(p,n.parent);if(!restore||!g.parentOK(copy,copy.equipment.find(x=>x.id===n.id),copy.equipment.find(x=>x.id===restore.id),n.id))continue;const next=Math.max(...rivals.map(q=>q.score+g.mining(q)*(q.score+g.mining(q)>=g.target?1:2)));if((g.target-1)+income<=next)continue;opts.push({relocate:{node:n.id,parent:null},score:1000});}}
 }
 // Once the gambit has been chosen, don't reconnect during the same turn.
 if(g._gambitTurn===g.turn)return [];
 return opts.sort((a,b)=>b.score-a.score);
}
// Project ONLY deterministic legal actions, using public board state plus own hand.
// Event actions remain estimates: actual counter/selection rules are untouched.
const B=root.WiredAIBalance||(typeof require==='function'?require('./wired-ai-balance.js'):null);
const A=root.WiredSharedActions||(typeof require==='function'?require('./wired-shared-actions.js'):null);
function shadow(g,i){const q=Object.create(Object.getPrototypeOf(g));Object.assign(q,g);q.players=g.players.map((p,j)=>({name:p.name,score:p.score,human:false,moves:p.moves,fieldUsed:p.fieldUsed,stats:{...p.stats},aiLevel:p.aiLevel,equipment:p.equipment.map(n=>({...n,issues:[...n.issues]})),classes:p.classes.map(c=>({...c})),hand:j===i?p.hand.slice():{length:p.hand.length}}));q.deck={length:g.deck.length};q.discard=g.discard.slice();return q;}
function simulate(g,i,a){const q=shadow(g,i),p=q.players[i];if(a.relocate){const n=q.find(p,a.relocate.node);if(!n||!q.can(p,true))return null;n.parent=a.relocate.parent;q.cost(p,true);if(n.parent===null)q._gambitTurn=q.turn;return q;}
 const t=p.hand[a.h];if(!t)return null;const eq=['switch','cable2','cable3','computer'].includes(t);if(!q.can(p,eq))return null;p.hand.splice(a.h,1);q.cost(p,eq);
 if(eq){const n={id:q.nextID++,type:t,parent:a.args.parent??null,issues:[]};p.equipment.push(n);q.autoConnect(p,n);}
 else if(['fieldtech','facilities','security','supervisor'].includes(t)){if(a.args.replace!=null){const old=p.classes.find(c=>c.id===a.args.replace);if(old)q.discard.push(old.type);p.classes=p.classes.filter(c=>c.id!==a.args.replace);}p.classes.push({id:q.nextID++,type:t});q.discard.push(...C.cureClassification(p,t));}
 else if(C.CLASS_BLOCKS[t]){const foe=q.players[a.args.target];q.find(foe,a.args.node).issues.push(t);}
 else if(t==='helpdesk'||C.REPAIR_ISSUES[t]){const result=A.repair(p,q.find(p,a.args.node),t);if(!result.ok)return null;q.discard.push(t,...result.removed);}
 else if(g.aiLevel>=4&&(t==='audit'||t==='hunter'||t==='seal')){
   const foe=q.players[a.args.target];const before=q.mining(foe);let counter=t==='audit'?'hacked':'hunter';
   if(t==='audit'){const ids=new Set(foe.equipment.filter(n=>n.type==='computer').sort((a,b)=>Number(q.online(foe,b))-Number(q.online(foe,a))).slice(0,C.auditReturnCount(foe.equipment.filter(n=>n.type==='computer').length)).map(n=>n.id));foe.equipment=foe.equipment.filter(n=>!ids.has(n.id));foe.hand={length:foe.hand.length+ids.size};}
   else {const role=foe.classes.find(n=>n.id===a.args.node);if(!role)return null;const choice=A.huntDecision(p,role);foe.classes=foe.classes.filter(n=>n.id!==role.id);if(choice.decision==='recruit'){p.classes=p.classes.filter(n=>n.id!==choice.replaceId);p.classes.push(role);C.cureClassification(p,role.type);}}
   // Explicitly model uncertainty, never consume or inspect a rival's real cards.
   const estimate=g.aiLevel===5?B.atLeastOne(q.deck.length+q.players.reduce((n,x,j)=>n+(j===i?0:x.hand.length),0),count(q,i)[counter].unseen,foe.hand.length):.42;
   const backup=p.hand.includes(t==='audit'?'secured':'hunter')||t!=='audit'&&p.hand.includes('seal');
   const replay=t==='audit'?Math.min(Math.max(0,before-q.mining(foe)),3+foe.classes.filter(c=>c.type==='fieldtech').length):0;
   // Returned computers can be rebuilt, but still consume the defender's moves.
   let risk=estimate*(backup?.45:1);
   if(g.aiLevel===5&&t==='audit'){const pool=q.deck.length+q.players.reduce((n,x,j)=>n+(j===i?0:x.hand.length),0);risk=B.atLeast(pool,count(q,i).hacked.unseen,foe.hand.length,1+p.hand.filter(x=>x==='secured').length);}
   q._eventRisk=(q._eventRisk||0)+(t==='seal'?0:risk)*(t==='audit'?5+Math.max(0,before-q.mining(foe))*12:12)+replay*(g.aiLevel===5?3:2);
 }else return null;
 return q;
}
// Largest exposed productive branch, with a small premium for distributing capacity.
function exposure(g,p){const counts=new Map();for(const n of p.equipment){if(n.type!=='computer'||!g.online(p,n))continue;let cur=n;while(cur){counts.set(cur.id,(counts.get(cur.id)||0)+1);cur=g.find(p,cur.parent);}}return Math.max(0,...counts.values());}
function evaluate(g,i,base,profile,knowledge){const p=g.players[i],rate=g.projected(p),finish=p.score+rate,remaining=g.finalRound?.remaining;
 const rivals=g.players.map((q,j)=>({q,j,rate:g.projected(q)})).filter(({j})=>j!==i);
 const relevant=rivals.filter(({j})=>!remaining||remaining.includes(j));
 const maxRival=Math.max(...rivals.map(({q,j,rate})=>q.score+(remaining&&!remaining.includes(j)?0:rate)));
 // No extra moves or deliberate score withholding: evaluate actual legal mining.
 let v=rate*(profile.level===5?26:profile.level===4?15:12)+Math.min(rate,Math.max(0,g.target-p.score))*2;
 if(finish>=g.target)v+=g.players.length<=3?500:finish>maxRival?180:0;
 if(remaining&&finish>maxRival)v+=120;
 const healthy=p.equipment.filter(n=>n.type==='switch'&&g.online(p,n)).length;
 const open=p.equipment.filter(n=>C.isCable(n.type)&&g.online(p,n)).reduce((s,n)=>s+Math.max(0,C.capacity(n.type)-p.equipment.filter(x=>x.parent===n.id).length),0);
 const floating=p.equipment.filter(n=>n.type==='computer'&&!g.online(p,n)&&n.issues.length===0).length;
 const handPC=p.hand.filter(t=>t==='computer').length;
 v+=Math.min(healthy,1)*5+(healthy>1?Math.min(healthy-1,1)*1.2:0)+Math.min(open,Math.max(2,handPC))*(profile.level>=4?3.4:2.4)+Math.min(floating,3)*(profile.level>=4?2:1.2);
 v+=p.equipment.filter(n=>C.isCable(n.type)&&!n.issues.length&&!g.online(p,n)).length*1.4;
 v+=p.classes.reduce((s,c)=>s+(c.type==='fieldtech'?6.5:4.5),0)+(g.dynamic?.settings?.pairProtection!==false&&p.classes.length===2&&p.classes[0].type===p.classes[1].type?4:0)-Math.max(0,p.classes.length-new Set(p.classes.map(c=>c.type==='fieldtech'?'fieldtech:'+c.id:c.type)).size)*(g.dynamic?.settings?.pairProtection===false?5:1);
 if(profile.level>=4){const vulnerable=Object.keys(C.CLASS_BLOCKS).filter(t=>!C.ownsClassification(p,C.CLASS_BLOCKS[t]));let risk=vulnerable.length/3;if(knowledge){risk=vulnerable.reduce((sum,t)=>sum+B.atLeastOne(knowledge.pool,knowledge.cards[t]?.unseen||0,rivals.reduce((n,x)=>n+x.q.hand.length,0)),0)/3;}v-=exposure(g,p)*risk*(profile.level===5?6:3);v+=Math.min(healthy,2)*(rate>=3?1.5:0);}

 v-=p.equipment.reduce((s,n)=>s+n.issues.length,0)*0.8;
 if(profile.level>=4){
   const opts={level:profile.level,knowledge:knowledge?.cards,pool:knowledge?.pool};
   const h=rivals.reduce((n,x)=>n+x.q.hand.length,0);
   const forecast=B.forecast(C,p,{...opts,own:true,opponentSamples:h});
   // Prefer a durable production base over nominal income when victory is not immediate.
   if(finish<g.target&&!remaining){v+=forecast.expected*(profile.level===5?14:7)-rate*(profile.level===5?6:3);v+=p.classes.filter(c=>c.type==='fieldtech').length*(profile.level===5?9:6);if(profile.level===5){v+=B.finishPressure(p.score+rate,rate,forecast,g.target)*12;const f=B.futureScenarios(p.score+rate,rate,forecast,g.target);v+=f.nextWin*6+f.twoTurn*3;}}
   v-=(g._eventRisk||0);
 }
 for(const {q,j,rate:r} of rivals){if(remaining&&!remaining.includes(j))continue;const original=base.players[j],orig=base.projected(original);const urgency=original.score+orig>=g.target?2.2:Math.min(1.4,.55+(original.score+orig)/g.target*.85);const weight=profile.threat*urgency/(g.players.length>2?1.18:1);
  v-=r*(profile.level===5?8:9)*weight;
  if(profile.level>=4&&!remaining&&finish<g.target){const f=B.forecast(C,q,{level:profile.level,knowledge:knowledge?.cards,pool:knowledge?.pool,opponentSamples:p.hand.length});v-=f.expected*weight*(profile.level===5?7:4);if(profile.level===5&&g.players.length<=3){v-=B.finishPressure(q.score,r,f,g.target)*45;const future=B.futureScenarios(q.score,r,f,g.target);v-=future.nextWin*8+future.twoTurn*3;}}if(q.score+r>=g.target)v-=g.players.length<=3?120:55;
  // Additional debuffs are valuable only on productive equipment that could recover.
  if(knowledge)for(const n of q.equipment){if(n.issues.length<2)continue;const restored={...q,equipment:q.equipment.map(x=>x.id===n.id?{...x,issues:[]}:x)};const potential=g.mining(restored)-g.mining(q);if(potential>0){const pool=knowledge.pool;const repairs=n.issues.map(t=>({hacked:'secured',outage:'powered',newhire:'trained'})[t]);const chance=B.atLeastOne(pool,(knowledge.cards[repairs[0]]?.unseen||0),q.hand.length);v+=Math.min(2,n.issues.length-1)*potential*chance*1.5;}}
 }
 if(profile.level>=4&&g.dynamic?.settings?.mode==='adaptive')v+=globalThis.WiredDynamic?.strategicImpact(g,i)||0;
 // Keep useful defensive counters; reward cycling dead cards, not empty moves.
 if(profile.level>=4){const threats=relevant.some(({q,rate})=>q.score+rate>=g.target-2);for(const t of ['secured','hacked','seal','helpdesk'])if(p.hand.includes(t))v+=threats?1.3:.65;}
 return v;
}
function plan(g,i,ranked){const profile=B.profile(g.aiLevel);if(!ranked.length||profile.depth<2||ranked[0].score>=1000)return ranked;
 const start=shadow(g,i);const knowledge=profile.cardCounting?{cards:count(g,i),pool:g.deck.length+g.players.reduce((s,p,j)=>s+(j===i?0:p.hand.length),0)}:null;
 const baseValue=evaluate(start,i,start,profile,knowledge);const signature=a=>JSON.stringify([a.h,a.args,a.relocate]);
 const bounded=(options,board)=>{const seen=new Set();const unique=options.filter(a=>{const k=JSON.stringify([a.relocate,a.args,a.h==null?null:board.players[i].hand[a.h]]);if(seen.has(k))return false;seen.add(k);return true;});
  const limit=profile.level===5?18:12;if(profile.level<4||unique.length<=limit)return unique.slice(0,limit);
  // Reserve a place for each useful card family before filling by immediate score.
  // Otherwise many similar attack targets can crowd a necessary Switch/Cable out.
  const groups=new Set(),selected=[];for(const a of unique){const t=a.relocate?'relocate':board.players[i].hand[a.h];if(groups.has(t))continue;groups.add(t);selected.push(a);}
  for(const a of unique){if(selected.length>=limit)break;if(!selected.includes(a))selected.push(a);}return selected.slice(0,limit);};
 let beam=[{g:start,first:null,value:baseValue,steps:0}];const best=new Map();
 for(let depth=0;depth<profile.depth;depth++){const next=[];for(const entry of beam){const options=depth===0?ranked:entry.g.aiOptions(i,true);for(const a of bounded(options,entry.g)){const first=entry.first||a;const projected=simulate(entry.g,i,a);if(!projected)continue;const score=evaluate(projected,i,start,profile,knowledge)-baseValue+(profile.level>=4?0.15:0.5)*(depth+1)-(a.relocate?0.3:0);const key=signature(first);if(!best.has(key)||best.get(key)<score)best.set(key,score);next.push({g:projected,first,value:score,steps:depth+1});}}if(!next.length)break;next.sort((a,b)=>b.value-a.value);const seen=new Set();beam=next.filter(e=>{const board=e.g.players[i];const key=JSON.stringify([board.hand.slice().sort(),board.moves,board.fieldUsed,e.g.players.map(p=>[p.equipment.map(n=>[n.id,n.parent,n.type,n.issues.slice().sort()]),p.classes.map(c=>[c.id,c.type])]),e.g._eventRisk,e.g._gambitTurn]);if(seen.has(key))return false;seen.add(key);return true;}).slice(0,profile.width);}
 // Deterministic sequences compete with conservative estimates of event actions.
 const p=g.players[i];for(const a of ranked){const t=p.hand[a.h];const k=signature(a);if(best.has(k))a.score=best.get(k)+a.score*.04;else if(['audit','hunter','seal'].includes(t)){const q=g.players[a.args.target];const rate=g.projected(q),threat=q.score+rate>=g.target;const pool=knowledge?.pool||0;const counter=t==='audit'?'hacked':'hunter';const risk=knowledge?B.atLeastOne(pool,knowledge.cards[counter]?.unseen||0,q.hand.length):.45;const gain=t==='audit'?Math.min(rate,C.auditReturnCount(q.equipment.filter(n=>n.type==='computer').length))*9*(1-risk*.65):t==='seal'?10:7*(1-risk*.6);a.score=gain*(threat?1.9:1)*profile.threat+(t==='audit'&&threat?15:0)+a.score*.05;}else a.score-=10000;}
 return ranked.filter(a=>profile.level<4||a.score>0).sort((a,b)=>b.score-a.score);
}

const api={count,rank,plan};root.WiredTactics=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
