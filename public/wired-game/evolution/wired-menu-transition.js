/* Menu-only background crossfade. Latest choice wins; no interrupted flashes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WiredMenuTransition=api.install(root);})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const STYLES=['classic','scifi','tron','space','fantasy','astral'];
const CHARACTERS=['analyst','facilities','fieldtech','hunter','security','supervisor','vendor','seal'];
const scene=s=>`assets/ui/style-tile-${s}.webp`;
function queue(initial,prepare,apply){
 let current=initial,desired=initial,running=null;
 async function drain(){while(desired!==current){const next=desired;await prepare(next);if(next!==desired)continue;await apply(next,current);current=next;}}
 function request(next){if(!STYLES.includes(next))return running||Promise.resolve();desired=next;if(!running)running=Promise.resolve().then(drain).finally(()=>{running=null;});return running;}
 return {request,whenIdle:()=>running||Promise.resolve(),current:()=>current};
}
function install(w){
 const d=w.document,root=d.documentElement,cache=new Map();let layers,front=0,controller,commitStyle,animation;
 const reduced=()=>w.WiredMotion?.mode()==='reduced'||w.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function load(url){if(!cache.has(url)){const image=new w.Image();image.src=url;cache.set(url,Promise.resolve().then(()=>image.decode()).catch(()=>null));}return cache.get(url);}
 function prepare(s){return Promise.all([load(scene(s)),...CHARACTERS.map(c=>load(`assets/menu-characters/${s}/${c}.webp`))]);}
 function init(initial,commit){
  if(controller)return;commitStyle=commit;
  const layer=d.createElement('div');layer.id='wired-menu-scenes';layer.setAttribute('aria-hidden','true');
  layers=[0,1].map(()=>{const el=d.createElement('div');el.className='wired-menu-scene';layer.append(el);return el;});
  layers[0].style.backgroundImage=`url("${scene(initial)}")`;layers[0].style.opacity='1';layers[1].style.opacity='0';d.body.prepend(layer);root.dataset.wiredSceneReady='true';
  controller=queue(initial,prepare,async next=>{
   const old=layers[front],incoming=layers[1-front];incoming.style.backgroundImage=`url("${scene(next)}")`;incoming.style.zIndex='1';old.style.zIndex='0';incoming.style.opacity='0';
   commitStyle(next);
   if(!reduced()){
    animation=incoming.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-in-out',fill:'forwards'});
    try{await animation.finished;}catch(_){}incoming.style.opacity='1';animation.cancel();animation=null;
   }else incoming.style.opacity='1';
   old.style.opacity='0';front=1-front;
  });
  w.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{if(reduced()&&animation)animation.finish();});
  new w.MutationObserver(()=>{if(reduced()&&animation)animation.finish();}).observe(root,{attributes:true,attributeFilter:['data-wired-motion']});
  // Fetch the active scene first. Other scenes are fetched only when selected.
  load(scene(initial));
 }
 return {init,request:s=>controller?.request(s)||Promise.resolve(),whenIdle:()=>controller?.whenIdle()||Promise.resolve()};
}
return {queue,install,scene};
});
