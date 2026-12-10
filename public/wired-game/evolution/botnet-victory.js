/* WIRED: player-win laugh, independent of background music. */
(()=>{'use strict';
 let audio=null,generation=0;
 const names={classic:'Botnet',scifi:'Nexus-9',tron:'The Null Architect',space:'Lord Oblivion',fantasy:'The Arcane Tyrant',astral:'The Prismana Sovereign'};
 // The existing player-win recording is the shared fallback until distinct
 // approved recordings exist for the other five themes.
 const source='assets/audio/astral-player-wins-dying-laugh.ogg';
 function button(){const stage=document.getElementById('botnet-victory');if(!stage)return null;let b=document.getElementById('botnet-victory-replay');if(!b){b=document.createElement('button');b.id='botnet-victory-replay';b.type='button';b.textContent='♪ REPLAY VICTORY LAUGH';b.className='wired-victory-replay';b.addEventListener('click',playSound);stage.append(b);stage.closest('dialog')?.addEventListener('close',stop);}return b;}
 function mute(){generation++;if(audio){audio.pause();audio.currentTime=0;}const b=document.getElementById('botnet-victory-replay');if(b)b.textContent='♪ REPLAY VICTORY LAUGH';}
 function stop(){mute();document.getElementById('botnet-victory')?.classList.add('is-still');}
 function playSound(){mute();const b=button();if(window.WiredFX?.soundEnabled===false){if(b)b.textContent='SOUND EFFECTS OFF';return;}const vol=Math.max(0,Math.min(1,Number(window.WiredMusic?.sfxVolume??.75)));if(vol===0){if(b)b.textContent='SOUND EFFECTS VOLUME: 0%';return;}const ticket=generation;
  try{if(!audio){audio=new Audio(source);audio.preload='auto';audio.addEventListener('error',()=>{const replay=document.getElementById('botnet-victory-replay');if(replay)replay.textContent='♪ RETRY VICTORY LAUGH';});}audio.volume=.68*vol;audio.currentTime=0;if(b)b.textContent='♪ REPLAY VICTORY LAUGH';window.WiredMusic?.duck();audio.play()?.catch(()=>{if(ticket===generation&&b)b.textContent='▶ PLAY VICTORY LAUGH';});}catch(_){if(b)b.textContent='▶ PLAY VICTORY LAUGH';}
 }
 function play(){stop();const stage=document.getElementById('botnet-victory');let style=document.documentElement.dataset.wiredStyle;if(!Object.hasOwn(names,style))style='classic';const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.wiredMotion==='reduced';if(stage){stage.dataset.bossStyle=style;stage.setAttribute('aria-label',names[style]+' defeated');stage.querySelector('.botnet-victory-title').textContent=names[style].toUpperCase()+' DEFEATED';void stage.offsetWidth;if(!reduced)stage.classList.remove('is-still');}const img=document.getElementById('botnet-victory-character');if(img){img.alt=names[style]+' losing power';img.src=style!=='classic'?'assets/animations/boss-sync/'+style+'-original.png':reduced?'assets/animations/botnet-defeated-still.png':'assets/animations/botnet-defeated-transparent.gif?play='+Date.now();}button();playSound();}
 window.WiredVictory={play,stop,mute,replay:playSound};window.addEventListener('pagehide',stop);
})();
