/* WIRED v0.91.7 — AI action-speed preference, not AI strategy.
 * 1x readable default, 2x accelerated, 4x turbo / near-instant.
 * All move and event rules remain owned by their established game engines.
 */
(function(root,factory){
 const api=factory(root);
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root.document)api.mount();
 root.WiredAISpeed=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
 'use strict';
 const KEY='wired.aiSpeed';
 const SPEEDS=[1,2,4];
 // 4x favors nearly instant AI turns as requested; 2x is half the normal delay.
 const FACTORS={1:1,2:.5,4:.07};
 const valid=v=>SPEEDS.includes(Number(v));
 let speed=1,chosen=false;
 try{const v=root.localStorage?.getItem(KEY);if(valid(v))speed=Number(v)}catch(_){}
 function scale(ms){
  const base=Math.max(0,Number(ms)||0);
  return Math.round(base*FACTORS[speed]);
 }
 function sync(){
  const b=root.document?.getElementById('wired-ai-speed');if(!b)return;
  b.textContent='AI SPEED '+speed+'×';
  b.dataset.speed=String(speed);
  b.setAttribute('aria-label','AI action speed '+speed+' times; click to change');
  b.setAttribute('aria-valuetext',speed+' times');
  b.title='AI SPEED: '+speed+'× · click to cycle 1× → 2× → 4×';
 }
 function set(v,save=true){
  if(!valid(v))return speed;
  speed=Number(v);if(save){chosen=true;
   try{root.localStorage?.setItem(KEY,String(speed))}catch(_){}
   if(root.location&&/^https?:$/.test(root.location.protocol))root.WiredWeb?.request('/__wired/appearance',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({aiSpeed:speed})
   })?.catch?.(()=>{});
  }
  sync();return speed;
 }
 function cycle(){return set(SPEEDS[(SPEEDS.indexOf(speed)+1)%SPEEDS.length])}
 function mount(){
  const d=root.document;if(!d)return;
  function boot(){
   const bar=d.querySelector('.ffa-header-right')||d.querySelector('header > div:last-child');
   if(!bar||d.getElementById('wired-ai-speed'))return;
   const btn=d.createElement('button');btn.id='wired-ai-speed';btn.type='button';btn.className='wired-ai-speed';
   const before=d.getElementById('fx-sound-toggle');
   if(before&&before.parentNode===bar)bar.insertBefore(btn,before);else bar.prepend(btn);
   btn.addEventListener('click',cycle);sync();
   if(root.location&&/^https?:$/.test(root.location.protocol))root.WiredWeb?.request('/__wired/appearance',{cache:'no-store'})?.then(r=>r.ok?r.json():null).then(data=>{
    if(!chosen&&valid(data?.aiSpeed))set(data.aiSpeed,false);
   }).catch(()=>{});
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 }
 return {get:()=>speed,set,cycle,scale,mount,FACTORS};
});
