/* WIRED v0.91.6 — AI strategic network recovery.
 * FFA AI now considers a legal equipment move before playing cards.
 * Specifically, reconnect Cables stranded under a DISABLED Switch to a
 * healthy Switch when that relocation restores at least one mining Computer.
 * No new move type, bonus, scoring rule, or hidden-hand access.
 */
(function(root,factory){
 const api=factory(root);
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.WiredAIRecovery=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
 'use strict';
 const cap=t=>t==='cable2'?2:t==='cable3'?3:0;
 function candidates(game,i){
  const p=game?.players?.[i];
  if(!p||p.human||game.ended||game.current!==i||game.event||!game.can(p,true))return [];
  const before=game.mining(p),out=[];
  const active=p.equipment.filter(n=>n.type==='switch'&&n.issues.length===0);
  for(const cable of p.equipment){
   if(!cap(cable.type)||cable.issues.length)continue;
   const old=p.equipment.find(n=>n.id===cable.parent);
   if(!old||old.type!=='switch'||old.issues.length===0)continue;
   for(const target of active){
    if(target.id===old.id||!game.parentOK(p,cable,target,cable.id))continue;
    // Evaluate using the actual FFA scoring function, then restore the board.
    // This simulation spends no moves or cards.
    const originalParent=cable.parent;
    let regained=0;
    try{cable.parent=target.id;regained=game.mining(p)-before;}
    finally{cable.parent=originalParent;}
    if(regained>0)out.push({from:cable.id,to:target.id,regained,
      priority:30+regained*15});
   }
  }
  return out.sort((a,b)=>b.priority-a.priority||a.from-b.from||a.to-b.to);
 }
 function install(){
  const Game=root.WiredFFA?.Game;
  if(!Game||Game.prototype._wired0916Recovery)return false;
  Game.prototype._wired0916Recovery=true;
  const oldStep=Game.prototype.aiStep;
  if(typeof oldStep==='function')Game.prototype.aiStep=function(){
   const p=this.players[this.current],available=candidates(this,this.current);
   if(available.length){
    const move=available[0],r=this.relocate(this.current,move.from,move.to);
    if(r.ok){
     if(!this._pacedAITurn||this._pacedAITurn.actor!==this.current||this._pacedAITurn.turn!==this.turn)
      this._pacedAITurn={actor:this.current,turn:this.turn,actions:0};
     this._pacedAITurn.actions++;
     return {ok:true,action:true,actor:this.current,card:null,kind:'reconnect',
      regained:move.regained,actions:1};
    }
   }
   return oldStep.call(this);
  };
  const oldTurn=Game.prototype.aiTurn;
  Game.prototype.aiTurn=function(){
   const actor=this.current;
   if(!this.players[actor]||this.players[actor].human||this.ended||this.event)
    return oldTurn.call(this);
   let moved=0;
   // The normal engine still owns card play, hand refresh, scoring and turn end.
   for(let guard=0;guard<7;guard++){
    const options=candidates(this,actor);
    if(!options.length)break;
    const choice=options[0];
    if(!this.relocate(actor,choice.from,choice.to).ok)break;
    moved++;
   }
   const result=oldTurn.call(this);
   if(result?.ok)return {...result,actions:(result.actions||0)+moved,recoveryMoves:moved};
   return result;
  };
  return true;
 }
 install();
 return {candidates,install};
});
