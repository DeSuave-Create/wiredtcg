/* Shared discard policy: reads own hand and public board/discard only. */
(function(root){'use strict';
const C=root.WiredSharedCore||(typeof require==='function'?require('./wired-shared-core.js'):null);
const T=root.WiredTactics||(typeof require==='function'?require('./wired-ai-tactics.js'):null);
const clone=p=>({...p,equipment:p.equipment.map(n=>({...n,issues:[...n.issues]})),classes:[...p.classes]});
function plan(g,i,level=3,actions=0){
 level=Math.max(1,Math.min(5,Number(level)||3));
 const p=g.players[i], rivals=g.players.filter((_,j)=>j!==i), hand=p.hand, nodes=p.equipment;
 const target=Number(g.target||g.dynamic?.target||25), income=C.mining(p);
 const threat=rivals.some(q=>q.score+C.mining(q)>=target-1);
 const switches=nodes.filter(n=>n.type==='switch'), healthy=switches.filter(n=>C.online(p,n)).length;
 const cables=nodes.filter(n=>C.isCable(n.type));
 const floating=nodes.filter(n=>n.type==='computer'&&n.parent==null).length;
 const open=cables.reduce((s,n)=>s+Math.max(0,C.capacity(n.type)-nodes.filter(x=>x.type==='computer'&&x.parent===n.id).length),0);
 const activeOpen=cables.filter(n=>C.online(p,n)).reduce((s,n)=>s+Math.max(0,C.capacity(n.type)-nodes.filter(x=>x.type==='computer'&&x.parent===n.id).length),0);
 const issues=nodes.flatMap(n=>n.issues);const count=t=>hand.filter(x=>x===t).length;
 const knowledge=level===5&&T?T.count(g,i):null;
 const repairGain=t=>{let best=0;for(const n of nodes){if(!n.issues.length||t!=='helpdesk'&&!n.issues.includes(C.REPAIR_ISSUES[t]))continue;const q=clone(p),x=q.equipment.find(e=>e.id===n.id);if(t==='helpdesk')x.issues=[];else x.issues.splice(x.issues.indexOf(C.REPAIR_ISSUES[t]),1);best=Math.max(best,C.mining(q)-income);}return best;};
 const attackGain=t=>{let best=0,critical=0;for(const q of rivals){if(C.ownsClassification(q,C.CLASS_BLOCKS[t]))continue;const base=C.mining(q);for(const n of q.equipment){if(n.issues.length)continue;const copy=clone(q);copy.equipment.find(x=>x.id===n.id).issues.push(t);const gain=base-C.mining(copy);best=Math.max(best,gain);if(q.score+base>=target-1)critical=Math.max(critical,gain);}}return {best,critical};};
 const cache={}; const chosen=[]; const held={}; const get=t=>held[t]||0;
 const cableHeld=()=>get('cable2')+get('cable3');
 const slotsHeld=()=>2*get('cable2')+3*get('cable3');
 const missing=!switches.length||!cables.length;
 const limit=level===5?(income===0?2:3):missing&&!actions?2:level<=2?2:3;
 function score(t){let v=0;
  if(t==='switch'){if(get(t))return 0;v=!switches.length?19:!healthy?13:healthy===1&&level>=4&&income>=3?7:healthy===1&&level===1?5:1;}
  else if(C.isCable(t)){
   const planned=open+slotsHeld(), demand=floating+count('computer');
   if(!cables.length&&!cableHeld())v=healthy||get('switch')?17:12;
   else if(planned<Math.max(1,demand))v=13;
   else if(!activeOpen&&!open&&!cableHeld())v=12;
   else if(level===1&&!cableHeld())v=5;
   else v=1;
   if(t==='cable3'&&v>3)v+=1;
  }else if(t==='computer'){
   const available=open+slotsHeld()-floating-get(t);
   v=available>0?(activeOpen>get(t)?16:12):get(t)===0&&floating<2?8:2;
   if(p.score+income>=target-2&&available>0)v+=4;
  }else if(t==='helpdesk'||C.REPAIR_ISSUES[t]){
   const matches=t==='helpdesk'?issues.length:issues.filter(x=>x===C.REPAIR_ISSUES[t]).length;
   if(matches>get(t)){const gain=cache[t]??(cache[t]=repairGain(t));v=12+gain*(level>=4?4:2);if(t==='helpdesk')v+=1;}
   else if(get(t))v=0;
   else v=t==='secured'&&level>=3?7:level>=4&&income>=3&&!C.ownsClassification(p,C.CLASS_BLOCKS[C.REPAIR_ISSUES[t]])?5:1;
  }else if(C.CLASS_BLOCKS[t]){
   if(get(t))return 1;
   const a=cache[t]??(cache[t]=attackGain(t));
   v=a.best?6+a.best*(level>=3?2:1)+(level>=3?a.critical*5:0):rivals.some(q=>q.equipment.length&&!C.ownsClassification(q,C.CLASS_BLOCKS[t]))?4:1;
   if(t==='hacked'&&level>=3&&rivals.some(q=>q.equipment.some(n=>n.type==='computer')))v=Math.max(v,7);
  }else if(t==='fieldtech'){const owned=p.classes.filter(c=>c.type===t).length;v=owned+get(t)>=2?1:owned+get(t)===1?level>=4?8+Math.min(5,income)+Math.min(3,activeOpen):3:12;}
  else if(C.CLASS_CURES[t])v=C.ownsClassification(p,t)||get(t)?1:issues.includes(C.CLASS_CURES[t])?16:p.classes.length<2?8:4;
  else if(t==='audit')v=get(t)?1:rivals.some(q=>q.equipment.some(n=>n.type==='computer'))?7+(threat&&level>=3?6:0):1;
  else if(t==='hunter'||t==='seal')v=get(t)?1:rivals.some(q=>q.classes.some(c=>g.dynamic?.settings?.pairProtection===false||q.classes.filter(x=>x.type===c.type).length<2))?(t==='seal'?10:6):1;
  if(level===5){
    // An empty production chain is a bottleneck: do not hoard speculative
    // counters or attack cards at the expense of the next draw.
    if(income===0&&!threat&&missing){if(C.CLASS_BLOCKS[t]||t==='audit'||t==='hunter'||t==='seal')v-=4;}
    if(t==='fieldtech'&&!C.ownsClassification(p,t)&&!get(t))v+=4;
    if(C.CLASS_CURES[t]&&!C.ownsClassification(p,t)&&!get(t)&&income>=3&&p.classes.length<2)v+=3;
    if(t==='computer'&&activeOpen>get(t))v+=3;
  }
  if(knowledge&&v>=5){const scarce=knowledge[t]?.unseen??0;v+=scarce<=2?2:scarce<=5?1:0;if(t==='computer'&&activeOpen>get(t))v+=2;if(t==='helpdesk'&&issues.length)v+=2;}
  return v;
 }
 for(let n=0;n<limit;n++){
  let best=null;for(let j=0;j<hand.length;j++){if(chosen.includes(j))continue;const value=score(hand[j]);if(!best||value>best.value)best={j,value};}
  if(!best||best.value<5)break;chosen.push(best.j);const t=hand[best.j];held[t]=get(t)+1;
 }
 const keep=new Set(chosen);return {keep:hand.filter((_,j)=>keep.has(j)),discard:hand.filter((_,j)=>!keep.has(j))};
}
function apply(g,i,level,actions){const result=plan(g,i,level,actions);g.players[i].hand=result.keep;g.discard.push(...result.discard);return result;}
const api={plan,apply};root.WiredAIDiscard=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
