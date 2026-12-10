// Web Audio impact: low resonant stone body, short filtered grit, metallic overtone.
let audioCtx;
function stoneSound(release=false){if(!state.sound)return;try{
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
let actionPending=false;
function wireStone(b,fn){let down=false,settleTimer;const press=()=>{if(down||actionPending||b.disabled)return;down=true;clearTimeout(settleTimer);b.classList.remove('stone-settle');b.classList.add('stone-down');dust(b);stoneSound()};const release=()=>{if(!down)return;down=false;b.classList.remove('stone-down');b.classList.add('stone-settle');stoneSound(true);settleTimer=setTimeout(()=>b.classList.remove('stone-settle'),245)};
 b.addEventListener('pointerdown',e=>{if(e.button===0&&e.isPrimary)press()});b.addEventListener('pointerup',release);b.addEventListener('pointerleave',release);b.addEventListener('pointercancel',release);b.addEventListener('blur',release);
 b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)press()});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release()});
 b.addEventListener('click',()=>{if(actionPending||b.disabled)return;actionPending=true;if(!down&&!b.classList.contains('stone-settle')){actionPending=false;press();actionPending=true} const held=down;setTimeout(()=>{release();setTimeout(()=>{actionPending=false;if(b.isConnected)fn()},reducedMotion()?0:210)},held&&!reducedMotion()?85:0)});
}
