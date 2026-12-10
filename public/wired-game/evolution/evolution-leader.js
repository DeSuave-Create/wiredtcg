/* Evolution-only leader lifecycle. The original standalone Solo rules are unchanged. */
(()=>{
'use strict';
const query=new URLSearchParams(location.search);
if(!query.has('evolution'))return;
const li=Math.max(0,Math.min(4,Number(query.get('leader'))||0));
const state=()=>typeof g!=='undefined'?g?.evoLeader:null;
const offense=new Set(['hacked','outage','newhire','audit','hunter','seal']);
const specialty=(type,kind)=>type===kind||(kind==='cabling'&&['cable2','cable3'].includes(type));
function protectedNode(p,n,t,a=state()){
 if(!a||!n)return false;
 if(a.index===0&&t==='hacked')return true;
 if(a.index===2&&t==='newhire')return (a.certified||[]).includes(n.id);
 if(a.index===3&&t==='outage'){
  let cur=n,seen=new Set();while(cur&&!seen.has(cur.id)){if(cur.id===a.branch)return true;seen.add(cur.id);cur=p.equipment.find(x=>x.id===cur.parent);}
 }
 return false;
}
function modal(title,body,choices,done){
 const dialog=document.createElement('dialog');dialog.className='evo-opening-choice';
 const heading=document.createElement('h2');heading.textContent=title;dialog.append(heading);
 const desc=document.createElement('p');desc.textContent=body;dialog.append(desc);
 const list=document.createElement('div');list.className='evo-opening-options'+(choices.length===4&&choices.every(c=>c.art)?' classification-options':'');list.style.flexWrap='wrap';dialog.append(list);
 for(const c of choices){const b=document.createElement('button');b.type='button';if(c.art){const img=document.createElement('img');img.src=c.art;img.alt='';b.append(img);}const label=document.createElement('b');label.textContent=c.label;b.append(label);list.append(b);b.onclick=()=>{dialog.close();dialog.remove();done(c.value);};}
 dialog.addEventListener('cancel',e=>e.preventDefault());document.body.append(dialog);dialog.showModal();
}
function open(resume){
 if(!g)return;const leader=window.WiredEvolutionCharacters.leaders[li];
 g.evoOpening=true;g.evoLeader={index:li,certified:[],branch:null,specialty:null,workTurn:null,bonusTurn:null,certTurn:null,branchTurn:null,firstWork:true};
 const a=state();const finish=choice=>{
  if(li===1){g.players[0].classes.push({id:id(),type:choice,contracted:true});onHire(choice,g.players[0]);msg('Lifetime Contract: '+d(choice).label);}
  if(li===4)a.specialty=choice;
  g.evoOpening=false;msg(leader.name+' · '+leader.wired.name+' activated.');render();resume();
 };
 let choices=[{label:'Activate & begin',value:null}];
 if(li===1)choices=['security','facilities','supervisor','fieldtech'].map(t=>({label:d(t).label,value:t,art:art(t)}));
 if(li===4)choices=[['switch','Switch'],['cabling','Cabling'],['computer','Computer']].map(([value,label])=>({value,label,art:art(value==='cabling'?'cable2':value)}));
 modal(leader.name+' · '+leader.wired.name,leader.wired.effect,choices,finish);
}
function active(){return !!state()&&g.player===0&&!g.ended&&!g.evoOpening&&!g.audit&&!g.hunter&&!g.dynamic?.pending&&!pendingSoloDraw&&!autoStep;}
function forbidden(type){const a=state();if(!a||!type)return false;return (a.index===2&&type==='newhire')||(a.index===3&&type==='outage')||(a.index===4&&a.workTurn===g.turn&&offense.has(type));}
function blockedAI(action){const a=state(),p=g.players[0];return !!a&&((action.kind==='attack'&&protectedNode(p,equip(p,action.node),action.t||g.players[1].hand[action.i],a))||(action.kind==='hunt'&&p.classes.some(c=>c.id===action.node&&c.contracted)));}
function bonus(p){const a=state();return a?.index===4&&p===g.players[0]&&g.player===0&&a.workTurn===g.turn&&a.bonusTurn!==g.turn?1:0;}
function eligibleBonus(type){return !!bonus(g.players[0])&&specialty(type,state().specialty);}
function spendBonus(isEquipment){if(!isEquipment||!eligibleBonus(selection?.type)||selection?.mode?.startsWith('relocate'))return false;state().bonusTurn=g.turn;return true;}
function chooseTarget(){const a=state(),p=g.players[0];if(!active())return;
 const cert=a.index===2;const list=p.equipment.filter(n=>cert?!a.certified.includes(n.id):n.type==='switch');
 if(!list.length)return;
 modal(cert?'Certify equipment':'Protect Switch branch',cert?'Select one device to prevent future New Hire attacks.':'Select a Switch to protect it and its connected branch from Power Outage.',list.map(n=>({label:d(n.type).label+' #'+n.id,art:art(n.type),value:n.id})),value=>{if(cert){a.certified.push(value);a.certTurn=g.turn;const node=equip(p,value);if(node){const removed=node.issues.filter(x=>x==='newhire');node.issues=node.issues.filter(x=>x!=='newhire');g.discard.push(...removed);}}else{a.branch=value;a.branchTurn=g.turn;}msg((cert?'Certified equipment #':'Protected Switch #')+value);render();});
}
function refresh(){const a=state();if(!a)return;
 // First eligible personal turn starts in Work Order mode; later turns are optional.
 if(a.index===4&&g.player===0&&!g.evoOpening&&a.firstWork){a.firstWork=false;a.workTurn=g.turn;}
 const strip=document.querySelector('.evo-ability-inner');if(!strip){if(!g.ended&&!g.evoOpening)requestAnimationFrame(()=>{if(document.querySelector('.evo-ability-inner'))refresh()});return;}
 let b=strip.querySelector('.evo-leader-action');if(!b){b=document.createElement('button');b.type='button';b.className='evo-leader-action';strip.append(b);}
 b.hidden=![2,3,4].includes(a.index);if(b.hidden)return;
 const p=g.players[0];
 if(a.index===2){b.textContent=a.certTurn===g.turn?'Certification used':'Certify equipment';b.disabled=!active()||a.certTurn===g.turn||!p.equipment.some(n=>!a.certified.includes(n.id));b.onclick=chooseTarget;}
 if(a.index===3){b.textContent=a.branch===null?'Protect Switch':'Protected Switch #'+a.branch;b.disabled=!active()||a.branchTurn===g.turn||!p.equipment.some(n=>n.type==='switch');b.onclick=chooseTarget;}
 if(a.index===4){b.textContent=a.workTurn===g.turn?'Work Order · '+a.specialty+(a.bonusTurn===g.turn?' (used)':' +1'):'Activate Work Order';b.disabled=!active()||a.workTurn===g.turn||g.moves!==3||p.fieldUsed>0;b.onclick=()=>{if(!active()||g.moves!==3||p.fieldUsed>0)return;a.workTurn=g.turn;selection=null;render();};}
}
window.EvoLeader={open,protectedNode,forbidden,blockedAI,bonus,eligibleBonus,spendBonus,refresh};
})();
