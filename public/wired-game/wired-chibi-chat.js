/* Targeted, presentation-only opponent reactions. No private cards or trigger reads. */
(function(root){'use strict';
 const lines={
  "audit": [
    "Really? You're auditing me already?",
    "An audit? On MY company?",
    "Couldn't you have waited until next round?",
    "My paperwork is perfectly fine, thank you.",
    "Oh, come on. Not an audit!",
    "Do you have a warrant for that?",
    "This is a surprise inspection, isn't it?",
    "I knew I should've hired an accountant.",
    "You're really going after my computers?",
    "Fine. Let's see your evidence."
  ],
  "hacked": [
    "Great. There goes my network.",
    "Did you just hack my equipment?",
    "Hey! Stay out of my network!",
    "That was a perfectly good machine!",
    "Oh, that's playing dirty.",
    "I see what you're doing over there.",
    "Seriously? My system was running fine!",
    "I'll remember that little stunt.",
    "Who gave you my password?",
    "My IT department is NOT amused."
  ],
  "outage": [
    "Hey! I was using that!",
    "Who turned off the lights?",
    "My power bill was paid!",
    "Did you just pull the plug?",
    "Great, everything's gone dark.",
    "Not the power supply!",
    "That's one way to ruin my day.",
    "Couldn't you target someone else's grid?",
    "I need a very long extension cord.",
    "Well, that's a shocking development."
  ],
  "newhire": [
    "Who let the rookie touch my equipment?",
    "That's why we have training!",
    "Please tell me they didn't press that button.",
    "First day and already a disaster.",
    "Who approved this hire?",
    "Great. Another training session.",
    "Someone needs an orientation.",
    "My equipment is not a practice station!",
    "I should've checked their references.",
    "You're sending me your interns now?"
  ],
  "hunter": [
    "Stop trying to steal my employees!",
    "Hey! That's MY specialist!",
    "Recruit from your own company!",
    "Hands off my team, please.",
    "You're poaching my best people?",
    "We offer excellent benefits, you know.",
    "Don't even think about leaving us!",
    "My hiring budget can't take this.",
    "That's a hostile recruitment strategy.",
    "I thought we had a non-compete!"
  ],
  "seal": [
    "You really didn't give me a choice.",
    "An offer they can't refuse? Seriously?",
    "That's a ruthless contract.",
    "No negotiation at all?",
    "I can't even counter that!",
    "Well, that's quite a power move.",
    "I hope you're paying them overtime.",
    "You've already signed the paperwork?!",
    "That deal was way too good.",
    "Fine. Take your new employee."
  ],
  "repeatHack": [
    "Wow, hack number {count}? Seriously?",
    "That's {count} hacks on ME now!",
    "Again? Are you keeping count? I am.",
    "My network is not your playground!",
    "You really like that Hack card, huh?",
    "Can I get a break from your keyboard?",
    "Hack number {count}. What a day.",
    "At this point you owe me tech support.",
    "You're making this personal, aren't you?",
    "Okay, officially tired of these hacks."
  ],
  "repeatTarget": [
    "Hey, pick on someone your own size!",
    "Do you know there are other opponents?",
    "What did I ever do to you?",
    "Again? You're really focusing on me!",
    "Could you give my board a break?",
    "I get it. You don't like my company.",
    "Is this a personal grudge now?",
    "I'm starting to feel singled out.",
    "My poor board hasn't recovered yet!",
    "You and I need to have a talk."
  ],
  "blocked": [
    "Nice try. Not getting through my defenses.",
    "Not today!",
    "That's what protection is for.",
    "My team saw that coming.",
    "You'll need a better plan.",
    "Denied. Next!",
    "Good thing I came prepared.",
    "My defenses are doing their job.",
    "All that effort for nothing?",
    "Better luck next time."
  ]
};
 const D=root.WiredDialogue||(typeof module!=='undefined'&&module.exports?require('./wired-dialogue.js'):null);
 for(const [key,pool] of Object.entries(D?.extra||{}))lines[key].push(...pool);
 const observerLines={
  "audit": [
    "An audit? Glad my door is closed.",
    "Someone's accounting team is having a long day.",
    "Better their computers than mine.",
    "Oof. That's a serious inspection.",
    "I suddenly feel the need to organize my receipts.",
    "An audit at this hour? Ruthless.",
    "That could slow them down nicely.",
    "I think I'll reschedule my lunch break.",
    "Watching this from a very safe distance.",
    "Well, somebody's getting a surprise review."
  ],
  "hacked": [
    "Thank goodness you're hacking them, not me!",
    "Remind me to change my password.",
    "That's one way to disrupt the competition.",
    "My firewall and I are suddenly best friends.",
    "Ouch. Glad that's not my machine.",
    "I see the gloves have come off.",
    "Somebody's helpdesk just got busy.",
    "That network has seen better days.",
    "I'll be over here minding my own business.",
    "Note to self: never annoy your IT department."
  ],
  "outage": [
    "Glad my lights are still on.",
    "Somebody owes them a flashlight.",
    "That'll put a dent in their power bill.",
    "Suddenly my backup plan looks pretty good.",
    "I'm not touching that power switch.",
    "Well, that was an electrifying move.",
    "Their coffee machine better still work.",
    "I'll enjoy my electricity while it lasts.",
    "Looks like the grid has chosen a side.",
    "Better their blackout than mine."
  ],
  "newhire": [
    "That rookie is having quite a first day.",
    "I suddenly appreciate our training program.",
    "Somebody needs an orientation manual.",
    "Please keep that intern away from my network.",
    "HR is going to hear about this.",
    "That's an unusual way to introduce a colleague.",
    "A little less enthusiasm next time, rookie.",
    "Glad my equipment isn't the training exercise.",
    "I wonder who approved that onboarding plan.",
    "That is NOT how you make a first impression."
  ],
  "hunter": [
    "Recruitment season just got interesting.",
    "Glad nobody's knocking on our door.",
    "I should probably review our benefits package.",
    "That's a bold recruitment strategy.",
    "Everybody guard your employee directory.",
    "I hope their team has an exit interview.",
    "The job market is heating up.",
    "Somebody just got a very tempting offer.",
    "I'm keeping my staff away from that recruiter.",
    "This is why we have retention bonuses."
  ],
  "seal": [
    "That contract looks rather final.",
    "Remind me to read the fine print.",
    "That's one formidable sales pitch.",
    "I'm staying out of that negotiation.",
    "Glad my employees haven't signed anything.",
    "Somebody brought the big contract.",
    "That's a very persuasive seal.",
    "I think my legal team needs a bigger budget.",
    "Business is getting fierce today.",
    "I'll keep my signature to myself, thanks."
  ],
  "blocked": [
    "Well defended!",
    "That defense earned its paycheck.",
    "Looks like someone came prepared.",
    "Nice counter. I'm taking notes.",
    "Oof, that attack went nowhere.",
    "That's why you invest in protection.",
    "The defense department deserves a raise.",
    "A little planning goes a long way.",
    "Not quite the result you wanted, huh?",
    "Impressive. They saw that coming."
  ],
  "build": [
    "Yeah, that's a good move.",
    "Building a network? I respect that.",
    "Looks like someone's expanding.",
    "That infrastructure is coming along.",
    "I should probably build faster.",
    "A solid foundation. Noted.",
    "That could become a formidable network.",
    "Interesting investment. Let's see where it goes.",
    "Somebody's got a construction budget.",
    "I'll be keeping an eye on that setup."
  ],
  "hire": [
    "A new specialist? Interesting choice.",
    "Someone's investing in their workforce.",
    "That's a respectable hire.",
    "I see your HR department is busy.",
    "New talent changes the competition.",
    "I should review my own staffing plan.",
    "A little expertise goes a long way.",
    "Welcome to the competition, new recruit.",
    "That's a useful addition to the team.",
    "I'll remember that new face."
  ],
  "repair": [
    "Back in business, I see.",
    "Good recovery.",
    "That repair was well timed.",
    "Someone called in the tech support.",
    "Nice work getting that sorted.",
    "I was hoping that would stay broken.",
    "That's a rather resilient network.",
    "A good fix is worth the effort.",
    "The helpdesk earns its keep again.",
    "Looks like the setback didn't last."
  ],
  "relocate": [
    "Rearranging the network? Interesting.",
    "A little rewiring never hurt.",
    "That's a tactical change of layout.",
    "Somebody's playing network architect.",
    "I wonder where that connection leads.",
    "Cable management is an art.",
    "Changing the setup already?",
    "Looks like a network renovation.",
    "I'll watch how that new layout works out.",
    "I hope they labeled their cables."
  ],
  "discard": [
    "Making room for something better?",
    "Sometimes you have to let a card go.",
    "A little spring cleaning, I see.",
    "Not every card makes the cut.",
    "That's an interesting choice to discard.",
    "Out with the old, I suppose.",
    "Somebody's trimming their hand.",
    "Let's see what you draw next time.",
    "Clearing space for a new plan?",
    "Even good companies need a cleanup."
  ],
  "trade": [
    "Pleasure doing business, apparently.",
    "Interesting exchange. I'll keep an eye on that.",
    "The market is alive and well.",
    "A deal has been struck. Noted.",
    "Somebody's been negotiating.",
    "Business never sleeps around here.",
    "I wonder how that deal will pay off.",
    "A little cooperation amid all this chaos.",
    "The trading floor is getting busy.",
    "Looks like a handshake settled that one."
  ]
};
 const C=root.WiredDialogueContext||(typeof module!=='undefined'&&module.exports?require('./wired-dialogue-context.js'):null);
 const attacks=new Set(['audit','hacked','outage','newhire','hunter','seal']);
 const newHistory=()=>({total:0,counts:{},picks:{}});
 function chooseReaction(history,action,blocked=false){
  if(!attacks.has(action))return null;
  if(blocked)return {kind:'blocked',count:history.counts[action]||0};
  history.total++;const count=history.counts[action]=(history.counts[action]||0)+1;
  const kind=action==='hacked'&&count>=3?'repeatHack':history.total>=4&&history.total%2===0?'repeatTarget':action;
  return {kind,count};
 }
 function nextLine(history,event){const pool=lines[event.kind];const pick=history.picks[event.kind]||0;history.picks[event.kind]=pick+1;return pool[pick%pool.length].replaceAll('{count}',String(event.count));}
 // Independent speaker lifetimes: a new opponent never clears another's remark.
 const MAX_VISIBLE=4, FADE_MS=350, QUEUE_LIMIT=40;
 const readTime=text=>Math.min(8500,Math.max(4200,1800+String(text).trim().split(/\s+/).length*330));
 function makeScheduler(){
  const active=new Map(),queue=[],started=new Map();let clock=0;
  return {active,queue,
   enqueue(event){
    // Keep only the newest pending spectator comment for a speaker. Never evict an active bubble.
    if(event.observer){const existing=queue.findIndex(e=>e.i===event.i&&e.observer);if(existing>=0)queue.splice(existing,1);}
    if(queue.length>=QUEUE_LIMIT){const low=queue.findIndex(e=>e.observer);if(low>=0)queue.splice(low,1);else if(event.observer)return;else queue.shift();}
    queue.push({...event,queuedAt:clock});
   },
   advance(dt,visible){clock+=Math.max(0,dt);for(let j=queue.length-1;j>=0;j--)if(clock-queue[j].queuedAt>(queue[j].observer?9000:18000))queue.splice(j,1);for(const [i,item] of active)if(visible(i,item))item.elapsed+=Math.max(0,dt);},
   expired(){return [...active].filter(([,item])=>item.elapsed>=item.duration+FADE_MS).map(([i])=>i);},
   take(canShow){if(active.size>=MAX_VISIBLE)return null;const ready=e=>!active.has(e.i)&&canShow(e)&&(!e.after||((started.has(e.after)&&clock-started.get(e.after)>=500)||clock-e.queuedAt>=(e.observer?2600:1600)));let index=queue.findIndex(e=>!e.observer&&ready(e));if(index<0)index=queue.findIndex(ready);if(index<0)return null;const event=queue.splice(index,1)[0];if(event.chain){started.set(event.chain,clock);if(started.size>80)started.delete(started.keys().next().value);}const item={event,elapsed:0,duration:readTime(event.text)};active.set(event.i,item);return item;},
   clear(){active.clear();queue.length=0;started.clear();clock=0;}
  };
 }
 let match=null,histories=new Map(),observerHistory=new Map(),observerCursor=0,context=C.create(),chainSerial=0,scheduler=makeScheduler(),interval=0,lastTick=0;
 function remove(i){scheduler.active.get(i)?.bubble?.remove();scheduler.active.delete(i);}
 function reset(){clearInterval(interval);interval=0;for(const i of scheduler.active.keys())remove(i);scheduler.clear();match=null;histories=new Map();observerHistory=new Map();observerCursor=0;context=C.create();chainSerial=0;lastTick=0;}
 function sync(s){if(match!==s){reset();match=s;}}
 function enqueue(event){scheduler.enqueue(event);if(!interval){lastTick=Date.now();interval=setInterval(tick,100);}}
 function observerSeats(players,actor,target){return players.map((p,i)=>i).filter(i=>i>0&&i!==actor&&i!==target&&players[i].human!==true);}
 function observerLine(history,kind){const pool=observerLines[kind];if(!pool)return null;const n=history[kind]||0;history[kind]=n+1;return pool[n%pool.length];}
 function ai(s,i){return i>0&&!!s.players[i]&&s.players[i].human!==true;}
 function style(){return document.documentElement.dataset.wiredStyle||'classic';}
 function difficulty(s){return s.aiLevel||Number((window.WiredMatchConfig?window.WiredMatchConfig.params():new URLSearchParams(location.search)).get('difficulty'))||3;}
 function contextual(s,i,role,kind,rival,extra={}){return C.reaction(context,{seat:i,role,kind,rival:s.players[rival]?.name,character:root.WiredV091?.aiCharacter(i),style:style(),level:difficulty(s),...extra});}
 function speak(s,i,kind,text,observer=false,extra={}){if(text&&ai(s,i))enqueue({i,kind,text,observer,at:Date.now(),...extra});}
 function commentOnAction(s,actor,kind,target=null,after=null){
  if(!D?.enabled()||typeof document==='undefined'||!s?.players||s.ended||!observerLines[kind]||s.players[0]?.human===false)return;
  sync(s);const turn=s.turn??0;
  if(ai(s,actor)&&!attacks.has(kind)&&kind!=='blocked'&&C.allowRoutine(context,actor,turn))speak(s,actor,kind,contextual(s,actor,'actor',kind,target),true);
  if(kind==='trade'&&ai(s,target)&&C.allowAmbient(context,target,turn))speak(s,target,kind,contextual(s,target,'actor',kind,actor),true);
  const seats=observerSeats(s.players,actor,target);if(!seats.length)return;
  // Keep human actions and major rival encounters visible; do not narrate every AI build.
  if(actor!==0&&target!==0&&!attacks.has(kind)&&kind!=='blocked'&&kind!=='trade')return;
  const start=observerCursor++%seats.length;const ordered=seats.slice(start).concat(seats.slice(0,start));
  const i=ordered.find(j=>!scheduler.active.has(j)&&!scheduler.queue.some(e=>e.i===j)&&context.ambient.get(j)!==turn);if(i===undefined||!(attacks.has(kind)||kind==='blocked'||kind==='trade'?C.allowAmbient(context,i,turn):C.allowRoutine(context,i,turn)))return;
  let h=observerHistory.get(i);if(!h){h={};observerHistory.set(i,h)}
  speak(s,i,kind,C.pick(context,i,'observer:'+kind,observerLines[kind]),true,{after});
 }
 function reactToAction(s,actor,target,action,blocked=false){
  if(!D?.enabled()||typeof document==='undefined'||!s?.players||s.ended||!s.players[actor]||!s.players[target]||actor===target||!attacks.has(action))return;
  sync(s);const count=C.remember(context,actor,target,action,blocked);
  const chain=ai(s,actor)?++chainSerial:null;const reply=ai(s,target)?++chainSerial:null;
  if(chain)speak(s,actor,action,contextual(s,actor,'actor',action,target,{blocked,count}),false,{chain});
  if(ai(s,target)){
   let h=histories.get(target);if(!h){h=newHistory();histories.set(target,h)}
   const event=chooseReaction(h,action,blocked);if(event){const fallback=()=>C.pick(context,target,'target:'+event.kind,lines[event.kind].map(v=>v.replaceAll('{count}',String(event.count))),v=>v.replace(/\b\d+\b/g,'{number}'));const text=count>=3||blocked||h.total%2===1?contextual(s,target,'target',action,actor,{blocked,count}):fallback();speak(s,target,event.kind,text||fallback(),false,{after:chain,chain:reply});}
  }
  if(reply||chain)commentOnAction(s,actor,blocked?'blocked':action,target,reply||chain);else commentOnAction(s,actor,blocked?'blocked':action,target);
 }
 const huntLines={"recruitTarget": ["Fine! I hope you're paying them overtime!", "My staff directory just got shorter.", "We only just ordered their business cards!", "That's one expensive resignation.", "I hope they kept their old parking pass.", "There goes my employee of the month.", "My HR department is going to need a moment.", "We should have offered better dental coverage.", "Please at least forward their emails.", "I suppose it's time to post a vacancy."], "discardTarget": ["YOU DIDN'T EVEN WANT MY EMPLOYEE?!", "You stole my employee just to fire them?!", "That's corporate sabotage!", "That was a recruitment meeting, not a demolition!", "My entire department is offended.", "Couldn't you have just sent a rude email?", "Wow. That was completely unnecessary.", "You're taking layoffs to a whole new level.", "HR wants to have a very long talk with you.", "You really went through all that just to discard them?"], "recruitObserver": ["Nice acquisition. That's a useful specialist.", "Their loss, your gain.", "That hiring strategy actually paid off.", "Better update our retention policies.", "A little corporate rivalry never hurt anyone. Probably.", "That was a well-timed recruitment move.", "I'm reviewing our employee benefits as we speak.", "Now that's a competitive job offer.", "Their board is looking a little emptier.", "I'm keeping my staff on high alert."], "discardObserver": ["Remind me never to apply for a job there.", "Wow. That was personal.", "They didn't even need the employee! Brutal.", "Somebody's going to have a difficult exit interview.", "Note to self: never accept a surprise job offer.", "That was less recruiting and more corporate warfare.", "I suddenly feel very protective of my team.", "Glad that wasn't my department.", "That is one aggressive HR policy.", "I didn't know recruiting came with a shredder."]};
 function huntOutcome(s,actor,target,decision){
  if(!D?.enabled()||typeof document==='undefined'||!s?.players||s.ended||!s.players[actor]||!s.players[target]||!['recruit','discard'].includes(decision))return;
  sync(s);const seats=observerSeats(s.players,actor,target);
  const speak=(i,kind,observer)=>{let h=observerHistory.get(i);if(!h){h={};observerHistory.set(i,h)}const cursor=h[kind]||0;h[kind]=cursor+1;const pool=huntLines[kind];enqueue({i,kind,text:C.pick(context,i,kind,pool),observer,at:Date.now()})};
  if(ai(s,target))speak(target,decision+'Target',false);if(seats.length)speak(seats[observerCursor++%seats.length],decision+'Observer',true);
 }
 function portraitFor(i){return [...document.querySelectorAll(`.wired-v091-opponent[data-player-index="${i}"]`)].find(el=>{const r=el.getBoundingClientRect();const clip=el.closest('#gallery-scoreboard')?.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&(!clip||(r.top>=clip.top-2&&r.bottom<=clip.bottom+2));});}
 function bubblePosition(r,w,h,occupied,width,height,preferRight=false){
   const side=preferRight&&r.right+w+14<=width?'right':r.left>w+16?'left':'right';const x=Math.max(5,Math.min(width-w-5,side==='left'?r.left-w-9:r.right+9));
   const ideal=Math.max(5,Math.min(height-h-5,r.top+r.height*.35-h*.5));
   const candidates=[ideal,...occupied.flatMap(b=>[b.bottom+7,b.top-h-7])].filter(y=>y>=5&&y+h<=height-5).sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal));
   const y=candidates.find(y=>!occupied.some(b=>x<b.right+5&&x+w>b.left-5&&y<b.bottom+5&&y+h>b.top-5));
   if(y===undefined)return null;
   return {x,y,side};
 }
 function layout(){
  const occupied=[];
  for(const [i,item] of scheduler.active){const bubble=item.bubble,portrait=portraitFor(i);if(!portrait){bubble.hidden=true;continue;}bubble.hidden=false;
   const slot=portrait.closest('.gallery-summary')?.querySelector('.d-chat-slot');
   if(slot){const r=slot.getBoundingClientRect();if(r.width<8||r.height<8){bubble.hidden=true;continue;}
    if(bubble.parentElement!==slot)slot.append(bubble);bubble.dataset.roster='true';bubble.style.setProperty('--d-chat-w',Math.max(1,r.width-2)+'px');bubble.style.setProperty('--d-chat-h',Math.max(1,r.height-2)+'px');
    bubble.style.left='1px';bubble.style.top=(1+Math.max(0,(r.height-bubble.offsetHeight-2)/2))+'px';bubble.title=item.event.text;
    bubble.style.opacity=String(Math.max(0,1-Math.max(0,item.elapsed-item.duration)/FADE_MS));continue;}
   if(bubble.parentElement!==document.body)document.body.append(bubble);
   delete bubble.dataset.roster;
   const r=portrait.getBoundingClientRect(),w=bubble.offsetWidth,h=bubble.offsetHeight;
   const pos=bubblePosition(r,w,h,occupied,innerWidth,innerHeight,document.documentElement.dataset.hf49==='true');
   if(!pos){bubble.hidden=true;continue;}
   const {x,y,side}=pos;
   bubble.dataset.side=side;bubble.style.left=x+'px';bubble.style.top=y+'px';bubble.style.setProperty('--chat-tail-y',Math.max(8,Math.min(h-8,r.top+r.height*.35-y))+'px');occupied.push({left:x,right:x+w,top:y,bottom:y+h});
   bubble.style.opacity=String(Math.max(0,1-Math.max(0,item.elapsed-item.duration)/FADE_MS));
  }
 }
 function show(item){const event=item.event;const bubble=document.createElement('div');bubble.className='wired-chibi-chat';bubble.setAttribute('role','status');bubble.dataset.playerIndex=String(event.i);bubble.textContent=event.text;document.body.append(bubble);item.bubble=bubble;}
 function tick(){
  if(!D.enabled()||!match||match.ended){reset();return;}
  const now=Date.now(),dt=Math.min(250,Math.max(0,now-lastTick));lastTick=now;
  // Modal encounters have their own dialogue; pause battlefield reading time while obscured.
  if(document.hidden||document.querySelector('dialog[open]'))return;
  scheduler.advance(dt,(i,item)=>!item.bubble.hidden&&!!portraitFor(i));
  for(const i of scheduler.expired())remove(i);
  let item;if(!(root.WiredPhysical?.remaining?.()>0))while((item=scheduler.take(e=>!!portraitFor(e.i))))show(item);
  layout();
  if(!scheduler.queue.length&&!scheduler.active.size){clearInterval(interval);interval=0;}
 }
 function observe(s){if(!s?.players)return;sync(s);if(s.ended){reset();return;}
  const scores=s.players.map(p=>Number(p.score)||0),target=Number(s.target)||root.WiredDynamic?.threshold?.(s)||25;
  const events=C.scoreEvents(context,scores,target);
  if(D?.enabled())for(const event of events){const seat=ai(s,event.i)?event.i:observerSeats(s.players,event.i,null)[0];if(seat!==undefined)speak(s,seat,event.kind,C.scoreLine(context,seat,event,s.players[event.i].name,difficulty(s)),false);}
  if(scheduler.active.size&&!document.querySelector('dialog[open]'))layout();} 
 function globalEvent(s,id){if(!D.enabled()||!s?.players||s.ended)return;sync(s);const i=s.players.findIndex((p,i)=>i>0&&p.human!==true);if(i<1)return;enqueue({i,text:D.pick(id),at:Date.now()});}
 root.WiredChibiChat={observe,reset:(s)=>{if(!s||s!==match)reset();},reactToAction,globalEvent,commentOnAction,huntOutcome};
 if(typeof module!=='undefined'&&module.exports)module.exports={huntLines,observerLines,observerSeats,observerLine,lines,newHistory,chooseReaction,nextLine,makeScheduler,readTime,FADE_MS,MAX_VISIBLE,bubblePosition};
})(typeof window!=='undefined'?window:globalThis);
