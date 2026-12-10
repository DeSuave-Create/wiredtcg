/* WIRED 0.99.46 HF36: bounded, public-information difficulty profiles. */
(function(root){'use strict';
const profiles=Object.freeze([
 null,
 Object.freeze({level:1,choicePool:5,depth:1,width:1,soloWidth:6,soloDepth:2,threat:0.30,retention:2}),
 Object.freeze({level:2,choicePool:3,depth:1,width:1,soloWidth:14,soloDepth:3,threat:0.50,retention:2}),
 Object.freeze({level:3,choicePool:1,depth:2,width:4,soloWidth:22,soloDepth:4,threat:0.72,retention:3}),
 Object.freeze({level:4,choicePool:1,depth:3,width:6,soloWidth:32,soloDepth:4,threat:0.92,retention:3}),
 Object.freeze({level:5,choicePool:1,depth:4,width:9,soloWidth:48,soloDepth:5,threat:1.05,retention:3,cardCounting:true})
]);
const profile=n=>profiles[Number(n)]||profiles[3];
// Hypergeometric probability of at least one matching card in a random sample
// from the unaccounted pool. This is an estimate, not hidden-hand knowledge.
function atLeastOne(total,matching,sample){total=Math.max(0,total|0);matching=Math.max(0,Math.min(total,matching|0));sample=Math.max(0,Math.min(total,sample|0));let miss=1;for(let k=0;k<sample;k++)miss*=Math.max(0,total-matching-k)/(total-k);return 1-miss;}
// Forecast two future turns using public board structure and estimated access to cards.
// Own hand identities may be used only for the acting player. Rival hands are sizes.
// Exact hypergeometric tail: probability of at least k cards in an unknown sample.
function atLeast(total,matching,sample,k){total=Math.max(0,total|0);matching=Math.max(0,Math.min(total,matching|0));sample=Math.max(0,Math.min(total,sample|0));if(k<=0)return 1;if(k>Math.min(sample,matching))return 0;if(k===1)return atLeastOne(total,matching,sample);let dp=[1];for(let n=0;n<sample;n++){const next=Array(n+2).fill(0);for(let j=0;j<dp.length;j++){const yes=Math.max(0,Math.min(1,(matching-j)/(total-n)));next[j]+=dp[j]*(1-yes);next[j+1]+=dp[j]*yes;}dp=next;}return Math.min(1,dp.slice(k).reduce((a,b)=>a+b,0));}
// Assess a repeated issue using the number of matching repairs actually needed.
// A held classification cures the whole issue family, while Helpdesk clears one node.
function repairChance(core,t,issues,hand,knowledge,pool,sample,affectedNodes=1){
 const repair={hacked:'secured',outage:'powered',newhire:'trained'}[t],role=core.CLASS_BLOCKS[t];
 const count=x=>hand.filter(c=>c===x).length;
 const unseen=x=>knowledge?knowledge[x]?.unseen||0:core.DECK_COUNTS[x]||0;
 if(count(role)||count('helpdesk')>=affectedNodes||count(repair)>=issues)return .88;
 const needed=Math.max(1,issues-count(repair));
 const direct=atLeast(pool,unseen(repair),sample,needed);
 const classP=atLeastOne(pool,unseen(role),sample);
 const help=atLeast(pool,unseen('helpdesk'),sample,Math.max(1,affectedNodes-count('helpdesk')));
 // Lower-bound union estimate: alternatives overlap and cannot be added as independent events.
 return .8*Math.max(direct,classP,help);
}
function forecast(core,p,{own=false,knowledge=null,pool=0,opponentSamples=6,level=4}={}){
 const nodes=p.equipment, hand=own?p.hand:[], held=t=>hand.includes(t), handSize=own?0:p.hand.length;
 const probability=(types,sample)=>{const matching=types.reduce((n,t)=>n+(knowledge?knowledge[t]?.unseen||0:core.DECK_COUNTS[t]||0),0);return atLeastOne(knowledge?pool:143,matching,sample);};
 const role=t=>core.ownsClassification(p,t), attacks=Object.keys(core.CLASS_BLOCKS).filter(t=>!role(core.CLASS_BLOCKS[t]));
 const branches=new Map();let online=0, recoverable=0, potential=0;
 const repairs={hacked:'secured',outage:'powered',newhire:'trained'};
 for(const n of nodes){if(n.type!=='computer')continue;let x=n,root=null,issues=[],issueNodes=[],seen=new Set();while(x&&!seen.has(x.id)){seen.add(x.id);issues.push(...x.issues);if(x.issues.length)issueNodes.push(x.issues);if(x.type==='switch'){root=x.id;break;}x=nodes.find(y=>y.id===x.parent);}
  if(root===null){potential+=.18;continue;}
  if(!issues.length){online++;branches.set(root,(branches.get(root)||0)+1);continue;}
  const unique=[...new Set(issues)];let chance=1;for(const t of unique){const types=[repairs[t],'helpdesk',core.CLASS_BLOCKS[t]].filter(Boolean);const repeats=issues.filter(x=>x===t).length;
   if(repeats===1){chance*=own&&types.some(held)?.88:probability(types,own?4:handSize+3)*.8;continue;}
   chance*=repairChance(core,t,repeats,hand,knowledge,knowledge?pool:143,own?4:handSize+3,issueNodes.filter(xs=>xs.includes(t)).length);}
  recoverable+=chance;
 }
 const switches=nodes.filter(n=>n.type==='switch'&&core.online(p,n)).length;
 const free=nodes.filter(n=>core.isCable(n.type)&&core.online(p,n)).reduce((a,n)=>a+Math.max(0,core.capacity(n.type)-nodes.filter(x=>x.parent===n.id).length),0);
 const pcChance=own&&held('computer')?1:probability(['computer'],own?4:handSize+3);
 const growth=Math.min(free,2)*pcChance*.7+(switches&&free===0?probability(['cable2','cable3'],own?4:handSize+3)*.35:0);
 const risk=probability(attacks,opponentSamples)*Math.max(0,...branches.values());
 // Defensive roles prevent whole attack families; spare branches reduce worst-case loss.
 return {online,recoverable,growth,potential,risk,expected:online+recoverable+growth+potential-risk*(level===5?.46:.34)};
}
// Smooth urgency signal for the next turn, including likely repairs and growth.
// This is a bounded heuristic, not a claim of an exact win probability.
function finishPressure(score,rate,forecast,target){
 const gap=target-score-rate;
 if(gap<=0)return 1;
 const upside=Math.max(0,forecast.recoverable+forecast.growth);
 return Math.max(0,Math.min(.95,(upside+.65-gap)/(upside+.65)));
}
function futureScenarios(score,rate,f,target){
 const normal=Math.max(0,rate+f.recoverable*.5+f.growth*.6),stress=Math.max(0,rate-f.risk),recovery=Math.max(0,rate+f.recoverable+f.growth);
 const outcomes=[{income:stress,weight:.25},{income:normal,weight:.5},{income:recovery,weight:.25}];
 const nextWin=outcomes.reduce((n,x)=>n+x.weight*Number(score+x.income>=target),0);
 const twoTurn=outcomes.reduce((n,x)=>n+x.weight*Number(score+x.income+normal>=target),0);
 return {nextWin,twoTurn,expected:outcomes.reduce((n,x)=>n+x.weight*x.income,0)};
}
const api={profiles,profile,atLeastOne,atLeast,repairChance,forecast,finishPressure,futureScenarios};root.WiredAIBalance=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
