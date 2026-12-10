/* WIRED Audit Analyst: UI decoration only; no game state or event callbacks. */
(()=>{'use strict';
  const FALLBACK_CLASSIC='assets/characters/analyst.webp';
  const FALLBACK_SCIFI='assets/characters/scifi/analyst.webp';
  function analystAsset(){
    if(window.WiredV090?.characterAsset)return window.WiredV090.characterAsset('analyst');
    return document.documentElement.dataset.wiredStyle==='scifi'?FALLBACK_SCIFI:FALLBACK_CLASSIC;
  }
  function setup(dialog){
    const hero=document.createElement('div');
    hero.className='wired-audit-analyst';
    hero.setAttribute('aria-hidden','true');
    hero.hidden=true;
    const picture=document.createElement('img');
    picture.alt='';picture.decoding='async';picture.draggable=false;
    const ribbon=document.createElement('span');
    ribbon.className='wired-audit-analyst-ribbon';
    hero.append(ribbon,picture);
    dialog.insertBefore(hero,dialog.firstChild);
    function refresh(){
      const isAudit=dialog.id==='auditmodal'||dialog.dataset.theme==='audit';
      const shown=dialog.open&&isAudit;
      hero.hidden=!shown;
      if(shown){
        const pose=window.WiredV0918Events?.perchAsset('analyst')||(document.documentElement.dataset.wiredStyle==='space'?'assets/characters/event-perch/space-analyst.webp':null);
        hero.dataset.perchPose=pose?'leaning':'original';
        const src=pose||analystAsset();
        if(picture.getAttribute('src')!==src)picture.setAttribute('src',src);
      }
    }
    new MutationObserver(refresh).observe(dialog,{attributes:true,attributeFilter:['open','data-theme']});
    new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-wired-style']});
    refresh();
    return {dialog,hero,refresh};
  }
  function boot(){
    // Both implementations are supported, but only the present dialog is used.
    for(const id of ['event-modal','auditmodal']){
      const dialog=document.getElementById(id);
      if(dialog&&!dialog.querySelector(':scope > .wired-audit-analyst'))setup(dialog);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
