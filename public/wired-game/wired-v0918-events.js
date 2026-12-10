/* WIRED TCG 0.91.8 — approved event presentation, original art only.
   Does not change the Audit, Head Hunter, draw, or scoring engine. */
(()=>{'use strict';
  const HERO_CLS='wired-v0918-event-hero';
  const characters=new Set(['analyst','facilities','fieldtech','hunter','security','supervisor','vendor','seal']);
  function activeCharacter(){
    const selected=window.WiredV091?.getCharacter?.();
    return characters.has(selected)?selected:'analyst';
  }
  function characterAsset(character){
    if(window.WiredV090?.characterAsset)return window.WiredV090.characterAsset(character);
    const sci=document.documentElement.dataset.wiredStyle==='scifi';
    return 'assets/characters/'+(sci?'scifi/':'')+character+'.webp';
  }
  const perchPoses=new Set(["scifi-analyst", "scifi-vendor", "scifi-seal", "tron-analyst", "tron-hunter", "tron-seal", "space-analyst", "space-hunter", "space-vendor", "space-seal", "fantasy-analyst", "fantasy-hunter", "fantasy-vendor", "fantasy-seal", "astral-analyst", "astral-vendor", "astral-seal"]);
  function perchAsset(character){const key=(document.documentElement.dataset.wiredStyle||'classic')+'-'+character;return perchPoses.has(key)?'assets/characters/event-perch/'+key+'.webp':null;}
  const dialogs=new Map();
  function attach(dialog,character){
    if(!dialog)return null;
    let state=dialogs.get(dialog);
    if(!state){
      const hero=document.createElement('div');hero.className=HERO_CLS;
      hero.setAttribute('aria-hidden','true');hero.hidden=true;
      const glow=document.createElement('span');glow.className=HERO_CLS+'-glow';
      const img=document.createElement('img');img.alt='';img.draggable=false;img.decoding='async';
      hero.append(glow,img);dialog.prepend(hero);
      state={hero,img,character};dialogs.set(dialog,state);
      new MutationObserver(()=>refresh(dialog)).observe(dialog,{attributes:true,attributeFilter:['open','data-theme','data-hunt-source']});
    }
    state.character=character;
    refresh(dialog);
    return state;
  }
  function isHeadHunterEvent(dialog){
    if(dialog.id!=='event-modal')return true;
    if(dialog.dataset.theme!=='hunter')return false;
    // SEAL THE DEAL uses the original Seal card art, but it is still a
    // HEAD HUNTER event and uses the established Hunter chibi presentation.
    return true;
  }
  function refresh(dialog){
    const state=dialogs.get(dialog);if(!state)return;
    const shown=dialog.open&&(state.character!=='hunter'||isHeadHunterEvent(dialog));
    state.hero.hidden=!shown;
    if(!shown)return;
    const seal=state.character==='hunter'&&(dialog.querySelector('#event-visual .event-art img[src$="/seal.webp"]')||dialog.dataset.huntSource==='seal');
    const name=seal?'seal':state.character==='selected'?activeCharacter():state.character;
    const pose=perchAsset(name);
    state.hero.dataset.perchPose=pose?'leaning':'original';
    const src=pose||characterAsset(name); // approved space-analyst: assets/characters/event-perch/space-analyst.webp
    if(state.img.getAttribute('src')!==src)state.img.setAttribute('src',src);
    state.hero.dataset.character=name;
  }
  function attachDialog(id,character){return attach(document.getElementById(id),character)}
  function presentSuccess(attacker,defender,count,state,from,to){
    // Only called after an actual successful, player-initiated Audit resolution.
    const dlg=ensureSuccess();
    window.WiredEncounter?.show(dlg,state,'audit',from,to,'success');
    const name=dlg.querySelector('.wired-v0918-success-match');
    name.textContent=attacker+'  →  '+defender;
    dlg.querySelector('.wired-v0918-success-description').textContent=
      count+' Computer'+(count===1?'':'s')+' returned to '+defender+'\'s hand.';
    const cards=dlg.querySelector('.wired-v0918-success-cards');cards.replaceChildren();
    for(let i=0;i<Math.min(count,4);i++){
      const image=document.createElement('img');image.src='assets/cards/computer.webp';
      image.alt='Computer returned to hand';image.draggable=false;cards.append(image);
    }
    if(count>4){const more=document.createElement('span');more.textContent='+'+(count-4)+' more';cards.append(more)}
    if(!dlg.open)dlg.showModal();
    refresh(dlg);
  }
  function ensureSuccess(){
    let dlg=document.getElementById('wired-v0918-audit-success');if(dlg)return dlg;
    dlg=document.createElement('dialog');dlg.id='wired-v0918-audit-success';
    dlg.setAttribute('aria-labelledby','wired-v0918-success-title');
    dlg.innerHTML='<div class="wired-v0918-success-shell">'+
      '<div class="wired-v0918-success-kicker">⚠ AUDIT · SECURITY EVENT RESOLVED</div>'+
      '<div class="wired-v0918-success-stakes"><img src="assets/cards/audit.webp" alt="AUDIT card">'+
      '<div><strong class="wired-v0918-success-match"></strong><small>Audit resolution completed</small></div></div>'+
      '<h2 id="wired-v0918-success-title">Audit Successful</h2>'+
      '<p class="wired-v0918-success-description"></p>'+
      '<div class="wired-v0918-success-cards" aria-label="Returned computers"></div>'+
      '<button type="button" class="wired-v0918-success-continue">CONTINUE ❯❯</button></div>';
    const close=()=>dlg.close();
    dlg.querySelector('.wired-v0918-success-continue').addEventListener('click',close);
    dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
    document.body.append(dlg);attach(dlg,'analyst');return dlg;
  }
  function attachSuccessHandlers(){
    // FFA: wrapper only observes a confirmed finishAudit result; original
    // engine handles selected nodes, return cards, logs, counterplay, and moves.
    const proto=window.WiredFFA?.Game?.prototype;
    if(proto?.finishAudit&&!proto.finishAudit.__wired0918Success){
      const original=proto.finishAudit;
      const wrapped=function(ids){
        const before=this.event;
        const isHuman=before?.kind==='audit'&&before.stage==='select-computers'&&before.attacker===0;
        const attacker=isHuman?this.players[before.attacker]?.name:null;
        const defender=isHuman?this.players[before.defender]?.name:null;
        const result=original.apply(this,arguments);
        if(isHuman&&result?.ok&&this.event!==before){presentSuccess(attacker,defender,ids.length,this,before.attacker,before.defender)}
        return result;
      };
      wrapped.__wired0918Success=true;proto.finishAudit=wrapped;
    }
    // Solo: the public UI action calls the unchanged inline game function.
    // This wrapper only shows the result AFTER a confirmed valid selection.
    if(typeof window.confirmAuditSelection==='function'&&!window.confirmAuditSelection.__wired0918Success){
      const original=window.confirmAuditSelection;
      const wrapped=function(){
        let before=null;
        try{before=(typeof g!=='undefined')?g?.audit:null}catch(_){/* unavailable */}
        const isHuman=before?.attacker===0&&before.stage==='select'&&before.selected.length===before.required;
        const attacker=isHuman?g.players[before.attacker]?.name:null;
        const defender=isHuman?g.players[before.defender]?.name:null;
        const count=isHuman?before.selected.length:0;
        const result=original.apply(this,arguments);
        if(isHuman&&typeof g!=='undefined'&&g?.audit!==before){presentSuccess(attacker,defender,count,g,before.attacker,before.defender)}
        return result;
      };
      wrapped.__wired0918Success=true;window.confirmAuditSelection=wrapped;
    }
  }
  function boot(){
    attachDialog('huntermodal','hunter');
    const event=attachDialog('event-modal','hunter');
    const visual=document.getElementById('event-visual');
    if(event&&visual)new MutationObserver(()=>refresh(event.hero.parentElement)).observe(visual,{childList:true});
    // This dialog is created on demand by the established v0.91.7 draw handler.
    const originalShow=window.WiredDrawReveal?.show;
    if(originalShow&&!originalShow.__wired0918Hero){
      const wrapped=function(){
        const result=originalShow.apply(this,arguments);
        if(result)attachDialog('wired-draw-reveal','selected');
        return result;
      };wrapped.__wired0918Hero=true;window.WiredDrawReveal.show=wrapped;
    }
    // V0.91.4 Head Hunter loss dialog is created only on certain outcomes.
    function maybeAttachLoss(){attachDialog('wired-v0914-hunter-loss','hunter')}
    maybeAttachLoss();
    new MutationObserver(maybeAttachLoss).observe(document.body,{childList:true});
    new MutationObserver(()=>{for(const dlg of dialogs.keys())refresh(dlg)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-wired-style']});
    attachSuccessHandlers();
  }
  window.WiredV0918Events={presentSuccess,activeCharacter,characterAsset,perchAsset};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();