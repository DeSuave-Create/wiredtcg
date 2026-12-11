/* Shared visual motion. Does not delay or modify engine actions. */
(()=>{'use strict';
 const root=document.documentElement, media=matchMedia('(prefers-reduced-motion: reduce)');
 let preference='cinematic';try{preference=localStorage.getItem('wired.evolution.motion')||preference}catch(_){}
 const modes=['cinematic','fast','reduced'];if(!modes.includes(preference))preference='cinematic';
 const mode=()=>media.matches?'reduced':preference;
 function apply(){root.dataset.wiredMotion=mode()};apply();media.addEventListener?.('change',apply);
 const duration=()=>mode()==='reduced'?0:mode()==='fast'?180:350;
 let navigating=false;
 async function navigate(url){if(navigating)return;navigating=true;const ms=mode()==='reduced'?0:mode()==='fast'?180:500;if(ms){const cover=document.createElement('div');cover.id='wm-screen-cover';cover.setAttribute('aria-hidden','true');document.body.append(cover);cover.getBoundingClientRect();cover.classList.add('on');await new Promise(r=>setTimeout(r,ms));}location.href=url;}
 window.WiredMotion={mode,navigate,duration};
 function boot(){
  if(root.dataset.wiredPage==='menu'){
   const hero=document.getElementById('wired-showcase-img');
   function syncHero(){if(!hero||!hero.complete||!hero.naturalWidth)return;hero.style.setProperty('--wm-art-width',Math.floor(hero.naturalWidth/(devicePixelRatio||1))+'px');hero.style.setProperty('--wm-art-height',Math.floor(hero.naturalHeight/(devicePixelRatio||1))+'px');}
   hero?.addEventListener('load',syncHero);syncHero();window.addEventListener('resize',syncHero);
   const settings=[...document.querySelectorAll('dialog')].find(d=>d.getAttribute('aria-label')==='Settings');if(settings){const label=document.createElement('label');label.style.cssText='display:block;margin:12px 0';label.textContent='Motion effects ';const select=document.createElement('select');select.id='wm-motion-select';for(const m of modes){const opt=document.createElement('option');opt.value=m;opt.textContent=m==='cinematic'?'Cinematic':m==='fast'?'Fast':'Reduced Motion';select.append(opt)}select.value=preference;select.onchange=()=>{preference=select.value;try{localStorage.setItem('wired.evolution.motion',preference)}catch(_){}apply()};label.append(select);settings.insertBefore(label,settings.querySelector('[data-close]'));}
  }
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.download)return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('/launcher.html'))return;e.preventDefault();navigate(u.href)});
  window.addEventListener('pageshow',()=>{navigating=false;document.getElementById('wm-screen-cover')?.remove()});
  // Track only rendered public equipment and the local player's visible hand. Duplicate card faces are matched by occurrence.
  const selectors='#hand .card,#handcards .hand-card,#svg0 .node-svg,#svg1 .node-svg,#player-board svg [data-node],#score0 .big,#score1 .big,.gallery-summary-head b';
  let prior=new Map(),queued=false;
  function snapshot(){queued=false;const next=new Map(),counts=new Map();for(const el of document.querySelectorAll(window.WiredPhysical?'#score0 .big,#score1 .big,.gallery-summary-head b':selectors)){const parent=el.closest('#hand,#handcards,#svg0,#svg1,#player-board,#score0,#score1,.gallery-summary');const group=parent?.id||parent?.dataset.ai||'';const image=el.querySelector('img,image');const score=el.matches('.big,.gallery-summary-head b');const base=group+'|'+(score?'score':el.dataset.node||el.dataset.wmNode||image?.getAttribute('src')||image?.getAttribute('href')||'');const count=counts.get(base)||0;counts.set(base,count+1);const key=base+'|'+count;const rect=el.getBoundingClientRect();if(!rect.width||!rect.height)continue;const old=prior.get(key);next.set(key,{rect,text:el.textContent,el});if(!duration()||!prior.size||document.documentElement.hasAttribute('data-wired-opening'))continue;if(score){if(old&&old.text!==el.textContent)el.animate([{opacity:.55},{opacity:1}],{duration:duration()});continue;}if(window.WiredPhysical)continue;if(!old){el.animate([{opacity:.15},{opacity:1}],{duration:duration(),easing:'ease-out'});continue;}if(el instanceof HTMLElement&&old.el!==el){const x=old.rect.x-rect.x,y=old.rect.y-rect.y;if(Math.abs(x)+Math.abs(y)>3&&Math.abs(x)+Math.abs(y)<600)el.animate([{translate:`${x}px ${y}px`},{translate:'0 0'}],{duration:duration(),easing:'cubic-bezier(.22,1,.36,1)'});}}prior=next;}
  if(root.dataset.wiredPage!=='menu'){const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(snapshot)}});observer.observe(document.body,{childList:true,subtree:true,characterData:true});snapshot();window.addEventListener('resize',()=>{prior.clear();snapshot()});}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>queueMicrotask(boot),{once:true});else boot();
})();
