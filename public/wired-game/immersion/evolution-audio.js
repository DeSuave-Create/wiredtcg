/* Evolution-only soundtrack. Audio is optional and never gates gameplay or image readiness. */
(function(root){'use strict';
const base=new URL('../assets/evolution-audio/',document.currentScript.src),tracks=['menu','explore','base','battle','guardian','architect','overlord'],effects=['roll','step','hardware','energy','corruption','block','evade','shield','heal','cast','reward','purchase','upgrade','hazard','phase','victory','defeat','impact'];
const clamp=(v,f)=>Number.isFinite(Number(v))&&v!==null&&v!==undefined?Math.max(0,Math.min(1,Number(v))):f;
let prefs={},ctx,musicBus,sfxBus,scene='menu',active=null,generation=0,voices=new Set(),cache=new Map(),unlocked=false;
function settings(){return {music:prefs.music!==false,sound:prefs.sound!==false,musicVolume:clamp(prefs.musicVolume,.40),sfxVolume:clamp(prefs.sfxVolume,.70)}}
function volume(){return settings().sound?settings().sfxVolume:0}
function ramp(node,value,d=.15){const t=ctx.currentTime;node.gain.cancelScheduledValues(t);node.gain.setTargetAtTime(value,t,d/3)}
function apply(){if(!ctx)return;const p=settings();ramp(musicBus,p.music?p.musicVolume:0);ramp(sfxBus,p.sound?p.sfxVolume:0,.06);if(!p.sound||!p.sfxVolume)stopEffects();sync()}
function configure(p){prefs=p||{};apply()}
function init(){if(ctx)return true;const Audio=root.AudioContext||root.webkitAudioContext;if(!Audio)return false;try{ctx=new Audio();musicBus=ctx.createGain();sfxBus=ctx.createGain();musicBus.gain.value=0;sfxBus.gain.value=0;musicBus.connect(ctx.destination);sfxBus.connect(ctx.destination);return true}catch{return false}}
function get(name){if(!cache.has(name)){const p=fetch(new URL(name+'.ogg',base)).then(r=>{if(!r.ok)throw Error('audio unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{cache.delete(name);return null});cache.set(name,p)}return cache.get(name)}
function retire(v,fade=.7){if(!v||!ctx)return;const t=ctx.currentTime;try{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,fade/5);v.s.stop(t+fade)}catch{}}
function stopMusic(){generation++;const old=active;active=null;retire(old,.45)}
function stopEffects(){for(const v of voices){try{v.stop()}catch{}}voices.clear()}
async function sync(){const p=settings();if(!unlocked||!ctx||ctx.state!=='running'||document.hidden||!p.music||!p.musicVolume||!tracks.includes(scene)){if(active)stopMusic();else generation++;return}if(active?.name===scene)return;const name=scene,id=++generation;const b=await get(name);if(id!==generation||!b||document.hidden)return;const g=ctx.createGain(),s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);g.connect(musicBus);g.gain.value=0;g.gain.setTargetAtTime(1,ctx.currentTime,.24);const old=active;active={name,s,g};s.onended=()=>{s.disconnect();g.disconnect()};s.start();retire(old,1.1)}
function setScene(name){if(name===scene&&active?.name===name)return;scene=name;if(name==='contract'){stopMusic();stopEffects();return}sync()}
async function unlock(){if(!init())return;try{await ctx.resume();if(ctx.state!=='running')return;const first=!unlocked;unlocked=true;apply();if(first)for(const k of effects)get('fx-'+k)}catch{}}
async function play(name){const p=settings();if(!p.sound||!p.sfxVolume||document.hidden||scene==='contract'||!unlocked||ctx?.state!=='running'||!effects.includes(name))return false;const b=await get('fx-'+name);const now=settings();if(!b||!now.sound||!now.sfxVolume||document.hidden||scene==='contract'||ctx.state!=='running')return false;while(voices.size>=6){const v=voices.values().next().value;voices.delete(v);try{v.stop()}catch{}}const s=ctx.createBufferSource();s.buffer=b;s.connect(sfxBus);voices.add(s);s.onended=()=>{voices.delete(s);s.disconnect()};s.start();return true}
function eventName(e){if(!e)return null;if(e.type==='damage')return e.evaded?'evade':e.blocked||e.absorbed||e.enemyAbsorbed?'block':['hardware','energy','corruption'].includes(e.damageClass)?e.damageClass:'hardware';return ({cast:'cast',heal:'heal',shield:'shield','boss-barrier':'shield','boss-phase':'phase','skill-evolution':'cast','gear-proc':'cast'})[e.type]||null}
function combat(e){const n=eventName(e);if(n)play(n)}
root.WiredEvolutionAudio={configure,setScene,play,combat,eventName,volume,settings,unlock,report:()=>({scene,active:active?.name||null,unlocked,context:ctx?.state||'none',voices:voices.size,settings:settings()})};
document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();stopEffects()}else sync()});root.addEventListener('pagehide',()=>{stopMusic();stopEffects();unlocked=false;ctx?.suspend().catch(()=>{})});root.addEventListener('pageshow',e=>{if(e.persisted)unlock()});
})(window);
