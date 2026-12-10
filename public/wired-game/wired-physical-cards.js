/* Presentation only: public board differences, never inspect a rival's hand. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WiredPhysical=api.install(root);})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
function publicCards(players){const out=new Map();players.forEach((p,side)=>{for(const n of p.equipment||[]){out.set('e:'+n.id,{side,id:n.id,type:n.type,kind:'equipment',parent:n.parent});const counts={};for(const t of n.issues||[]){const i=counts[t]||0;counts[t]=i+1;out.set(`i:${n.id}:${t}:${i}`,{side,id:n.id,type:t,kind:'issue',index:i});}}for(const c of p.classes||[])out.set('c:'+c.id,{side,id:c.id,type:c.type,kind:'class'});});return out;}
function changes(before,after){const out=[];for(const [key,n] of after){const old=before.get(key);if(!old)out.push({key,kind:'enter',card:n});else if(old.side!==n.side||(n.kind==='equipment'&&old.parent!==n.parent))out.push({key,kind:'move',card:n,old});}return out;}
function flightDuration(mode,speed=1,ai=true){if(mode==='reduced')return 0;const base=mode==='fast'?300:540;if(!ai)return base;return Math.max(mode==='fast'?180:220,Math.round(base/Math.max(1,speed)));}
// One physical trajectory for all modes. Lift, travel, then settle, including depth.
function flightFrames(dx,dy,turn){const tilt=dx===0?0:Math.sign(dx)*5;return [
 {transform:`translate(${dx}px,${dy}px) rotate(${tilt}deg) scale(.98)`,filter:'drop-shadow(0 2px 2px #0008)',offset:0,easing:'ease-out'},
 {transform:`translate(${dx*.88}px,${dy*.88-10}px) rotate(${tilt}deg) scale(1.06)`,filter:'drop-shadow(0 12px 7px #0008)',offset:.2,easing:'cubic-bezier(.3,0,.3,1)'},
 {transform:`translate(${dx*.12}px,${dy*.12-5}px) rotate(${turn*.9}deg) scale(1.025)`,filter:'drop-shadow(0 8px 5px #0008)',offset:.8,easing:'ease-out'},
 {transform:`translate(0px,0px) rotate(${turn}deg) scale(1)`,filter:'drop-shadow(0 2px 2px #0008)',offset:1}];}
// Equipment has exactly two keyframes. No overshoot, bounce, tilt, lift or settle.
const EQUIPMENT_EASING='cubic-bezier(.25,.1,.25,1)';
function equipmentFrames(dx,dy,sx=1,sy=1){return [
 {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,offset:0},
 {transform:`translate(0px,0px) scale(1,1)`,offset:1}];}
function install(w){const d=w.document;let prior=null,actor=0,session=null,positions=new Map(),hand=[],pending=new Map(),hint=null,deckCount=null,boards=new Map(),manual=null,equipmentOrigin=null,impactStages=new Map();const page=()=>d.documentElement.dataset.wiredPage;
 const motion=()=>w.WiredMotion?.mode()||'cinematic';const reduced=()=>motion()==='reduced'||w.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=(ai=true)=>flightDuration(reduced()?'reduced':motion(),page()==='lan'?1:(w.WiredAISpeed?.get()??1),ai);
 const remaining=()=>Math.max(0,...[...pending.values()].map(f=>f.end-w.performance.now()));
 function rect(el){if(!el)return null;const r=el.getBoundingClientRect();return r.width>2&&r.height>2&&r.right>0&&r.bottom>0&&r.left<w.innerWidth&&r.top<w.innerHeight?{x:r.left,y:r.top,w:r.width,h:r.height}:null;}
 function visible(list){return [...list].find(e=>rect(e));}
 function board(side,seat){return page()==='solo'?d.querySelector('#svg'+side):page()==='lan'?d.querySelector(side===seat?'#myBoard':'#enemyBoard'):side===seat?d.querySelector('#player-board'):visible(d.querySelectorAll(`#gallery-featured[data-ai="${side}"],.gallery-thumbnail[data-ai="${side}"]`));}
 function liveSvg(side,seat){let b=board(side,seat);if(page()==='ffa'&&!d.getElementById('inspect-modal')?.hidden){if(side===seat)b=d.getElementById('inspect-player-network')||b;else if(Number(d.getElementById('inspect-network')?.dataset.wiredSide)===side)b=d.getElementById('inspect-network')||b;}return b?.matches('svg')?b:b?.querySelector('svg:not(.wired-pre-impact)');}
 function element(c,seat){const b=board(c.side,seat);if(c.kind==='class'){if(page()==='solo')return d.querySelector(`#zones${c.side} [data-wp-class="${c.id}"] img`);if(page()==='lan')return b?.querySelector(`[data-wired-target="class"][data-id="${c.id}"] img`);return b?.querySelector(`[data-wp-class="${c.id}"] img`)||b?.querySelector(`[data-class-node="${c.id}"] img`)||visible(d.querySelectorAll(`.gallery-summary[data-ai="${c.side}"] [data-class-node="${c.id}"] img`));}
 const node=liveSvg(c.side,seat)?.querySelector(page()==='solo'?`[data-wm-node="${c.id}"]`:page()==='lan'?`[data-equip-id="${c.id}"]`:`[data-node="${c.id}"]`);if(!node)return null;if(c.kind==='issue')return node.querySelectorAll(`[data-wp-issue="${c.type}"]`)[c.index]||null;return node.querySelector('image');}
 function url(el){return el?.getAttribute('src')||el?.getAttribute('href')||el?.getAttribute('xlink:href');}
 function center(r){return {x:r.x+r.w/2,y:r.y+r.h/2,w:r.w,h:r.h};}
 function origin(side,seat,type,dest){if(side===seat){const found=hand.find(x=>x.type===type);if(found)return center(found.rect);return {x:Math.min(w.innerWidth-30,Math.max(30,dest.x+dest.w/2)),y:w.innerHeight+26};}
 const b=page()==='ffa'?d.querySelector(`.gallery-summary[data-ai="${side}"]`)||board(side,seat):board(side,seat);const r=rect(b);if(d.documentElement.dataset.hf49==='true'){return {x:r?Math.max(8,r.x+Math.min(24,r.w*.12)):8,y:r?r.y+r.h/2:dest.y+dest.h/2};}if(page()==='ffa'&&r&&r.x>w.innerWidth*.65)return {x:w.innerWidth+32,y:r.y+r.h/2};return {x:r?Math.max(30,Math.min(w.innerWidth-30,r.x+r.w/2)):w.innerWidth*.55,y:-30};}
 const nodeSelector='[data-node],[data-wm-node],[data-equip-id]';
 function nodeId(el){return el.getAttribute('data-node')??el.getAttribute('data-wm-node')??el.getAttribute('data-equip-id');}
 function omitMoving(stage){if(!stage.overlay)return;for(const el of stage.overlay.querySelectorAll(nodeSelector)){if(stage.omit.has(String(nodeId(el))))el.style.opacity='0';}for(const el of stage.overlay.querySelectorAll('[data-wp-child]'))if(stage.omit.has(el.dataset.wpChild)||stage.omit.has(el.dataset.wpParent))el.style.opacity='0';}
 function restoreStage(stage){stage.overlay?.remove();stage.live?.classList.remove('wired-impact-pending');stage.host?.classList.remove('wired-impact-host');stage.overlay=null;stage.live=null;stage.host=null;}
 function applyStage(stage,seat){const live=liveSvg(stage.side,seat);if(!live||!rect(live)){restoreStage(stage);return;}if(stage.live===live&&(!stage.snapshot||stage.overlay?.isConnected)){omitMoving(stage);return;}restoreStage(stage);const r=rect(live);stage.live=live;live.classList.add('wired-impact-pending');if(!stage.snapshot)return;
 const old=stage.snapshot.cloneNode(true);old.removeAttribute('id');old.classList.add('wired-pre-impact');old.setAttribute('aria-hidden','true');old.setAttribute('inert','');for(const e of old.querySelectorAll('[id]'))e.removeAttribute('id');
 // Anchor to the SVG's immediate layout host, not the viewport. CSS filters,
 // transforms and paint containment on boards must not displace the snapshot.
 const host=live.parentElement;if(!host)return;if(w.getComputedStyle(host).position==='static'){host.classList.add('wired-impact-host');stage.host=host;}
 const h=host.getBoundingClientRect();Object.assign(old.style,{position:'absolute',left:(r.x-h.left-host.clientLeft+host.scrollLeft)+'px',top:(r.y-h.top-host.clientTop+host.scrollTop)+'px',margin:'0',pointerEvents:'none'});old.style.setProperty('width',r.w+'px','important');old.style.setProperty('height',r.h+'px','important');live.after(old);stage.overlay=old;omitMoving(stage);if(stage.layout)syncLayout(stage);}
 // Existing equipment moves once, on the same timeline as the incoming card.
 // Match screen-space artwork bounds exactly, including viewBox/size changes.
 function syncLayout(stage){if(reduced()||!stage.overlay||!stage.live)return;
 const end=Math.max(0,...[...stage.keys].map(k=>pending.get(k)?.end||0));const now=w.performance.now();stage.layoutStart??=now;const ms=Math.max(1,end-stage.layoutStart);const elapsed=Math.max(0,now-stage.layoutStart);
 const targets=new Map([...stage.live.querySelectorAll(nodeSelector)].map(el=>[String(nodeId(el)),el]));
 for(const el of stage.overlay.querySelectorAll(nodeSelector)){if(stage.omit.has(String(nodeId(el))))continue;const to=targets.get(String(nodeId(el))),img=el.querySelector('image'),a=rect(img),b=rect(to?.querySelector('image')),m=el.parentElement.getScreenCTM?.();if(!a||!b||!m||!m.a||!m.d)continue;
 const base=el.transform?.baseVal?.consolidate()?.matrix||{a:1,b:0,c:0,d:1,e:0,f:0};
 const dx=(b.x-a.x)/m.a,dy=(b.y-a.y)/m.d,sx=b.w/a.w,sy=b.h/a.h;if(Math.hypot(b.x-a.x,b.y-a.y)<.5&&Math.abs(sx-1)<.005&&Math.abs(sy-1)<.005)continue;
 const x=Number(img.getAttribute('x')||0),y=Number(img.getAttribute('y')||0);
 const start=`matrix(${base.a},${base.b},${base.c},${base.d},${base.e},${base.f})`,finish=`matrix(${base.a*sx},${base.b*sx},${base.c*sy},${base.d*sy},${base.e+dx+base.a*x*(1-sx)+base.c*y*(1-sy)},${base.f+dy+base.b*x*(1-sx)+base.d*y*(1-sy)})`;
 el.style.transformOrigin='0 0';el.style.transformBox='view-box';const animation=el.animate([{transform:start},{transform:finish}],{duration:ms,easing:EQUIPMENT_EASING,fill:'both'});animation.currentTime=Math.min(elapsed,ms);}
 // Existing links stay visible for an unchanged layout. For a changed layout,
 // hide only links whose endpoints move, then reveal authoritative links at landing.
 for(const link of stage.overlay.querySelectorAll('[data-wp-child]')){const child=targets.get(link.dataset.wpChild),parent=targets.get(link.dataset.wpParent);const oldChild=[...stage.overlay.querySelectorAll(nodeSelector)].find(n=>String(nodeId(n))===link.dataset.wpChild),oldParent=[...stage.overlay.querySelectorAll(nodeSelector)].find(n=>String(nodeId(n))===link.dataset.wpParent);if(!child||!parent||!oldChild||!oldParent||oldChild.getAnimations().length||oldParent.getAnimations().length)link.style.visibility='hidden';}
 }

 function stageImpact(side,seat,key,node,layout=false,omit=false){const snapshot=boards.get(side);if(!snapshot&&!layout)return;let stage=impactStages.get(side);if(!stage){stage={side,snapshot,keys:new Set(),nodes:new Set(),callbacks:[],omit:new Set(),layout:false};impactStages.set(side,stage);}stage.keys.add(key);stage.nodes.add(node);stage.layout ||= layout;if(omit)stage.omit.add(String(node));applyStage(stage,seat);}
 // No post-landing settle phase: swap the held snapshot for the final graph
 // in the same paint as the flight disappears.
 function releaseStage(key,quiet=false){for(const [side,stage] of impactStages){if(!stage.keys.delete(key)||stage.keys.size)continue;restoreStage(stage);impactStages.delete(side);if(!quiet)for(const callback of stage.callbacks)callback();}}
 function afterImpact(side,node,callback){const stage=impactStages.get(side);if(stage?.nodes.has(node)){stage.callbacks.push(callback);return true;}return false;}
 function finish(key,quiet=false){const old=pending.get(key);if(!old)return;pending.delete(key);old.anim?.cancel();old.sprite.remove();for(const [el,value,priority] of old.hidden.values()) {if(value)el.style.setProperty('visibility',value,priority);else el.style.removeProperty('visibility');}releaseStage(key,quiet);if(!quiet&&old.cue)w.WiredAudio?.play(old.cue);}
 function equipmentDrop(type,id,point){equipmentOrigin=point&&Number.isFinite(point.x)&&Number.isFinite(point.y)?{type,id,point}:null;}
 function takeEquipmentOrigin(c,side,seat,kind){const m=equipmentOrigin;if(side!==seat||c.kind!=='equipment'||!m||m.type!==c.type||(m.id==null?kind!=='enter':m.id!==c.id||kind!=='move'))return null;equipmentOrigin=null;return m.point;}
 function manualDrop(type,node){manual={type,node,until:w.performance.now()+4000};}
 function consumeManual(type,node,side,seat){if(side!==seat||!manual||manual.until<w.performance.now()||manual.type!==type||manual.node!==node)return false;manual=null;return true;}
 function reset(){for(const key of [...pending.keys()])finish(key,true);prior=null;positions.clear();boards.clear();hand=[];session=null;hint=null;deckCount=null;manual=null;equipmentOrigin=null;update.lastRevision=null;}
 function conceal(f,el){el=el?.closest('.wired-issue-layer,.debuff-overlay')||(el?.hasAttribute('data-wp-issue')?el:el?.closest(nodeSelector))||el;if(!el||f.hidden.has(el))return;f.hidden.set(el,[el,el.style.getPropertyValue('visibility'),el.style.getPropertyPriority('visibility')]);el.style.setProperty('visibility','hidden','important');}
 function fly(key,src,from,to,el,delay=0,turn=0,ai=false,cue=null,equipment=false){if(!src||!from||!to||reduced())return false;finish(key);const sprite=d.createElement('img');sprite.className='wired-physical-flight';sprite.alt='';sprite.setAttribute('aria-hidden','true');sprite.src=src;const width=Math.max(12,turn?to.h:to.w),height=Math.max(12,turn?to.w:to.h);const a=center(to),dx=from.x-a.x,dy=from.y-a.y;Object.assign(sprite.style,{left:a.x-width/2+'px',top:a.y-height/2+'px',width:width+'px',height:height+'px'});d.body.append(sprite);const ms=equipment?Math.max(220,Math.min(360,duration(ai))):duration(ai),f={sprite,hidden:new Map(),anim:null,cue,end:w.performance.now()+delay+ms,equipment,target:to};pending.set(key,f);conceal(f,el);try{if(equipment)sprite.classList.add('wired-equipment-flight');f.anim=sprite.animate(equipment?equipmentFrames(dx,dy,(from.w||width)/width,(from.h||height)/height):flightFrames(dx,dy,turn),{duration:ms,delay,easing:equipment?EQUIPMENT_EASING:'linear',fill:'both'});const anim=f.anim;anim.finished.then(()=>{if(pending.get(key)===f&&f.anim===anim)finish(key)},()=>{if(pending.get(key)===f&&f.anim===anim)finish(key,true)});}catch(_){finish(key,true);return false;};return true;}
 function retargetEquipment(key,f,to){if(!f.equipment||!to||!f.anim)return;const t=f.target;if(Math.max(Math.abs(t.x-to.x),Math.abs(t.y-to.y),Math.abs(t.w-to.w),Math.abs(t.h-to.h))<.5)return;
 const current=rect(f.sprite);if(!current)return;const from=center(current),a=center(to),ms=Math.max(1,f.end-w.performance.now());const old=f.anim;
 // Keep the current rendered position, update the destination, and never
 // restart from the hand or from an earlier release point.
 Object.assign(f.sprite.style,{left:to.x+'px',top:to.y+'px',width:to.w+'px',height:to.h+'px'});f.target=to;
 f.anim=f.sprite.animate(equipmentFrames(from.x-a.x,from.y-a.y,from.w/to.w,from.h/to.h),{duration:ms,easing:'ease-out',fill:'both'});const anim=f.anim;old.cancel();anim.finished.then(()=>{if(pending.get(key)===f&&f.anim===anim)finish(key)},()=>{if(pending.get(key)===f&&f.anim===anim)finish(key,true)});}
 function update(players,seat,current,matchKey,deck,publicAction){if(!players?.length)return;if(session!==matchKey){reset();session=matchKey;}
 if(publicAction&&publicAction.revision!==update.lastRevision&&prior){hint={actor:publicAction.side,type:publicAction.card,node:publicAction.targetId,kind:publicAction.kind,src:publicAction.card?'assets/cards/'+publicAction.card+'.webp':null};}if(publicAction)update.lastRevision=publicAction.revision;
 const next=publicCards(players),nextPos=new Map(),nextHand=[],nextBoards=new Map();for(let side=0;side<players.length;side++){const svg=liveSvg(side,seat);if(svg&&rect(svg)){const copy=svg.cloneNode(true);copy.classList.remove('wired-impact-pending');for(const e of copy.querySelectorAll('[style*="visibility"]'))e.style.removeProperty('visibility');nextBoards.set(side,copy);}}for(const [key,c] of next){const el=element(c,seat),r=rect(el);if(r)nextPos.set(key,{rect:r,src:url(el),el});}
 const handEls=d.querySelectorAll('#hand .card,#handcards .hand-card,#hand .handbutton');[...handEls].forEach((el,i)=>{const img=el.querySelector('img'),r=rect(img||el);if(r&&players[seat]?.hand?.[i])nextHand.push({type:players[seat].hand[i],rect:r,src:url(img),el:img,index:i});});
 if(reduced()){completePresentation();}else if(prior&&!d.documentElement.hasAttribute('data-wired-opening')){let delay=0;for(const change of changes(prior,next)){const target=nextPos.get(change.key);if(!target)continue;const c=change.card;
 // Existing floating equipment attached by a newly played parent is not a second card play.
 // Keep it on the held board and let its position and connection settle at the parent's landing.
 if(c.kind==='equipment'&&change.kind==='move'&&c.parent!=null&&!prior.has('e:'+c.parent)&&next.has('e:'+c.parent))continue;
 const previous=positions.get(change.key);const sourceActor=c.kind==='issue'?(hint?.actor??actor):c.side;const source=takeEquipmentOrigin(c,sourceActor,seat,change.kind)??(change.kind==='move'&&previous?center(previous.rect):origin(sourceActor,seat,c.type,target.rect));if(c.kind==='issue'&&consumeManual(c.type,c.id,sourceActor,seat))continue;const turn=c.kind==='issue'?(page()==='ffa'?-90:90):0;if(fly(change.key,target.src,source,target.rect,target.el,c.kind==='equipment'?0:delay,turn,sourceActor!==seat,c.kind==='issue'?null:'card-land',c.kind==='equipment')){if(c.kind==='issue')stageImpact(c.side,seat,change.key,c.id);else if(c.kind==='equipment')stageImpact(c.side,seat,change.key,c.id,true,change.kind==='move');}delay+=Math.min(65,duration()/5);}
 for(const [key,f] of pending){const el=nextPos.get(key)?.el||(f.handIndex!=null&&nextHand.find(h=>h.index===f.handIndex&&h.type===f.handType)?.el);if(el)conceal(f,el);retargetEquipment(key,f,nextPos.get(key)?.rect);}
 // Only animate new local hand cards from the deck if the public deck actually shrank.
 // A trade, audit return, or rerender must not masquerade as a draw.
 if(Number.isFinite(deck)&&Number.isFinite(deckCount)&&deck<deckCount){
 const counts=new Map();for(const h of hand)counts.set(h.type,(counts.get(h.type)||0)+1);let remaining=deckCount-deck;
 for(const h of nextHand){const n=counts.get(h.type)||0;if(n){counts.set(h.type,n-1);continue;}if(!h.src||remaining<=0)continue;const dr=rect(d.querySelector('#ffa-deck-remaining,.hf49-deck')||d.querySelector('#deck,#handcount'));const from=dr?center(dr):{x:w.innerWidth*.5,y:20};const key='draw:'+h.index;if(fly(key,h.src,from,h.rect,h.el,delay,0,false,'card-land')){const f=pending.get(key);f.handIndex=h.index;f.handType=h.type;}remaining--;delay+=65;}
 }
 // A played repair is public but does not stay on the board; show its journey to the repaired node.
 const repairTypes=['helpdesk','secured','powered','trained'];
 if(!hint&&[...prior].some(([key,c])=>c.kind==='issue'&&c.side===seat&&!next.has(key))){const removed=hand.find(h=>repairTypes.includes(h.type)&&hand.filter(x=>x.type===h.type).length>nextHand.filter(x=>x.type===h.type).length);if(removed)hint={actor:seat,type:removed.type,src:removed.src};}
 if(hint?.type&&repairTypes.includes(hint.type)){const removed=[...prior].find(([key,c])=>c.kind==='issue'&&c.side===hint.actor&&!next.has(key));const node=hint.node??removed?.[1].id;const dst=nextPos.get('e:'+node);if(dst&&!consumeManual(hint.type,node,hint.actor,seat)){const key='repair:'+node;if(fly(key,hint.src,origin(hint.actor,seat,hint.type,dst.rect),dst.rect,null,0,0,hint.actor!==seat))stageImpact(hint.actor,seat,key,node);}}
 // A removed public Computer returns to the owner's side; a removed employee goes to discard.
 for(const [key,c] of prior){if(next.has(key)||!['equipment','class'].includes(c.kind))continue;const old=positions.get(key);if(!old)continue;let dest;if(c.kind==='equipment'){const h=c.side===seat?nextHand.find(x=>x.type===c.type):null;const edge=origin(c.side,seat,c.type,old.rect);dest=h?.rect||{x:edge.x-old.rect.w/2,y:edge.y-old.rect.h/2,w:old.rect.w,h:old.rect.h};}else{dest=rect(d.querySelector('.ffa-hand-discard,#dropzone,#discardDrop'));}if(dest&&fly('out:'+key,old.src,center(old.rect),dest,null,delay,0,c.side!==seat,null,c.kind==='equipment')&&c.kind==='equipment')stageImpact(c.side,seat,'out:'+key,c.id,true,true);delay+=65;}

 }
 for(const stage of impactStages.values())applyStage(stage,seat);prior=next;positions=nextPos;boards=nextBoards;hand=nextHand;actor=current;hint=null;deckCount=deck;}
 function action(a){hint=a;}
 function completePresentation(quiet=false){for(const k of [...pending.keys()])finish(k,quiet);}
 w.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{if(reduced())completePresentation()});w.addEventListener('resize',()=>{completePresentation(true);positions.clear();});w.addEventListener('pagehide',()=>reset());
 return {update,reset,action,duration,remaining,afterImpact,manualDrop,equipmentDrop,releasePoint:el=>{const r=rect(el);return r?center(r):null},completePresentation,clearManual:()=>{manual=null;equipmentOrigin=null;}};}
return {publicCards,changes,install,flightDuration,flightFrames,equipmentFrames};});
