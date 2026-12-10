/* WIRED v0.81 Shared Action and Event Rules — gameplay only, no DOM.
 * Used by the actual Solo runtime and by FFA (human and all AI seats).
 * Never consumes a card or move: mode-specific turn drivers do so ONLY after ok.
 */
(function(root,factory){
 const core=typeof module!=='undefined'&&module.exports?require('./wired-shared-core.js'):root.WiredSharedCore;
 const api=factory(core);
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.WiredSharedActions=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(core){
 'use strict';
 if(!core)throw new Error('WIRED shared core unavailable');
 const attacks=Object.freeze(['hacked','outage','newhire']);
 const repairs=Object.freeze({secured:'hacked',powered:'outage',trained:'newhire'});
 function attack(owner,node,attackType){
  if(!attacks.includes(attackType))return {ok:false,error:'Invalid attack'};
  if(!owner||!node||!owner.equipment.includes(node))return {ok:false,error:'Invalid target'};
  const blocker=core.blockedByClassification(owner,attackType);
  if(blocker)return {ok:false,blockedBy:blocker,error:'Protected by Classification'};
  node.issues.push(attackType);
  return {ok:true,added:attackType};
 }
 function repair(owner,node,repairType){
  if(!owner||!node||!owner.equipment.includes(node))return {ok:false,error:'Invalid repair target'};
  const issue=repairs[repairType];
  if(repairType!=='helpdesk'&&!issue)return {ok:false,error:'Unknown repair'};
  if(!node.issues.length||issue&&!node.issues.includes(issue))return {ok:false,error:'No matching issue'};
  const removed=issue?[issue]:node.issues.slice();
  if(issue)node.issues.splice(node.issues.indexOf(issue),1);
  else node.issues=[];
  return {ok:true,removed};
 }
 function eventCounterType(kind,counterCount){
  if(!Number.isInteger(counterCount)||counterCount<0)throw new Error('Invalid counter count');
  if(kind==='audit')return core.nextAuditCounter(counterCount);
  if(kind==='hunter')return 'hunter';
  throw new Error('Unknown event kind');
 }
 function eventSucceeded(kind,counterCount,unblockable=false){
  if(kind!=='audit'&&kind!=='hunter')throw new Error('Unknown event kind');
  if(!Number.isInteger(counterCount)||counterCount<0)throw new Error('Invalid counter count');
  return Boolean(unblockable)||core.counterSucceeded(counterCount);
 }
 function responseChoice(kind,chain,includesInitiator=false){
  const count=chain.length-(includesInitiator?1:0);
  if(count<0)throw new Error('Invalid event chain');
  return {counterCount:count,nextCard:eventCounterType(kind,count),successIfPassed:eventSucceeded(kind,count)};
 }
 function huntDecision(attacker,victim){
  const value={fieldtech:5,security:6,facilities:5,supervisor:5};
  const own=attacker.classes||[];
  if(own.some(c=>c.type===victim.type)&&victim.type!=='fieldtech')return {decision:'discard',replaceId:null};
  if(own.length<2)return {decision:'recruit',replaceId:null};
  const weakest=own.reduce((a,b)=>(value[a.type]||0)<=(value[b.type]||0)?a:b);
  return (value[victim.type]||0)>(value[weakest.type]||0)?{decision:'recruit',replaceId:weakest.id}:{decision:'discard',replaceId:null};
 }
 return Object.freeze({attack,repair,eventCounterType,eventSucceeded,responseChoice,huntDecision});
});
