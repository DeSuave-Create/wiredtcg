/* WIRED v0.78: presentation-only Solo animation bridge for FFA.
 * Uses the actual Solo WiredFX and WiredNetworkOnline modules; only FFA's
 * multiple-player board selectors and state-to-visual hooks live here.
 * Never mutates WiredFFA.Game, moves, cards, turns or event resolution.
 */
(()=>{'use strict';
 let previous=null,activeGame=null;
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
 function snapshot(g){return {current:g.current,turn:g.turn,event:g.event?`${g.event.type||g.event.source||''}:${g.event.stage||''}:${g.event.chain?.length||0}`:null,
  players:g.players.map(p=>({score:p.score,online:g.mining(p),nodes:p.equipment.map(n=>({id:n.id,type:n.type,parent:n.parent,issues:[...n.issues]}))}))}}
 function activate(el,frames,time){if(!el||reduced()||typeof el.animate!=='function')return;
  const a=el.animate(frames,{duration:time,easing:'cubic-bezier(.2,.75,.25,1)'});a.onfinish=()=>a.cancel();
 }
 // v0.82: A card is rendered at its authoritative board position BEFORE
 // presentation effects are applied. Never create an independently flying
 // card image: repeated render() calls can leave overlapping moving copies.
 // Also never animate SVG transform: that belongs to layoutNetwork().
 function before(){ /* reserved for future non-geometric visual snapshots */ }
 function revealAtFinalPosition(element){
  if(!element||reduced()||typeof element.animate!=='function')return;
  // Animate opacity only. No temporary card hiding, no ghost images, and
  // absolutely no CSS transform applied to the SVG card geometry.
  activate(element,[{opacity:.32},{opacity:1}],180);
 }
 const nodeSelector=(i,id)=>i===0?
   `#human-network .card[data-node="${id}"]`:
   `.ai-board[data-ai="${i}"] .mini-equipment[data-node="${id}"]`;
 function after(g){if(!g)return;
  const now=snapshot(g);
  // Match Solo's natural card appearances while retaining the FFA network SVG.
  if(previous&&activeGame===g){
   for(let i=0;i<now.players.length;i++){
    const old=previous.players[i],p=now.players[i],oldNodes=new Map(old.nodes.map(n=>[n.id,n]));
    for(const node of p.nodes){const earlier=oldNodes.get(node.id);
     const element=document.querySelector(nodeSelector(i,node.id));
     if(!earlier){if(!window.WiredPhysical)revealAtFinalPosition(element);continue}
     // Existing cards have already been placed by layoutNetwork().
     // Do not animate their coordinates on rerender or parent change.
     if(node.issues.length!==earlier.issues.length || node.issues.some((x,j)=>x!==earlier.issues[j])){
      const newType=node.issues.find((x,j)=>!(earlier.issues.filter(t=>t===x).length>(node.issues.slice(0,j).filter(t=>t===x).length)));
      if(node.issues.length>earlier.issues.length){
       // Use the exact Solo combat FX (flight, impact, label, sound).
       const counts={};for(const t of earlier.issues)counts[t]=(counts[t]||0)+1;
       const added=node.issues.find(t=>{if(counts[t]){counts[t]--;return false}return true});
       if(added)window.WiredFX?.playAction(added,i,node.id,previous.current);
      }else if(node.issues.length<earlier.issues.length){
       const counts={};for(const t of node.issues)counts[t]=(counts[t]||0)+1;
       const removed=earlier.issues.find(t=>{if(counts[t]){counts[t]--;return false}return true});
       const repair={hacked:'secured',outage:'powered',newhire:'trained'}[removed]||'helpdesk';
       window.WiredFX?.playAction(repair,i,node.id,previous.current);
      }
     }
    }
    if(p.score>old.score)window.WiredFX?.score(i,p.score-old.score);
   }
   if(now.current!==previous.current || now.turn!==previous.turn){if(now.current===0)window.WiredAudio?.play("turn");
    activate(document.getElementById('current-turn'),[{opacity:.5,transform:'translateY(-7px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],330);
   }
   if(now.event!==previous.event && now.event){
    const modal=document.getElementById('event-modal');
    if(modal?.open)activate(modal.querySelector('.modal-card'),[{opacity:.4,transform:'translateY(14px) scale(.97)'},{opacity:1,transform:'translateY(0) scale(1)'}],390);
   }
  }
  now.players.forEach((p,i)=>{
   const board=i===0?document.getElementById('human-network'):
    document.querySelector(`.ai-board[data-ai="${i}"] .mini-network`);
   window.WiredNetworkOnline?.observe(`ffa-${i}`,p.online,board,{skipFirst:true});
  });
  previous=now;activeGame=g;
 }
 function reset(){previous=null;activeGame=null;window.WiredFX?.reset();window.WiredNetworkOnline?.reset()}
 window.WiredFFASoloParity={before,after,reset};
})();
