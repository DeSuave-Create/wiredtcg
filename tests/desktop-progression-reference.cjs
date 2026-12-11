'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const PRICES=Object.freeze({fieldtech:0,analyst:500,facilities:500,security:500,supervisor:500,vendor:500,hunter:500,seal:750});
const MISSIONS=Object.freeze([
 {id:'firstWin',name:'First Victory',description:'Win a match today',reward:50},
 {id:'fiveAI',name:'Corporate Takeover',description:'Win against five AI opponents',reward:50},
 {id:'btc30',name:'Bitcoin Billionaire',description:'Finish with at least 30 BTC',reward:25},
 {id:'overlord',name:'Overlord Slayer',description:'Defeat Overlord today',reward:250},
 {id:'firstMatch',name:'Clocking In',description:'Complete a match today',reward:100}
]);
const STYLES=Object.freeze([
 {id:'classic',name:'Classic',description:'Available from the beginning',goal:1},
 {id:'scifi',name:'Sci-Fi',description:'Win 5 matches on Technician or higher',goal:5},
 {id:'tron',name:'Tron',description:'Win 3 matches on Specialist or higher',goal:3},
 {id:'space',name:'Galactic Wars',description:'Win a six-player FFA on Mastermind or higher',goal:1},
 {id:'fantasy',name:'Fantasy',description:'Win 5 matches with all five Dynamic Events enabled',goal:5},
 {id:'astral',name:'Astral',description:'Win a six-player FFA against Overlord',goal:1}
]);
const NAMEPLATES=Object.freeze(Object.fromEntries([
 ['classic',['Corporate','Executive','Titanium']],['scifi',['Hologram','Quantum','Command Core']],['tron',['Light Rail','Grid Runner','Neon Nexus']],['space',['Fleet Officer','Admiral','Flagship']],['fantasy',['Guild Crest','Royal Court','Dragon Sovereign']],['astral',['Starlight','Celestial','Eclipse']]
].map(([style,names])=>[style,names.map((name,i)=>({id:`${style}-${i+1}`,name,price:[0,300,750][i]}))])));
const dateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function fresh(){return {schemaVersion:1,tokens:0,ownedCharacters:['fieldtech'],unlockedStyles:['classic'],styleProgress:{classic:1,scifi:0,tron:0,space:0,fantasy:0,astral:0},daily:{date:'',completed:[],claimed:[]},stats:{matches:0,wins:0,losses:0,totalEarned:0},entitlements:{developer:false,founder:false},developerMode:false,receipts:{},redeemed:[]};}
function createProgression({file,developerHash,founderPublicKey,now=()=>new Date()}={}){
 let p=fresh();if(file&&fs.existsSync(file)){p=JSON.parse(fs.readFileSync(file,'utf8'));if(p.schemaVersion!==1||!Number.isSafeInteger(p.tokens)||p.tokens<0)throw Error('Invalid WIRED progression profile; existing file was not overwritten.');}
 // Persist first, then publish new state. A failed write cannot consume currency.
 function commit(next){if(file){fs.mkdirSync(path.dirname(file),{recursive:true});const temp=file+'.tmp';fs.writeFileSync(temp,JSON.stringify(next),{mode:0o600});fs.renameSync(temp,file);}p=next;}
 function rotate(q){const today=dateKey(now());if(today>q.daily.date)q.daily={date:today,completed:[],claimed:[]};}
 function publicView(){const q=structuredClone(p);q.ownedNameplates??=[];q.selectedNameplates??={};rotate(q);if(q.daily.date!==p.daily.date)commit(structuredClone(q));if(!developerHash)q.developerMode=false;delete q.receipts;delete q.redeemed;return {...q,prices:PRICES,missions:MISSIONS,styles:STYLES,nameplates:NAMEPLATES};}
 function transact(action){const q=structuredClone(p);rotate(q);let result={};const {kind}=action||{};
  const earn=n=>{if(!Number.isSafeInteger(q.tokens+n))throw Error('Token balance limit');q.tokens+=n;q.stats.totalEarned+=n;};
  switch(kind){
  case 'purchase':{const id=action.id;if(!Object.hasOwn(PRICES,id))throw Error('Unknown character');if(q.ownedCharacters.includes(id))throw Error('Already owned');if(q.tokens<PRICES[id])throw Error('Insufficient tokens');q.tokens-=PRICES[id];q.ownedCharacters.push(id);break;}
  case 'nameplatePurchase':
  case 'nameplateEquip':{
   const style=action.style, item=Object.hasOwn(NAMEPLATES,style)?NAMEPLATES[style].find(x=>x.id===action.id):null;
   if(!item)throw Error('Unknown nameplate');const dev=!!developerHash&&q.developerMode;
   if(!q.unlockedStyles.includes(style)&&!dev)throw Error('Unlock this style first');
   q.ownedNameplates??=[];q.selectedNameplates??={};
   if(kind==='nameplatePurchase'){if(!item.price||q.ownedNameplates.includes(item.id))throw Error('Already owned');if(q.tokens<item.price)throw Error('Insufficient tokens');q.tokens-=item.price;q.ownedNameplates.push(item.id);}
   if(!dev&&item.price&&!q.ownedNameplates.includes(item.id))throw Error('Nameplate is locked');
   q.selectedNameplates[style]=item.id;break;
  }
  case 'claim':{const m=MISSIONS.find(x=>x.id===action.id);if(!m||!q.daily.completed.includes(m.id)||q.daily.claimed.includes(m.id))throw Error('Mission reward unavailable');q.daily.claimed.push(m.id);earn(m.reward);result.earned=m.reward;break;}
  case 'match':{const {id,mode,level,opponents,score,won,allEvents}=action;if(typeof id!=='string'||! /^[a-f0-9-]{36}$/.test(id)||!['solo','ffa'].includes(mode)||!Number.isInteger(level)||level<1||level>5||!Number.isInteger(opponents)||opponents<1||opponents>5||mode==='solo'&&opponents!==1||!Number.isSafeInteger(score)||score<0||typeof won!=='boolean')throw Error('Invalid match receipt');if(Object.hasOwn(q.receipts,id))return {profile:publicView(),result:{...q.receipts[id],duplicate:true}};
   const earned=(won?[25,50,75,100,200]:[10,15,20,25,30])[level-1];earn(earned);q.stats.matches++;q.stats[won?'wins':'losses']++;const completed=['firstMatch'];if(won)completed.push('firstWin');if(won&&opponents===5)completed.push('fiveAI');if(score>=30)completed.push('btc30');if(won&&level===5)completed.push('overlord');q.daily.completed=[...new Set([...q.daily.completed,...completed])];
   const gained=[];if(won){const qualifying={scifi:level>=2,tron:level>=3,space:mode==='ffa'&&opponents===5&&level>=4,fantasy:allEvents===true,astral:mode==='ffa'&&opponents===5&&level===5};for(const s of STYLES){if(!qualifying[s.id])continue;q.styleProgress[s.id]=Math.min(s.goal,q.styleProgress[s.id]+1);if(q.styleProgress[s.id]>=s.goal&&!q.unlockedStyles.includes(s.id)){q.unlockedStyles.push(s.id);gained.push(s.name);}}}result={earned,unlocked:gained};q.receipts[id]=result;break;}
  case 'developer':if(!q.entitlements.developer||!developerHash)throw Error('Developer access unavailable');q.developerMode=action.enabled===true;break;
  case 'redeem':{const code=String(action.code||'').trim();if(!code||code.length>4096)throw Error('Invalid code');const digest=crypto.createHash('sha256').update(code.toUpperCase()).digest('hex');if(developerHash&&/^[a-f0-9]{64}$/.test(developerHash)&&crypto.timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(developerHash,'hex'))){q.entitlements.developer=true;q.developerMode=true;result.developer=true;break;}
   if(!founderPublicKey)throw Error('Invalid redemption code');const parts=code.split('.');if(parts.length!==2)throw Error('Invalid redemption code');const [payload,sig]=parts;const data=Buffer.from(payload,'base64url');if(!crypto.verify(null,data,founderPublicKey,Buffer.from(sig,'base64url')))throw Error('Invalid redemption code');const grant=JSON.parse(data.toString());if(grant.kind!=='founder'||typeof grant.id!=='string'||!grant.id||!Number.isFinite(grant.expires)||now().getTime()>grant.expires)throw Error('Invalid or expired redemption code');if(q.entitlements.founder||q.redeemed.includes(grant.id))throw Error('Founder rewards already redeemed');q.redeemed.push(grant.id);q.entitlements.founder=true;earn(2500);result.earned=2500;result.founder=true;break;}
  default:throw Error('Unknown progression action');}
  commit(q);return {profile:publicView(),result};
 }
 return {view:publicView,transact};
}
module.exports={createProgression,PRICES,MISSIONS,STYLES,NAMEPLATES,dateKey};
