// Web Audio impact: low resonant stone body, short filtered grit, metallic overtone.
let audioCtx;
function stoneSound(release=false){if(window.EvolutionStore?.data?.sound===false)return;try{
 audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
 if(audioCtx.state==='suspended') audioCtx.resume().catch(()=>{});
 const t=audioCtx.currentTime, master=audioCtx.createGain();master.gain.value=(release?.13:.32)*(window.WiredEvolutionAudio?.volume()??1);master.connect(audioCtx.destination);
 for(const [freq,end,level,decay] of [[release?108:79,release?66:42,.36,.19],[release?240:176,92,.10,.09],[release?760:430,210,.034,.055]]){
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+decay);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(level,t+.007);gain.gain.exponentialRampToValueAtTime(.001,t+decay);osc.connect(gain).connect(master);osc.start(t);osc.stop(t+decay+.01);
 }
 const len=Math.floor(audioCtx.sampleRate*.15),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();src.buffer=buf;filter.type='bandpass';filter.frequency.value=release?930:540;filter.Q.value=.7;gain.gain.value=.19;src.connect(filter).connect(gain).connect(master);src.start(t);src.onended=()=>setTimeout(()=>master.disconnect(),260);
 }catch{}}
const reducedMotion=()=>window.WiredImmersion?.reduced()||matchMedia('(prefers-reduced-motion: reduce)').matches;
function dust(button){if(reducedMotion())return;const layer=document.createElement('span');layer.className='stone-dust';layer.setAttribute('aria-hidden','true');button.append(layer);
 const palette=['#b6a18a','#8e7760','#655647','#c5b39a','#a38b6b'];
 for(let i=0;i<27;i++){const g=document.createElement('i'),side=i%3,x=side===0?2+Math.random()*12:side===1?86+Math.random()*12:12+Math.random()*76,y=side===2?91+Math.random()*9:32+Math.random()*58,dx=(side===0?-1:side===1?1:Math.random()-.5)*(5+Math.random()*22),dy=-3-Math.random()*10;
 g.className='grit';for(const [k,v] of Object.entries({x:x+'%',y:y+'%',r:(1+Math.random()*2.3)+'px',tone:palette[i%palette.length],time:(360+Math.random()*280)+'ms',dx:dx+'px',dy:dy+'px',endx:dx*1.4+'px',endy:(12+Math.random()*24)+'px',spin:(Math.random()*360-180)+'deg'}))g.style.setProperty('--'+k,v);layer.append(g)}
 for(const x of [5,28,68,95]){const puff=document.createElement('i');puff.className='dust-puff';puff.style.setProperty('--x',x+'%');puff.style.setProperty('--y','93%');puff.style.setProperty('--dx',(x<50?-1:1)*(6+Math.random()*12)+'px');layer.append(puff)}setTimeout(()=>layer.remove(),700);
}
// Visual-only die geometry. Values remain controlled by AdventureCore.planRoll.
const poses=['rotateY(0deg)','rotateX(90deg)','rotateY(90deg)','rotateY(-90deg)','rotateX(-90deg)','rotateY(180deg)'];
const resultTurns=['rotateY(0deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(90deg)','rotateX(90deg)','rotateY(180deg)'];
window.renderGemDie=(el,n)=>{let cube=el.querySelector('.gem-cube');if(!cube){el.replaceChildren();cube=document.createElement('span');cube.className='gem-cube';cube.setAttribute('aria-hidden','true');for(let i=0;i<6;i++){const f=document.createElement('span');f.className='gem-face';f.style.setProperty('--pose',poses[i]);f.dataset.value=String(i+1);f.innerHTML='<span>'+String(i+1)+'</span>';cube.append(f)}el.append(cube)}cube.style.setProperty('--result-turn',resultTurns[n-1]||resultTurns[0]);cube.querySelectorAll('.gem-face').forEach(f=>f.classList.toggle('result-face',+f.dataset.value===n));el.dataset.face=String(n);};
for(const id of ['d1','d2']){const el=document.getElementById(id);window.renderGemDie(el,+el.dataset.face||1)}
const realm=document.getElementById('realmToggle');realm.addEventListener('click',()=>{let active=realm.closest('.center').classList.toggle('realm-open');realm.setAttribute('aria-pressed',String(active));realm.textContent=active?'Boss chamber view':'Realm map'});
// Preserve existing actions and delegated handlers; intercept only the visual press.
const selector='.center button,.quick-controls button,#roll,#activity button:not(.inspect-icon),#merchantModal button:not(.inspect-icon),.adventure-menu-actions button,.adventure-menu-actions a,#secondaryModal button,#itemInspect button:not(.inspect-icon),#supportInspect button';
let held=null,redispatch=false,locked=false;
function press(el){if(!el||el.disabled||locked)return;held=el;el.classList.remove('stone-settle');el.classList.add('stone-down');dust(el);stoneSound()}
function release(){if(!held)return;const el=held;held=null;el.classList.remove('stone-down');el.classList.add('stone-settle');stoneSound(true);setTimeout(()=>el.classList.remove('stone-settle'),250)}
document.addEventListener('pointerdown',e=>{if(e.button===0)press(e.target.closest(selector))},true);
for(const evt of ['pointerup','pointercancel'])document.addEventListener(evt,release,true);
window.addEventListener('blur',release);
document.addEventListener('click',e=>{const el=e.target.closest(selector);if(!el||el.disabled||redispatch)return;e.preventDefault();e.stopImmediatePropagation();if(locked)return;if(!el.classList.contains('stone-settle')){press(el);release()}locked=true;setTimeout(()=>{locked=false;if(!el.isConnected||el.disabled)return;redispatch=true;try{el.click()}finally{redispatch=false}},reducedMotion()?0:175)},true);
const board=document.getElementById('board');new MutationObserver(entries=>{for(const m of entries){const el=m.target;if(el.classList.contains('tile-landing')&&!el.querySelector('.stone-dust')){dust(el);stoneSound(true)}}}).observe(board,{subtree:true,attributes:true,attributeFilter:['class']});
