/* WIRED browser edition: per-tab match configuration.
   Holds only how the current screen was launched (character, style, difficulty, AI count, company name,
   dynamic events...) in sessionStorage, so those settings stay out of the address bar. It is not a save:
   player saves and progression live in localStorage and are never read or written here. */
(()=>{'use strict';
 const KEY='wired.matchConfig.v1';
 function createMatchConfig(env){
  const {location,history,storage,navType,framed}=env;
  const norm=p=>p.endsWith('/')?p+'index.html':p;
  const read=()=>{try{const d=JSON.parse(storage.getItem(KEY)||'{}');return d&&typeof d==='object'&&d.pages&&typeof d.pages==='object'?d:{pages:{}}}catch(_){return {pages:{}}}};
  const write=d=>{try{storage.setItem(KEY,JSON.stringify(d));return true}catch(_){return false}};
  const path=norm(location.pathname);
  let active=null;
  // Embedded battles (Evolution encounters) keep their own frame address, which is never shown to the player.
  if(!framed){
   const d=read(),q=String(location.search||'').replace(/^\?/,''),handed=d.pending===path;
   delete d.pending;
   if(q){ // legacy address: adopt its settings, then clean the address bar
    d.pages[path]=q;active=q;
    try{history.replaceState(history.state,'',location.pathname+(location.hash||''))}catch(_){}
   }else if(handed||navType==='reload'||navType==='back_forward'){
    active=typeof d.pages[path]==='string'?d.pages[path]:null;
   }else delete d.pages[path]; // plain visit: no settings were chosen for this screen
   write(d);
  }
  const params=()=>new URLSearchParams(framed?location.search:(active||''));
  const valid=()=>framed?true:!!active;
  // Store the settings carried by `url` and return the clean address to open instead.
  function stash(url){
   try{
    if(framed)return url;
    const u=new URL(url,location.href);if(u.origin!==location.origin)return url;
    const p=norm(u.pathname),q=u.search.replace(/^\?/,''),d=read();
    if(q)d.pages[p]=q;else delete d.pages[p];
    d.pending=p;
    if(!write(d)||read().pending!==p)return url; // storage unavailable: keep the legacy address
    return u.pathname+u.hash;
   }catch(_){return url}
  }
  // A match screen opened without settings goes back to its menu.
  function requireOr(menu){if(valid())return true;location.replace(menu);return false}
  return {params,valid,stash,requireOr,key:KEY};
 }
 if(typeof module==='object'&&module.exports){module.exports={createMatchConfig,KEY};return}
 let storage;try{storage=window.sessionStorage;storage.getItem(KEY)}catch(_){const m=new Map();storage={getItem:k=>m.has(k)?m.get(k):null,setItem(){throw Error('unavailable')}}}
 let navType='navigate';try{navType=performance.getEntriesByType('navigation')[0]?.type||'navigate'}catch(_){}
 let framed=false;try{framed=window.parent!==window}catch(_){framed=true}
 const menu=document.currentScript?.dataset.menu;
 window.WiredMatchConfig=createMatchConfig({location,history,storage,navType,framed});
 if(menu)window.WiredMatchConfig.requireOr(menu);
})();
