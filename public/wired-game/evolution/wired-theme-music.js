(function(){'use strict';
const files={classic:'Classic',scifi:'Sci-Fi',tron:'Tron',space:'Galactic_Wars',fantasy:'Fantasy',astral:'Astral'};
const get=(k,d)=>{try{return localStorage.getItem(k)??d}catch(_){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(_){}};
const clamp=v=>Math.min(1,Math.max(0,Number(v)||0));
let volume=clamp(get('wired.evolution.music.volume',.15)),sfx=clamp(get('wired.evolution.sfx.volume',.75)),enabled=get('wired.evolution.music.enabled','on')==='on';
let current=null,style='',unlocked=false,finished=false,duckUntil=0,tracks=new Map(),frame=0,closing=false,lastTick=0,lastRetry=0, audible=null;const starting=new Set();
function desired(){return files[document.documentElement.dataset.wiredStyle]?document.documentElement.dataset.wiredStyle:'classic'}
function play(a){if(!a||closing||starting.has(a))return;if(!a.paused&&a.readyState>=2){if(a===current)audible=a;return;}starting.add(a);Promise.resolve(a.play()).then(()=>{if(!closing&&enabled&&!finished&&a===current)audible=a;else if(a!==audible)a.pause();},()=>{}).finally(()=>starting.delete(a));}
function switchStyle(){const next=desired();if(next===style&&current)return;style=next;let a=tracks.get(next);if(!a){a=new Audio('assets/audio/music/'+files[next]+'.mp3');a.loop=true;a.preload='auto';a.volume=0;tracks.set(next,a);try{const saved=JSON.parse(sessionStorage.getItem('wired.evolution.music.position')||'null');if(saved?.style===next){const restore=()=>{if(Number.isFinite(saved.time)&&Number.isFinite(a.duration)&&a.duration>0)a.currentTime=saved.time%a.duration};if(a.readyState>=1)restore();else a.addEventListener('loadedmetadata',restore,{once:true})}}catch(_){}}current=a;lastRetry=0;if(unlocked&&enabled&&!finished)play(a);}
// Audio fades are time-based, not tied to monitor refresh rate.
function tick(){if(closing)return;const now=performance.now(),dt=lastTick?Math.min(250,now-lastTick):50;lastTick=now;if(enabled&&!finished&&unlocked&&(current?.paused||current!==audible)&&volume>0&&now-lastRetry>=1500){lastRetry=now;play(current)}const target=enabled&&!finished&&unlocked?volume*(now<duckUntil?.35:1):0;const step=1-Math.exp(-dt/200);for(const a of tracks.values()){const dest=a===audible?target:0;const diff=dest-a.volume;const next=clamp(Math.abs(diff)<.003?dest:a.volume+diff*step);if(next!==a.volume)a.volume=next;if(dest===0&&a.volume===0&&!a.paused&&!starting.has(a)&&!(a===current&&enabled&&!finished&&volume>0))a.pause();}frame=setTimeout(tick,50)}
function unlock(){if(closing)return;unlocked=true;switchStyle();if(enabled&&!finished)play(current);}
function savePosition(){if(current)try{sessionStorage.setItem('wired.evolution.music.position',JSON.stringify({style,time:current.currentTime}))}catch(_){}}
function stopPage(){savePosition();closing=true;clearTimeout(frame);lastTick=0;for(const a of tracks.values())a.pause();}
function boot(){unlock();frame=setTimeout(tick,50);new MutationObserver(switchStyle).observe(document.documentElement,{attributes:true,attributeFilter:['data-wired-style']});
 const btn=document.createElement('button');btn.type='button';btn.textContent='♫ AUDIO';btn.setAttribute('aria-label','Audio settings');btn.style.cssText='font:inherit;cursor:pointer;white-space:nowrap';
 const dlg=document.createElement('dialog');dlg.setAttribute('aria-label','Audio settings');dlg.style.cssText='max-width: min(340px,90vw);width:320px;background:#101e27;color:#f4f7f8;border:1px solid #78b83e;border-radius:12px;padding:20px;box-sizing:border-box;z-index:99999';
 dlg.innerHTML='<h2 style="margin:0 0 16px;font-size:18px">AUDIO SETTINGS</h2><label><input type="checkbox" data-music> Background music</label><p>Music volume <output data-mv></output><br><input aria-label="Music volume" data-mrange type="range" min="0" max="100" style="width:100%"></p><label><input type="checkbox" data-sound> Sound effects</label><p>Sound effects volume <output data-sv></output><br><input aria-label="Sound effects volume" data-srange type="range" min="0" max="100" style="width:100%"></p><button type="button" data-close>DONE</button>';
 const q=s=>dlg.querySelector(s),soundOn=()=>window.WiredFX?.soundEnabled??get('wired-tcg-effects-enabled','on')!=='off';
 function sync(){q('[data-music]').checked=enabled;q('[data-sound]').checked=soundOn();q('[data-mrange]').value=Math.round(volume*100);q('[data-srange]').value=Math.round(sfx*100);q('[data-mv]').textContent=Math.round(volume*100)+'%';q('[data-sv]').textContent=Math.round(sfx*100)+'%';}
 q('[data-music]').onchange=e=>{enabled=e.target.checked;put('wired.evolution.music.enabled',enabled?'on':'off');if(enabled)unlock();};
 q('[data-sound]').onchange=e=>{if(window.WiredFX?.toggleSound){if(soundOn()!==e.target.checked)window.WiredFX.toggleSound()}else{put('wired-tcg-effects-enabled',e.target.checked?'on':'off');if(!e.target.checked)window.WiredAudio?.stop();}};
 q('[data-mrange]').oninput=e=>{volume=clamp(e.target.value/100);put('wired.evolution.music.volume',volume);sync()};q('[data-srange]').oninput=e=>{sfx=clamp(e.target.value/100);put('wired.evolution.sfx.volume',sfx);window.WiredAudio?.setVolume(sfx);sync()};q('[data-close]').onclick=()=>dlg.close();btn.onclick=()=>{sync();dlg.showModal()};
 const gear=document.getElementById('wired-menu-settings');const anchor=document.getElementById('fx-sound-toggle');if(gear){gear.onclick=btn.onclick;dlg.setAttribute('aria-label','Settings');}else if(anchor)anchor.after(btn);else{const footer=document.querySelector('footer');if(footer)footer.append(' ',btn);else document.body.append(btn)}document.body.append(dlg);
 // Autoplay can be blocked after a full page navigation; retry on the next user gesture.
 // Electron allows automatic playback; gesture listeners remain as browser fallback.
}
window.WiredMusic={duck(){duckUntil=performance.now()+1800},finish(){finished=true},resumeMatch(){finished=false;if(unlocked&&enabled&&current)play(current)},get sfxVolume(){return sfx}};
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,{capture:true,passive:true});
window.addEventListener('pagehide',stopPage);window.addEventListener('pageshow',e=>{if(e.persisted){closing=false;frame=setTimeout(tick,50);unlock()}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
