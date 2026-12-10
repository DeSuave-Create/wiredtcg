/* WIRED TCG 0.99.04 — approved, style-specific AI opponent identities.
   Names are selected once per match, never changed during an ongoing game.
   Gameplay balance, cards, and character art are unaffected. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.WiredAIRosters=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
 const rosters=Object.freeze({
  classic:Object.freeze(['MicroForge AI','PearWorks AI','GigaSearch AI','OpenMind AI','NeuraVision AI']),
  scifi:Object.freeze(['QuantumCore AI','NeuralGrid AI','CyberForge AI','NanoSphere AI','HyperNode AI']),
  tron:Object.freeze(['VECTOR-X','PHOTON-7','GRID.EXE','PULSE-ZERO','LUMEN-IX']),
  space:Object.freeze(['Nova Dominion','Orion Vanguard','Eclipse Syndicate','Celestial Armada','Zenith Republic']),
  fantasy:Object.freeze(['Obsidian Order','Emerald Citadel','Aetherforge Guild','Runebound Legion','Crownspire Empire']),
  astral:Object.freeze(['Aureon Ascendancy','Prismara Nexus','Helion Directorate','Pearlstar Concord','Celestium Vanguard'])
 });
 const normalize=style=>Object.prototype.hasOwnProperty.call(rosters,style)?style:'classic';
 const names=(style,count=5)=>rosters[normalize(style)].slice(0,Math.max(0,Math.min(5,Number(count)||0)));
 const first=style=>rosters[normalize(style)][0];
 const currentStyle=()=>{let s=null;try{s=globalThis.WiredV090?.getStyle?.()}catch(_){}
  if(!s){try{s=(globalThis.WiredMatchConfig?globalThis.WiredMatchConfig.params():new URLSearchParams(globalThis.location?.search||'')).get('style')}catch(_){}}
  if(!s){try{s=globalThis.localStorage?.getItem('wired.characterStyle')}catch(_){}}
  return normalize(s);};
 return Object.freeze({names,first,currentStyle,normalize});
});
