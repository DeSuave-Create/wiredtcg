'use strict';
// Isolated preview save adapter: never calls the production campaign save endpoint.
window.EvolutionStore=(()=>{
 const key='wired.setup.atmospheric.preview.v1';
 let data;try{data=JSON.parse(localStorage.getItem(key))}catch{}
 if(!data||!Array.isArray(data.profiles)||!data.profiles.length)data={profiles:[{id:'demo',name:'DeSuave',checkpoint:null}],active:'demo',sound:true,music:true,speed:1};
 const profile=()=>data.profiles.find(p=>p.id===data.active)||data.profiles[0];
 const p=profile();if(!p.boardCore&&p.checkpoint)p.boardCore={state:p.checkpoint,meta:{},battle:null,pending:null};
 const commit=()=>{try{if(p.boardCore?.state)p.checkpoint=p.boardCore.state;localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}};
 return {profile,commit,data};
})();
