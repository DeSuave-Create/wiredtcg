/* WIRED v0.80 shared gameplay kernel.
 * Source of truth: the existing Solo connectivity and cable-capacity rules.
 * Pure functions; no UI, DOM, timers, animation, or player-count assumptions.
 * Both Solo and FFA call this SAME implementation.
 */
(function(root,factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.WiredSharedCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const CLASS_BLOCKS=Object.freeze({hacked:'security',outage:'facilities',newhire:'supervisor'});
 const CLASS_CURES=Object.freeze({security:'hacked',facilities:'outage',supervisor:'newhire'});
 const REPAIR_ISSUES=Object.freeze({secured:'hacked',powered:'outage',trained:'newhire'});
 const DECK_COUNTS=Object.freeze({cable2:16,cable3:8,audit:4,computer:32,facilities:2,fieldtech:2,hacked:9,hunter:6,seal:1,helpdesk:4,newhire:7,powered:7,outage:7,secured:9,security:2,supervisor:2,switch:18,trained:7});
 // Both game modes resolve the same alternating response sequence.
 // Number of counters excludes the initiating AUDIT or HEAD HUNTER card.
 function counterSucceeded(counterCount){return counterCount%2===0;}
 function nextAuditCounter(counterCount){return counterCount%2===0?'hacked':'secured';}
 function auditReturnCount(computers){return Math.ceil(computers/2);}
 function capacity(type){return type==='cable2'?2:type==='cable3'?3:0;}
 function isCable(type){return typeof type==='string'&&type.startsWith('cable');}
 function ownsClassification(p,type){return !!p&&p.classes.some(c=>c.type===type);}
 function blockedByClassification(p,attack){const role=CLASS_BLOCKS[attack];return role&&ownsClassification(p,role)?role:null;}
 // Matches Solo's online() traversal, including upstream issues and loop guard.
 function online(p,node,seen=new Set()){
  if(!p||!node||node.issues.length||seen.has(node.id))return false;
  if(node.type==='switch')return true;
  if(node.parent===null)return false;
  const parent=p.equipment.find(e=>e.id===node.parent);
  if(!parent)return false;
  const valid=node.type==='computer'?isCable(parent.type):isCable(node.type)&&parent.type==='switch';
  if(!valid)return false;
  seen.add(node.id);return online(p,parent,seen);
 }
 function mining(p){return p.equipment.filter(n=>n.type==='computer'&&online(p,n)).length;}
 function fieldBonus(p){return Math.max(0,p.classes.filter(c=>c.type==='fieldtech').length-Number(p.fieldUsed||0));}
 function parentOK(p,child,parent,exclude=null){
  if(!p||!child||!parent)return false;
  if(isCable(child.type))return parent.type==='switch';
  if(child.type==='computer')return isCable(parent.type)&&p.equipment.filter(n=>n.type==='computer'&&n.parent===parent.id&&n.id!==exclude).length<capacity(parent.type);
  return false;
 }
 function cureClassification(p,type){
  const issue=CLASS_CURES[type];if(!issue)return [];
  const removed=[];
  for(const card of p.equipment){const kept=[];for(const active of card.issues){if(active===issue)removed.push(active);else kept.push(active)}card.issues=kept;}
  return removed;
 }
 function shuffle(cards,rng=Math.random){
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}return cards;
 }
 function makeDeck(rng=Math.random){return shuffle(Object.entries(DECK_COUNTS).flatMap(([type,count])=>Array(count).fill(type)),rng);}
 return Object.freeze({counterSucceeded,nextAuditCounter,auditReturnCount,DECK_COUNTS,CLASS_BLOCKS,CLASS_CURES,REPAIR_ISSUES,capacity,isCable,ownsClassification,blockedByClassification,online,mining,fieldBonus,parentOK,cureClassification,shuffle,makeDeck});
});
