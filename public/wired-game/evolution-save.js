'use strict';
window.EvolutionStore=(()=>{
 const endpoint='/__wired/evolution-save';
 const uid=()=>crypto.randomUUID();
 const fresh=()=>({version:1,active:null,profiles:[],settings:{music:true,sound:true,speed:1}});
 function request(method,data){return window.WiredWeb.campaign(method,data);}
 let data,readOK=true;try{data=request('GET')||fresh()}catch(e){data=fresh();readOK=false;console.error(e);alert('Campaign save service unavailable. Existing saves will not be overwritten. Check browser storage permissions and reload.');}
 const profile=()=>data.profiles.find(p=>p.id===data.active);
 const commit=()=>{if(!readOK)return false;try{request('POST',data);return true}catch(e){alert('Could not save your progress. Keep the game open and check browser storage. '+e.message);return false}};
 const create=name=>{const p={id:uid(),name:name.trim().slice(0,40),saves:[]};data.profiles.push(p);data.active=p.id;return p};
 const get=id=>profile()?.saves.find(s=>s.id===id);
 const save=(id,state,nextId)=>{const p=profile();if(!p)throw Error('No active player profile');let slot=get(id);if(!slot){slot={id,created:Date.now()};p.saves.push(slot)}Object.assign(slot,{state:JSON.parse(JSON.stringify(state)),nextId,updated:Date.now()});return commit()};
 return {data,uid,profile,create,get,save,commit};
})();
