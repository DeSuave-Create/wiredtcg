/* Semantic decision presentation; never intercepts a click or changes a rule. */
(function(root){'use strict';
 const selector='#connectmodal,#auditmodal,#huntermodal,#target-modal,#event-modal,#wired-trade-modal,#lan-modal,#lan-encounter,.wired-dynamic-dialog,.wired-shield-panel,#wired-v090-style-settings';
 function role(text,handler=''){
  const s=String(text).toUpperCase().replace(/^[^A-Z]+/,'').trim();
  if(/^(CANCEL|DECLINE|DISCARD|CLOSE \/ DECLINE|REJECT|ACCEPT BLOCK|ACCEPT LOSS)/.test(s)||/cancelSelection|closeConnectModal/.test(handler))return 'reject';
  if(/^(KEEP|SKIP|PASS|ALLOW|CONTINUE WITHOUT|DISCONNECT|FLOAT|NO THANKS)/.test(s))return 'optional';
  if(/^(ASK FOR (HELP|ASSISTANCE)|REQUEST (HELP|ASSISTANCE)|JOIN AUDIT)/.test(s))return 'assist';
  if(/^(COUNTER|FIGHT BACK|PLAY HEAD HUNTER|SEAL THE DEAL \(UNBLOCKABLE\)|PLAY HACKED|PLAY SECURED|PROTECT|USE .*EMERGENCY PROTECTION)/.test(s)||/hunterPlayCounter|auditPlayCounter|kind:\s*['"]counter['"]/.test(handler))return 'counter';
  if(/^(CONNECT|CONFIRM|RECRUIT|ACCEPT|REPLACE|BROADCAST|SEND|CONTINUE|ACKNOWLEDGE|APPLY|END TURN|JOIN MATCH|DONE|USE )/.test(s))return 'confirm';
  return '';
 }
 const api={role};if(typeof module==='object'&&module.exports){module.exports=api;return;}
 function update(){for(const panel of document.querySelectorAll(selector)){for(const b of panel.querySelectorAll('button')){
  if(b.closest('.wired-qty-tile')||b.matches('.wired-v098-trade-card,[data-style-choice],.lan-qty-card'))continue;
  const text=b.innerText||b.textContent||b.getAttribute('aria-label')||'';
  const kind=role(text,b.getAttribute('onclick')||'')|| (b.matches('.wired-hunt-discard,.danger,.connect-close')?'reject':b.matches('.wired-v098-confirm,.wired-v098-choose,.wd-primary,.primary')&&!b.querySelector('img')?'confirm':'');
  if(kind)b.dataset.wiredAction=kind;else delete b.dataset.wiredAction;
 }}}
 let pending=false;function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;update()});}
 function init(){update();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 root.WiredDecisionActions=api;
})(globalThis);
