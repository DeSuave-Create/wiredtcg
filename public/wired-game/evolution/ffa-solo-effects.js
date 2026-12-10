/* WIRED v0.26 — presentation-only visual and audio effects.
   Game state, legal actions, deck, and move budget remain authoritative in index.html. */
(()=>{'use strict';
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 const root=()=>{let e=document.getElementById('fx-layer');if(!e){e=document.createElement('div');e.id='fx-layer';document.body.append(e)}return e};
 const SOUND_STORAGE_KEY='wired-evolution-effects-enabled';
 function getSavedSound(){try{return localStorage.getItem(SOUND_STORAGE_KEY)!=='off'}catch(_){return true}}
 function saveSound(value){try{localStorage.setItem(SOUND_STORAGE_KEY,value?'on':'off')}catch(_){}}
 let enabled=getSavedSound(),ctx=null,serial=0,lastActionAt=0;const timers=new Set();
 function updateSoundButton(){const b=document.getElementById('fx-sound-toggle');if(!b)return;b.textContent=enabled?'♪ SOUND ON':'♪ SOUND OFF';b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'Mute sound effects':'Enable sound effects');b.title=enabled?'Mute WIRED sound effects':'Unmute WIRED sound effects'}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',updateSoundButton,{once:true});else updateSoundButton();
 function later(fn,ms){const t=setTimeout(()=>{timers.delete(t);fn()},ms);timers.add(t);return t}
 function spawn(cls,style={},text=''){const e=document.createElement('div');e.className=cls;Object.assign(e.style,style);if(text)e.textContent=text;root().append(e);return e}
 function visibleRect(el){if(!el)return null;const r=el.getBoundingClientRect();return r.width>=8&&r.height>=8?r:null}
 function bounds(side,id){
  const solo=[...document.querySelectorAll(`#svg${side} .node-svg`)].find(x=>(x.getAttribute('onclick')||'').includes(`,${id})`));
  const fallback=document.querySelector(`[data-wired-target="equip"][data-side="${side}"][data-id="${id}"]`);
  const lan=document.querySelector(`${typeof state!=='undefined'&&state?.seat===side?'#myBoard':'#enemyBoard'} .svg-node[data-equip-id="${id}"]`);
  const expanded=document.getElementById('inspect-modal');
  const expandedNode=expanded&&!expanded.hidden?(side===0?document.querySelector(`#inspect-player-network .card[data-node="${id}"]`):document.querySelector(`#inspect-network .card[data-node="${id}"]`)):null;
  const gallery=document.querySelector(`#opponents-area[data-view="gallery"] #gallery-featured[data-ai="${side}"] .card[data-node="${id}"]`);
  const thumbnail=document.querySelector(`#opponents-area[data-view="gallery"] .gallery-thumbnail[data-ai="${side}"] .card[data-node="${id}"]`);
  const player=side===0?document.querySelector(`#human-network .card[data-node="${id}"]`):null;
  const list=side>0?document.querySelector(`#opponents-area[data-view="list"] .ai-board[data-ai="${side}"] .mini-equipment[data-node="${id}"]`):null;
  const area=side>0?document.querySelector(`#opponents-area[data-view="gallery"] .gallery-summary[data-ai="${side}"]`):null;
  return [expandedNode,gallery,thumbnail,player,list,solo,fallback,lan,area].map(visibleRect).find(Boolean)||null;
 }
 function scoreRect(side){const solo=document.querySelector(`#score${side} .big`);if(solo)return visibleRect(solo);
  const isMe=typeof state!=='undefined'&&state&&state.seat===side;
  const gallery=document.querySelector(`#opponents-area[data-view="gallery"] .gallery-summary[data-ai="${side}"] .gallery-summary-head b`);
  const galleryHead=document.querySelector(`#opponents-area[data-view="gallery"] #gallery-featured[data-ai="${side}"] .gallery-feature-head b`);
  const list=document.querySelector(`#opponents-area[data-view="list"] .ai-board[data-ai="${side}"] .ai-head .score`);
  const player=document.querySelector('#player-board .board-head .score');
  return [gallery,galleryHead,side===0?player:list,document.getElementById(isMe?'myScore':'enemyScore')].map(visibleRect).find(Boolean)||null;
 }
 function center(r){return {x:r.left+r.width/2,y:r.top+r.height/2}}
 // Procedural cues: offline-safe Web Audio, shared mute state across Solo/FFA.
 // A user gesture is required to unlock audio on some browsers; failures are silent.
 function sound(kind){if(window.WiredAudio){window.WiredAudio.play(kind);return;}if(!enabled||(!window.AudioContext&&!window.webkitAudioContext))return;
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   const tones={
    coin:[[900,.075,0,'sine'],[1340,.13,.09,'sine']],
    repair:[[460,.09,0,'sine'],[660,.1,.10,'sine'],[880,.15,.20,'sine']],
    hacked:[[220,.09,0,'sawtooth'],[140,.13,.085,'triangle']],
    outage:[[180,.14,0,'sawtooth'],[95,.17,.12,'sawtooth']],
    newhire:[[390,.075,0,'triangle'],[290,.14,.08,'triangle']],
    audit:[[340,.095,0,'triangle'],[270,.12,.13,'triangle']],
    hunter:[[420,.065,0,'sine'],[620,.075,.10,'triangle']],
    counter:[[510,.08,0,'triangle'],[770,.14,.11,'sine']],
    success:[[610,.075,0,'sine'],[820,.12,.10,'sine'],[1090,.15,.21,'sine']],
    blocked:[[320,.10,0,'triangle'],[200,.14,.12,'triangle']],
    turn:[[540,.045,0,'sine'],[720,.085,.07,'sine']]
   };
   const pattern=tones[kind]||tones.hacked;
   for(const [frequency,length,offset,wave] of pattern){const osc=ctx.createOscillator(),vol=ctx.createGain(),start=ctx.currentTime+offset;
    osc.type=wave;osc.frequency.setValueAtTime(frequency,start);vol.gain.setValueAtTime(.0001,start);
    vol.gain.exponentialRampToValueAtTime(kind==='coin'?.045:.031,start+.015);
    vol.gain.exponentialRampToValueAtTime(.0001,start+length);osc.connect(vol);vol.connect(ctx.destination);osc.start(start);osc.stop(start+length+.015)}
  }catch(_){}}
 const types={hacked:{label:'SYSTEM BREACHED',color:'#ff4e76',sound:'hacked',symbol:'⌁'},newhire:{label:'USER ERROR',color:'#ffb458',sound:'newhire',symbol:'⚠'},outage:{label:'POWER FAILURE',color:'#ffbb5c',sound:'outage',symbol:'⚡'},secured:{label:'SECURITY RESTORED',color:'#72d6ff',sound:'repair',symbol:'◆'},trained:{label:'STAFF TRAINED',color:'#84e2bd',sound:'repair',symbol:'✓'},powered:{label:'POWER RESTORED',color:'#fbd264',sound:'repair',symbol:'⚡'},helpdesk:{label:'ALL ISSUES RESOLVED',color:'#72f5bd',sound:'repair',symbol:'✦'}};
 function effect(type,side,id,source){const opt=types[type];if(!opt)return;
  if(window.WiredPhysical){const token=serial;queueMicrotask(()=>{if(token!==serial)return;const land=()=>{if(token!==serial)return;const r=bounds(side,id);sound(opt.sound);if(!r||reduced())return;const p=center(r);root();const impact=spawn('fx-impact',{left:`${p.x}px`,top:`${p.y}px`,'--fx-color':opt.color});later(()=>impact.remove(),350);const label=spawn('fx-label',{left:`${p.x}px`,top:`${Math.max(28,p.y-80)}px`,'--fx-color':opt.color},opt.label);later(()=>label.remove(),650);};if(!window.WiredPhysical.afterImpact(side,id,land))land();});return;}

  // Schedule after rerender so SVG target exists; no card or game-state mutation.
  const token=serial;
  const wait=Math.max(0,lastActionAt-Date.now());lastActionAt=Date.now()+wait+900;
  later(()=>{if(token!==serial)return;const r=bounds(side,id);if(!r)return;const p=center(r),stage=root();
   const c=opt.color;const duration=reduced()?0:510;
   if(!reduced()){
     // Beam stays in the fixed FX layer; actual equipment cards never move.
     // The resulting cue cannot snap or misalign board SVG transforms.
     const actorSeat=Number.isInteger(source)?source:(source==='human'?0:1);
     const actor=actorSeat===0?(document.querySelector('#handcards')||document.querySelector('#hand')):
       (document.querySelector(`#opponents-area[data-view="gallery"] #gallery-featured[data-ai="${actorSeat}"] .gallery-feature-network`)||document.querySelector(`.ai-board[data-ai="${actorSeat}"] .mini-network`)||document.querySelector('#svg1'));
     const actorRect=actor?.getBoundingClientRect();
     const start=actorRect&&actorRect.width&&actorRect.height?center(actorRect):{x:p.x,y:p.y-70};
     const dx=p.x-start.x,dy=p.y-start.y,length=Math.hypot(dx,dy);
     if(length>25){const beam=spawn('fx-v087-beam',{left:`${start.x}px`,top:`${start.y}px`,width:`${length}px`,transform:`rotate(${Math.atan2(dy,dx)}rad)`,'--fx-color':c});later(()=>beam.remove(),650)}
   }
   later(()=>{if(token!==serial)return;sound(opt.sound);if(reduced())return;
    const impact=spawn('fx-impact',{left:`${p.x}px`,top:`${p.y}px`,'--fx-color':c});later(()=>impact.remove(),650);
    const label=spawn('fx-label',{left:`${p.x}px`,top:`${Math.max(28,p.y-80)}px`,'--fx-color':c},opt.label);later(()=>label.remove(),1050);
    if(type==='hacked'){const glitch=spawn('fx-glitch',{left:`${p.x}px`,top:`${p.y}px`});later(()=>glitch.remove(),700)}
    if(type==='outage'||type==='powered'){const spark=spawn('fx-spark',{left:`${p.x}px`,top:`${p.y}px`},'⚡');later(()=>spark.remove(),700)}
    if(type==='newhire'||type==='helpdesk'||type==='secured'||type==='trained'){const spark=spawn('fx-spark',{left:`${p.x}px`,top:`${p.y}px`,color:c},opt.symbol);later(()=>spark.remove(),700)}
    const flash=spawn('fx-screenflash',{'--fx-x':`${100*p.x/window.innerWidth}%`,'--fx-y':`${100*p.y/window.innerHeight}%`,'--fx-color':c});later(()=>flash.remove(),500);
   },duration*.77);
  },wait+28);
 }
 function score(side,amount){if(amount<=0)return;const token=serial;const wait=Math.max(0,lastActionAt-Date.now());later(()=>{if(token!==serial)return;const r=scoreRect(side);if(!r)return;
  const el=document.getElementById(`score${side}`)||(side===0?document.querySelector('#player-board .board-head'):document.querySelector(`#opponents-area[data-view="gallery"] .gallery-summary[data-ai="${side}"]`)||document.querySelector(`.ai-board[data-ai="${side}"] .ai-head`));el?.classList.remove('fx-score-pop');void el?.offsetWidth;el?.classList.add('fx-score-pop');later(()=>el?.classList.remove('fx-score-pop'),650);
  sound('coin');if(reduced())return;const p=center(r);const coin=spawn('fx-coin',{left:`${p.x-18}px`,top:`${p.y-18}px`});later(()=>coin.remove(),1150);
  const floating=spawn('fx-score-float',{left:`${p.x+26}px`,top:`${p.y-20}px`},`+${amount}`);later(()=>floating.remove(),1150);
 },wait+45)}
 function eventAction(type,stage,side){
  const token=serial,shade=type==='audit'?'#ff596b':'#4dadff';
  const name=type==='audit'?'AUDIT':type==='hunter'?'HEAD HUNTER':String(type).toUpperCase();
  const title=stage==='counter'?'COUNTER PLAYED':stage==='success'?name+' SUCCESSFUL':stage==='blocked'?name+' BLOCKED':stage==='resolved'?'EVENT RESOLVED':stage==='choose'?'SELECT COMPUTERS':stage==='replace'?'CHOOSE REPLACEMENT':name+' EVENT';
  const layer=root();const scene=document.createElement('div');scene.className='fx-event-overlay';scene.setAttribute('role','status');
  scene.style.setProperty('--fx-event-color',shade);
  const artName=type==='audit'?'audit':'hunter';
  const card=document.createElement('img');card.className='fx-event-card';card.src=`assets/cards/${artName}.webp`;card.alt=name;
  const label=document.createElement('span');label.className='fx-event-heading';label.textContent=title;
  scene.append(card,label);layer.append(scene);
  sound(stage==='counter'?'counter':stage==='blocked'?'blocked':stage==='success'?'success':type==='audit'?'audit':'hunter');
  if(reduced())scene.classList.add('no-motion');
  later(()=>{if(token===serial)scene.remove()},reduced()?400:1420);
 }
 window.WiredFX={playAction:effect,score,eventAction,playCue:sound,reset(){serial++;lastActionAt=0;for(const t of timers)clearTimeout(t);timers.clear();document.getElementById('fx-layer')?.replaceChildren()},toggleSound(){enabled=!enabled;saveSound(enabled);if(!enabled){window.WiredDefeat?.mute();window.WiredVictory?.mute();window.WiredAudio?.stop();}updateSoundButton();return enabled},get soundEnabled(){return enabled}};
})();
