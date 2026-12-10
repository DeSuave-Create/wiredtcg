/* Shared UI quantities: arrays preserve duplicates; authority remains in the existing engine. */
(function(root){'use strict';
 const LIMIT=6;
 const count=(cards,type)=>cards.filter(x=>x===type).length;
 function adjust(cards,type,delta){const next=[...cards];if(delta===1&&next.length<LIMIT)next.push(type);else if(delta===-1){const i=next.lastIndexOf(type);if(i>=0)next.splice(i,1);}return next;}
 const GROUPS=[['Equipment',['switch','cable2','cable3','computer']],['Attack',['hacked','outage','newhire']],['Resolutions',['secured','powered','trained','helpdesk']],['Classification',['security','facilities','supervisor','fieldtech']],['Event Cards',['audit','hunter','seal']]];
 function grouped(types,render){const entries=types.map((type,index)=>({type,index}));return GROUPS.concat([['Other',entries.filter(e=>!GROUPS.some(g=>g[1].includes(e.type))).map(e=>e.type)]]).map(([label,keys])=>{const group=entries.filter(e=>keys.includes(e.type));return group.length?`<div class="wired-trade-category">${label}</div>`+group.map(e=>render(e.type,e.index)).join(''):'';}).join('');}
 const api={LIMIT,count,adjust,grouped};if(typeof module==='object'&&module.exports)module.exports=api;else root.WiredTradeQuantities=api;
})(globalThis);
