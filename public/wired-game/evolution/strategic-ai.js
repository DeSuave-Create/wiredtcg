/* WIRED Strategic AI v1.0 — deterministic, legal-action beam planner.
 * Does not inspect the human hand, draw pile order, or secret state.
 * Independent of the DOM; usable in Node regression tests and the browser.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WiredStrategy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const equipment = new Set(['switch','cable2','cable3','computer']);
  const classes = new Set(['fieldtech','security','facilities','supervisor']);
  const attacks = { hacked:'security',outage:'facilities',newhire:'supervisor' };
  const repairs = { secured:'hacked',powered:'outage',trained:'newhire' };
  const capacity = t => t==='cable2'?2:t==='cable3'?3:0;
  const find = (p,id) => p.equipment.find(n=>n.id===id);
  const has = (p,t) => p.classes.some(c=>c.type===t);
  const clone = s => JSON.parse(JSON.stringify(s));
  const eligibleParent = (p,t,n,exclude) => {
    if(t==='computer') return capacity(n.type)>0 && p.equipment.filter(x=>x.type==='computer'&&x.parent===n.id&&x.id!==exclude).length<capacity(n.type);
    return (t==='cable2'||t==='cable3') && n.type==='switch';
  };
  const isOnline = (p,n,seen=new Set()) => {
    if(!n||n.issues.length||seen.has(n.id)) return false;
    if(n.type==='switch')return true;
    const par=find(p,n.parent);
    if(!par || !eligibleParent(p,n.type,par,n.id))return false;
    seen.add(n.id);return isOnline(p,par,seen);
  };
  const income = p => p.equipment.filter(n=>n.type==='computer'&&isOnline(p,n)).length;
  const minTurns = (score, rate, target=25) => score>=target?0:rate?Math.ceil((target-score)/rate):30;
  const rate=(s,i)=>typeof WiredDynamic!=="undefined"?WiredDynamic.projected(s,i,income(s.players[i])):income(s.players[i]);
  function freeAuto(p,newNode) {
    const connected=[];
    // Placement may complete a path without spending additional moves.
    if(newNode.type==='switch') {
      for(const c of p.equipment.filter(n=>capacity(n.type)&&n.parent===null)) {c.parent=newNode.id;connected.push(c.id);}
    }
    if(capacity(newNode.type)){
      if(newNode.parent===null){const parent=p.equipment.find(x=>x.type==='switch'&&!x.issues.length);if(parent){newNode.parent=parent.id;connected.push(newNode.id);}}
      for(const pc of p.equipment.filter(n=>n.type==='computer'&&n.parent===null).slice(0,capacity(newNode.type))){pc.parent=newNode.id;connected.push(pc.id);}
    }
    if(newNode.type==='computer'&&newNode.parent===null){
      const parent=p.equipment.find(n=>capacity(n.type)&&eligibleParent(p,'computer',n));
      if(parent){newNode.parent=parent.id;connected.push(newNode.id);}
    }
    return connected;
  }
  function fieldBonusRemaining(p){return Math.max(0,p.classes.filter(c=>c.type==='fieldtech').length-Number(p.fieldUsed||0));}
  function options(s,level=2){
    const p=s.players[1],enemy=s.players[0],out=[],hand=p.hand;
    const add=a=>out.push(a);
    for(let i=0;i<hand.length;i++){
      const t=hand[i],equipMove=s.moves>0||(fieldBonusRemaining(p)>0);
      if(equipment.has(t)){
        if(!equipMove)continue;
        if(t==='switch')add({kind:'place',i,t,parent:null});
        else {
          add({kind:'place',i,t,parent:null});
          for(const par of p.equipment.filter(n=>eligibleParent(p,t,n)))add({kind:'place',i,t,parent:par.id});
        }
        continue;
      }
      if(s.moves<=0)continue;
      if(classes.has(t)){
        if(!has(p,t)||(level>=4&&p.classes.length<2&&(t==='fieldtech'||s.dynamic?.settings?.pairProtection!==false))){
          if(p.classes.length<2)add({kind:'class',i,t,replace:null});
          else for(const c of p.classes)add({kind:'class',i,t,replace:c.id});
        }
      }else if(t==='audit'){
        if(enemy.equipment.some(n=>n.type==='computer'))add({kind:'audit',i,t});
      }else if(t==='hunter'||t==='seal'){
        for(const c of enemy.classes)if(!c.contracted&&(s.dynamic?.settings?.pairProtection===false||enemy.classes.filter(x=>x.type===c.type).length<2))add({kind:'hunt',i,t,node:c.id});
      }else if(attacks[t]){
        if(has(enemy,attacks[t]))continue;
        for(const n of enemy.equipment){
          if(window.EvoLeader?.protectedNode(enemy,n,t,s.evoLeader))continue;
          // An already disabled node earns no additional denial. Skip unless
          // the attacker has exhausted all currently functioning targets;
          // then a second issue may serve as insurance against a repair.
          const functioningTargets=enemy.equipment.some(x=>isOnline(enemy,x));
          if(n.issues.length>0 && functioningTargets)continue;
          add({kind:'attack',i,t,node:n.id});
        }
      }else if(t==='helpdesk'||repairs[t]){
        for(const n of p.equipment)if(t==='helpdesk'?n.issues.length:n.issues.includes(repairs[t]))add({kind:'repair',i,t,node:n.id});
      }
    }
    if(s.moves>0||(fieldBonusRemaining(p)>0)){
      for(const n of p.equipment.filter(x=>x.type!=='switch')){
        for(const par of p.equipment){
          if(par.id===n.id||par.id===n.parent||!eligibleParent(p,n.type,par,n.id))continue;
          // Moving parent onto a descendant must not create a cycle.
          let ancestor=par,cyclic=false;
          for(let j=0;j<100&&ancestor;j++){if(ancestor.id===n.id){cyclic=true;break;}ancestor=find(p,ancestor.parent);}
          if(!cyclic)add({kind:'move',from:n.id,to:par.id});
        }
      }
    }
    return out;
  }
  function apply(s,a){
    const n=clone(s),p=n.players[1],enemy=n.players[0];
    const isEquip=a.kind==='place'||a.kind==='move';
    if(isEquip&&fieldBonusRemaining(p)>0)p.fieldUsed=Number(p.fieldUsed||0)+1;
    else if(n.moves>0)n.moves--;
    else return null;
    if(a.kind==='move'){const node=find(p,a.from);if(!node)return null;node.parent=a.to;return n;}
    if(a.i<0||a.i>=p.hand.length||p.hand[a.i]!==a.t)return null;
    p.hand.splice(a.i,1);
    if(a.kind==='place'){
      let newId=n.nextId++;
      const node={id:newId,type:a.t,parent:a.parent,issues:[]};
      p.equipment.push(node);freeAuto(p,node);
    }else if(a.kind==='attack'){
      const target=find(enemy,a.node);if(!target)return null;target.issues.push(a.t);
    }else if(a.kind==='repair'){
      const target=find(p,a.node);if(!target)return null;
      if(a.t==='helpdesk')target.issues=[];
      else {const idx=target.issues.indexOf(repairs[a.t]);if(idx<0)return null;target.issues.splice(idx,1);}
    }else if(a.kind==='class'){
      if(a.replace){const idx=p.classes.findIndex(c=>c.id===a.replace);if(idx>=0)p.classes.splice(idx,1);}
      p.classes.push({id:n.nextId++,type:a.t});
      if(['security','facilities','supervisor'].includes(a.t)){
        const debuff={security:'hacked',facilities:'outage',supervisor:'newhire'}[a.t];
        for(const e of p.equipment)e.issues=e.issues.filter(x=>x!==debuff);
      }
    }else if(a.kind==='audit'){
      const total=enemy.equipment.filter(x=>x.type==='computer').length;
      const count=Math.ceil(total/2);
      // Probabilistic counter estimate belongs in evaluation; approximate success as a fractional gain.
      const computers=enemy.equipment.filter(x=>x.type==='computer').sort((x,y)=>Number(isOnline(enemy,y))-Number(isOnline(enemy,x))).slice(0,count);
      const chosen=new Set(computers.map(x=>x.id));enemy.equipment=enemy.equipment.filter(x=>!chosen.has(x.id));
      n.uncertainAudit=(n.uncertainAudit||0)+1;
      n.auditReplay=(n.auditReplay||0)+Math.min(computers.filter(x=>isOnline(s.players[0],x)).length,3+enemy.classes.filter(c=>c.type==='fieldtech').length);
    }else if(a.kind==='hunt'){
      const idx=enemy.classes.findIndex(c=>c.id===a.node);if(idx<0)return null;
      const stolen=enemy.classes.splice(idx,1)[0];
      const actions=globalThis.WiredSharedActions;
      const core=globalThis.WiredSharedCore;
      const decision=actions?actions.huntDecision(p,stolen):null;
      if(!decision||decision.decision==='recruit'){
        if(decision?.replaceId!=null)p.classes=p.classes.filter(c=>c.id!==decision.replaceId);
        else if(p.classes.length>=2){p.classes.sort((x,y)=>classValue(x.type)-classValue(y.type));p.classes.shift();}
        p.classes.push({...stolen,id:n.nextId++});
        if(core)core.cureClassification(p,stolen.type);
      }
      n.uncertainHunter=(n.uncertainHunter||0)+(a.t==='seal'?0:1);
    }
    return n;
  }
  const classValue=t=>({fieldtech:5,security:4.2,facilities:4.0,supervisor:3.8})[t]||2;
  function value(s){
    const a=s.players[1],b=s.players[0],ar=rate(s,1),br=rate(s,0);
    if(a.score+ar>=(s.target||25))return 10000+ar;
    // Tempo weighting: income is worth repeated future turns, not just next turn.
    let v=ar*9.2-br*6.7;
    v-=minTurns(a.score,ar,s.target)*0.55;
    v+=minTurns(b.score,br,s.target)*0.32;
    if(b.score+br>=(s.target||25))v-=160;
    // Future infrastructure can be worth a turn even if today's output is zero.
    const switches=a.equipment.filter(x=>x.type==='switch'&&!x.issues.length).length;
    const cables=a.equipment.filter(x=>capacity(x.type)>0&&isOnline(a,x));
    const openings=cables.reduce((sum,c)=>sum+capacity(c.type)-a.equipment.filter(x=>x.type==='computer'&&x.parent===c.id).length,0);
    const floatingPc=a.equipment.filter(x=>x.type==='computer'&&!isOnline(a,x)).length;
    v+=Math.min(switches,2)*1.6+Math.min(openings,5)*0.8+Math.min(floatingPc,3)*0.4;
    v+=a.classes.reduce((sum,c)=>sum+classValue(c.type),0)*0.5;
    v-=b.classes.reduce((sum,c)=>sum+classValue(c.type),0)*0.30;
    // Attack diversity: the first debuff on productive equipment denies Bitcoin;
    // further debuffs on the same disabled target cannot deny more income.
    // Distinct disrupted nodes give a modest strategic reward, while repeatedly
    // stacking issues on one target incurs a real opportunity cost. Stacking stays
    // legal and can still win when the opponent is about to recover that node.
    const hitNodes=b.equipment.filter(x=>x.issues.length>0);
    const excessDebuffs=hitNodes.reduce((sum,x)=>sum+Math.max(0,x.issues.length-1),0);
    v+=Math.min(hitNodes.length,5)*0.35;
    v-=excessDebuffs*3.8;
    v-=a.equipment.reduce((sum,x)=>sum+x.issues.length,0)*0.25;
    v-=(s.uncertainAudit||0)*3.5+(s.uncertainHunter||0)*2.8;
    return v;
  }
  function key(s){return JSON.stringify([s.players[1].equipment,s.players[0].equipment,s.players[1].classes,s.players[0].classes,s.players[1].hand.slice().sort(),s.moves,s.players[1].fieldUsed,s.uncertainAudit,s.uncertainHunter,s.auditReplay]);}
  function decide(state,beamWidth=14,maxDepth=4,level=2){
    const s={players:clone(state.players),moves:state.moves,nextId:state.nextId,target:state.target,dynamic:state.dynamic};
    const evaluate=q=>{
      let v=value(q);const a=q.players[1],b=q.players[0];if(level<3)return v;
      v+=income(a)*(level===5?18:level===4?4:2);
      if(level>=4)v-=(q.auditReplay||0)*(level===5?3:2);
      if(b.score+rate(q,0)>=(q.target||25)&&a.score+rate(q,1)<(q.target||25))v-=35;
      if(level>=4){
        const branch=new Map();for(const n of a.equipment){if(n.type!=='computer'||!isOnline(a,n))continue;let x=n;while(x){branch.set(x.id,(branch.get(x.id)||0)+1);x=find(a,x.parent);}}
        const vulnerability=Object.values(attacks).filter(t=>!has(a,t)).length/3;
        v-=Math.max(0,...branch.values())*vulnerability*(level===5?2.5:2);
        const free=a.equipment.filter(n=>capacity(n.type)&&isOnline(a,n)).reduce((sum,n)=>sum+Math.max(0,capacity(n.type)-a.equipment.filter(x=>x.parent===n.id).length),0);
        v+=Math.min(4,free)*1.4;
        const balance=globalThis.WiredAIBalance,core=globalThis.WiredSharedCore;
        if(balance&&core&&a.score+rate(q,1)<(q.target||25)){
          const opts={level,knowledge:level===5?state.cardKnowledge:null,pool:state.hiddenPool};
          const af=balance.forecast(core,a,{...opts,own:true,opponentSamples:state.rivalHandSize||0});
          const bf=balance.forecast(core,{...b,hand:{length:state.rivalHandSize||0}},{...opts,opponentSamples:a.hand.length});
          v+=(af.expected*(level===5?16:7)-income(a)*(level===5?7:3))-bf.expected*(level===5?7:4);
          v+=a.classes.filter(c=>c.type==='fieldtech').length*(level===5?9:6);
          if(level===5){v+=balance.finishPressure(a.score+rate(q,1),rate(q,1),af,q.target||25)*12;v-=balance.finishPressure(b.score,rate(q,0),bf,q.target||25)*25;const own=balance.futureScenarios(a.score+rate(q,1),rate(q,1),af,q.target||25),rival=balance.futureScenarios(b.score,rate(q,0),bf,q.target||25);v+=own.nextWin*6+own.twoTurn*3-rival.nextWin*8-rival.twoTurn*3;}
        }
        for(const t of ['secured','hacked','seal','helpdesk'])if(a.hand.includes(t))v+=0.7;
      }
      if(level>=4&&typeof WiredDynamic!=="undefined"&&(level===5||q.dynamic?.settings?.mode==='adaptive'))v+=WiredDynamic.strategicImpact(q,1);
      if(level===5&&state.cardKnowledge){const k=state.cardKnowledge,prob=t=>{const balance=globalThis.WiredAIBalance;return balance&&state.hiddenPool!=null?balance.atLeastOne(state.hiddenPool,k[t]?.unseen||0,state.rivalHandSize||0):k[t]?.probability||0;};
        v+=income(a)*(1-(k.computer?.probability||0))*1.5;
        v-=(q.uncertainHunter||0)*(prob('hunter')+prob('seal'))*9;
        const backup=a.hand.filter(t=>t==='secured').length;
        v-=(q.uncertainAudit||0)*(globalThis.WiredAIBalance?.atLeast(state.hiddenPool,k.hacked?.unseen||0,state.rivalHandSize||0,backup+1)??prob('hacked'))*12;
      }
      return v;
    };
    let frontier=[{state:s,seq:[],value:evaluate(s)}],best=frontier[0];
    for(let depth=0;depth<maxDepth;depth++){
      const next=[];
      for(const item of frontier){
        const candidates=options(item.state,level);
        const tried=new Set();
        for(const action of candidates){
          const signature=JSON.stringify([action.kind,action.t,action.parent,action.replace,action.node,action.from,action.to]);
          if(tried.has(signature))continue;tried.add(signature);
          const after=apply(item.state,action);if(!after)continue;
          const seq=[...item.seq,action];
          const score=evaluate(after)+seq.length*0.05;
          next.push({state:after,seq,value:score});
        }
      }
      if(!next.length)break;
      next.sort((x,y)=>y.value-x.value);
      const unique=new Map();
      for(const entry of next){const k=key(entry.state);if(!unique.has(k))unique.set(k,entry);if(unique.size>=beamWidth)break;}
      frontier=[...unique.values()];
      if(frontier[0]&&frontier[0].value>best.value+0.02)best=frontier[0];
    }
    return {action:best.seq[0]||null,plan:best.seq,score:best.value,scenarios:frontier.length};
  }
  function publicSnapshot(g,nextId){return {players:g.players.map(p=>({score:p.score,equipment:p.equipment,classes:p.classes,hand:[],fieldUsed:p.fieldUsed})).map((p,i)=>i===1?{...p,hand:g.players[1].hand.slice()}:p),moves:g.moves,evoLeader:g.evoLeader,nextId,target:g.dynamic?.target||25,hiddenPool:g.deck.length+g.players[0].hand.length,rivalHandSize:g.players[0].hand.length,dynamic:g.dynamic?{modifiers:g.dynamic.modifiers,crash:g.dynamic.crash,settings:g.dynamic.settings,fired:g.dynamic.fired,queue:g.dynamic.queue,audits:g.dynamic.audits,contract:g.dynamic.contract}:null};}
  return {decide,options,apply,value,income,isOnline,freeAuto,publicSnapshot};
});
