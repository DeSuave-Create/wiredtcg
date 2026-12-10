/* Match-local directional corporate relationships. */
(function(root){'use strict';
 const clamp=n=>Math.max(-100,Math.min(100,n));
 const levels=n=>n>=60?'Trusted Partner':n>=20?'Friendly':n>=-19?'Neutral':n>=-59?'Distrusted':'Blacklisted';
 const data=g=>g._reputation||(g._reputation={pairs:{},notices:[],trades:{}});
 const pair=(g,actor,observer)=>data(g).pairs[actor+':'+observer]||(data(g).pairs[actor+':'+observer]={score:0,offers:{},requests:0,helped:0,refused:0,restrictions:0});
 const score=(g,a,b)=>pair(g,a,b).score;
 function add(g,a,b,n,reason){if(a===b)return;const p=pair(g,a,b),before=p.score;p.score=clamp(before+n);const delta=p.score-before;if(delta&&a===0){const item={partner:g.players[b].name,delta,reason,score:p.score};data(g).notices.push(item);if(data(g).notices.length>40)data(g).notices.shift();}return delta;}
 const cardValues={switch:8,cable3:7,cable2:6,computer:7,hacked:9,secured:7,audit:8,hunter:7,seal:11,facilities:7,fieldtech:8,supervisor:7,security:7,helpdesk:6,trained:5,powered:5,newhire:6,outage:7};
 const value=types=>types.reduce((n,t)=>n+(root.WiredV098Features?.cardValue(t)||cardValues[t]||6),0);
 function attempt(g,a,b,given,asked){const p=pair(g,a,b),key=[...asked].sort().join(',')||'gift',v=value(given),old=p.offers[key];
  if(!old||g.turn-old.turn>g.players.length*2||v>old.best){p.offers[key]={turn:g.turn,best:Math.max(v,old?.best||0),count:1};return;}
  old.turn=g.turn;old.count++;const n=old.count===2?-5:old.count===3?-15:-20;add(g,a,b,n,'Repeated trade attempts');if(old.count>=4)p.restrictions=Math.max(p.restrictions,1);}
 function factor(g,a,b){const p=pair(g,a,b),strength=[0,.55,.75,1,1.15,1.3][g.difficulty||3];return Math.max(.15,Math.min(1.2,1+p.score/145*strength-(p.restrictions?.18:0)));}
 function threshold(g,a,b){const n=Math.max(.82,Math.min(1.65,1+(1-factor(g,a,b))*.65));return g.difficulty>=4&&g.players[a].score+g.mining(g.players[a])>=25?Math.max(1,n):n;}
 function trade(g,a,b,given,asked){if(!given.length||!asked.length)return;const key=[Math.min(a,b),Math.max(a,b),[...given,...asked].sort().join(',')].join(':');const d=data(g);if(d.trades[key]!==undefined&&g.round-d.trades[key]<3)return;d.trades[key]=g.round;const av=value(given),bv=value(asked);if(av>=bv*.8&&bv>=av*.8){add(g,a,b,Math.min(av,bv)>=7?8:5,'Completed fair trade');add(g,b,a,Math.min(av,bv)>=7?8:5,'Completed fair trade');}else if(av>bv*1.25)add(g,a,b,12,'Generous trade');else if(bv>av*1.25)add(g,b,a,12,'Generous trade');}
 function request(g,a,b){const p=pair(g,a,b);p.requests++;if(p.requests>=3&&p.requests>p.helped+1&&p.refused>0)add(g,a,b,-10,'Repeated requests without reciprocating');}
 function assist(g,a,b,paid,success,bonus){const p=pair(g,a,b);p.helped++;add(g,a,b,success?(paid?13:15):5,success?(paid?'Honored assistance agreement':'Provided Audit assistance'):'Assistance was countered');if(success&&bonus)add(g,a,b,10,'Stopped imminent victory');}
 function refusal(g,a,b){pair(g,a,b).refused++;add(g,a,b,-3,'Declined available Audit assistance');}
 root.WiredReputation={score,levels,add,attempt,factor,threshold,trade,request,assist,refusal,notices:g=>data(g).notices,pair};
 if(typeof module!=="undefined"&&module.exports)module.exports=root.WiredReputation;
})(typeof window!=='undefined'?window:globalThis);
