/* Solo v0.91.6 presentation-only watcher.
   The complete original Solo inline gameplay script is untouched. */
(function(){'use strict';
 function sync(){
  try{
   if(typeof g==='undefined'||!g?.players?.length)return;
   const playing=!g.ended;
   document.body.classList.toggle('wired-v0916-human-turn',playing&&g.player===0);
   document.getElementById('score1')?.classList.toggle('wired-v0916-ai-turn',playing&&g.player===1);
   document.querySelector('.network-side.yours')?.classList.toggle('wired-scifi-current-turn',playing&&g.player===0);
   const top=Math.max(...g.players.map(p=>p.score));
   for(let i=0;i<2;i++)document.getElementById('score'+i)?.classList.toggle('wired-v0916-solo-leader',top>0&&g.players[i].score===top);
   document.querySelector('.hand-row')?.classList.toggle('wired-human-leader',top>0&&g.players[0].score===top);
   document.querySelector('.network-side.yours')?.classList.toggle('wired-score-leader',top>0&&g.players[0].score===top);
   document.querySelector('.network-side.rival')?.classList.toggle('wired-score-leader',top>0&&g.players[1].score===top);
  }catch(_){/* game not started or changed modes */}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{sync();setInterval(sync,180)},{once:true});
 else {sync();setInterval(sync,180)}
})();
