(()=>{'use strict';const q=new URLSearchParams(location.search);if(!q.has('evolution'))return;document.documentElement.dataset.evolution='1';
// Canonical character descriptions shared with the city, without enabling proposed mechanics.
const data=window.WiredEvolutionCharacters;
if(!data){console.error('Evolution character profiles unavailable.');return;}
const li=Math.min(data.leaders.length-1,Math.max(0,Number(q.get('leader'))||0));
const si=Math.min(data.supports.length-1,Math.max(0,Number(q.get('support'))||0));
const l=data.leaders[li],s=data.supports[si];
const escapeHtml=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const dialog=document.createElement('dialog');dialog.id='evo-ability-dialog';
dialog.innerHTML=`<h2>Character abilities</h2><p><strong>Leader core abilities are active in Solo; Support and Mythic enhancements remain previews.</strong> The original WIRED rules still apply to this contract.</p><h3>${escapeHtml(l.name)} · ${escapeHtml(l.title)}</h3><p><strong>${escapeHtml(l.wired.name)}</strong>: ${escapeHtml(l.wired.effect)}</p><p><strong>Restriction:</strong> ${escapeHtml(l.weakness)}</p><h3>${escapeHtml(s.name)} · ${escapeHtml(s.title)}</h3><p><strong>${escapeHtml(s.wired.name)}</strong>: ${escapeHtml(s.wired.effect)}</p><p><strong>Night effect:</strong> ${escapeHtml(s.night.effect)} (Support preview only)</p><button type="button">Close</button>`;
dialog.querySelector('button').onclick=()=>dialog.close();document.body.append(dialog);
const strip=document.createElement('aside');strip.className='evo-ability-strip';strip.setAttribute('aria-label','Your Leader and Support abilities');
strip.innerHTML=`<div class="evo-ability-inner"><div class="evo-person"><img src="assets/characters/fantasy/${l.art}.webp" alt=""><div><b>LEADER · ${escapeHtml(l.name)}</b><small title="${escapeHtml(l.wired.effect)}">${escapeHtml(l.wired.name)} · ${document.documentElement.dataset.wiredPage!=='ffa'?'Opening active':'Preview only'}</small></div></div><div class="evo-person"><img src="assets/characters/fantasy/${s.art}.webp" alt=""><div><b>SUPPORT · ${escapeHtml(s.name)}</b><small>${escapeHtml(s.wired.name)} · Preview only</small></div></div><button class="evo-details" type="button">Abilities<small>Leader active</small></button></div>`;
strip.querySelector('button').onclick=()=>dialog.showModal();
function mount(){const board=document.querySelector(document.documentElement.dataset.wiredPage==='ffa'?'#player-board':'#board>.yours');if(!board||board.contains(strip))return;const target=board.querySelector('.board-sub,.network-heading');if(target)target.after(strip);}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount()});}const board=document.querySelector('#board')||document.querySelector('#player-board');if(board)new MutationObserver(schedule).observe(board,{childList:true,subtree:true});mount();
})();
