/* WIRED v0.91.5 — Natural AI pacing for browser presentation.
 * Core gameplay files and AI planners remain untouched. This adapter schedules
 * their legal actions one at a time, letting the browser paint between moves.
 */
(function(){
 'use strict';
 const AI_ACTION_MS=1275;
 // FFA: add a per-card action interface WITHOUT replacing the tested aiTurn().
 if(window.WiredFFA?.Game){
  window.WiredFFA.Game.prototype.aiStep=function(){
   const i=this.current,p=this.players[i];
   if(p.human||this.ended||this.dynamic?.pending||this.pendingDraw)return {ok:false,error:'Not an AI turn or draw is pending'};
   if(this.event){this.autoRespond();if(this.event)return {ok:true,waiting:true};}
   const previous=this._pacedAITurn;
   if(!previous||previous.actor!==i||previous.turn!==this.turn)
    this._pacedAITurn={actor:i,turn:this.turn,actions:0};
   const state=this._pacedAITurn;
   if(state.actions<7&&this.can(p,true)){
    const options=this.aiOptions(i);
    if(options.length){
     const choice=this.aiChoice(i,options);
     const card=choice.relocate?null:p.hand[choice.h];
     const played=this.executeAIAction(i,choice);
     if(played.ok){
      state.actions++;
      return {ok:true,action:true,actor:i,card,actions:1,waiting:!!this.event};
     }
    }
   }
   // Preserve FFA AI discard/hand refresh and end-of-turn mine routine.
   this.aiDiscard(i,state.actions);
   const actions=state.actions;
   this._pacedAITurn=null;
   return {...this.endTurn(i),actions,turnCompleted:true};
  };
 }
 // Solo: run the ORIGINAL validated planner one decision per frame and use
 // its existing action/turn functions. The original inline gameplay code is
 // untouched, including all event, hand, score and winner rules.
 if(typeof window.runAITurn==='function'&&typeof window.WiredStrategy!=='undefined'){
  let state=null,timer=null;
  window.runAITurn=function wiredPacedSoloAITurn(){
   if(!g||g.ended||g.player!==1){state=null;return;}
   if(g.audit||g.hunter||g.dynamic?.pending)return;
   if(timer){clearTimeout(timer);timer=null;}
   if(!state||state.game!==g||state.turn!==g.turn)
    state={game:g,turn:g.turn,steps:0,actionsTaken:0,repeats:new Set()};
   const current=state,ai=g.players[1];
   function step(){
    timer=null;
    if(!g||g!==current.game||g.ended||g.player!==1){
     if(state===current)state=null;
     return;
    }
    if(g.audit||g.hunter||g.dynamic?.pending)return;
    if(current.steps<5&&(g.moves>0||fieldBonusRemaining(ai)>0)){
     const snapshot=WiredStrategy.publicSnapshot(g,idSeq+1);if(soloDifficultyLevel()===5)snapshot.cardKnowledge=WiredTactics.count(g,1);
     const result=WiredStrategy.decide(snapshot,...soloPlanningSettings(),soloDifficultyLevel());
     const chosen=result.action;
     if(chosen){
      const legal=WiredStrategy.options(snapshot,soloDifficultyLevel());
      const signature=JSON.stringify(chosen);
      if(legal.some(x=>JSON.stringify(x)===signature)&&
         !(current.repeats.has(signature)&&chosen.kind==='move')){
       current.repeats.add(signature);
       const playedCard=chosen.kind==='move'?null:ai.hand[chosen.i];
       if(performAI(chosen)){
        if(playedCard)window.WiredPhysical?.action({actor:1,kind:chosen.kind,node:chosen.node,type:playedCard,src:art(playedCard)});
        current.steps++;current.actionsTaken++;
        render(); // Show the completed action before continuing.
        if(g.audit||g.hunter||g.dynamic?.pending)return; // Existing event UI controls the pause.
        timer=window.setTimeout(step,Math.max(window.WiredPhysical?.duration()||0,(window.WiredPhysical?.remaining()||0)+24,window.WiredAISpeed?.scale(AI_ACTION_MS)??AI_ACTION_MS));
        return;
       }
      }
     }
    }
    // Original Solo end-of-AI-turn calculation and win check, unchanged.
    g.stats[1].maxTurnMoves=Math.max(g.stats[1].maxTurnMoves||0,current.actionsTaken);
    aiDiscardPhase(current.actionsTaken);
    draw(ai,6);
    const gain=WiredDynamic.score(g,1,mineCount(ai));ai.score+=gain;
    msg(`🤖 ${ai.name} mined ${gain} Bitcoin; total ${ai.score}.`);
    if(gain>0)WiredFX.score(1,gain);
    state=null;
    if(checkWin(ai))return;
    g.player=0;g.turn++;g.moves=3;g.players[0].fieldUsed=0;
    selection=null;view='self';render();
   }
   step();
  };
 }
 window.WiredAIPacing={actionDelayMs:AI_ACTION_MS};
})();
