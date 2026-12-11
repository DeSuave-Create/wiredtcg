/* Classic menu first paint guard. The initial document never exposes its unstyled shell. */
(function(w){'use strict';
 const d=w.document,root=d.documentElement;
 let completed=false;
 function fail(){if(completed)return;root.dataset.menuBoot='error';}
 const watchdog=w.setTimeout(fail,8000);
 function decode(img){return typeof img.decode==='function'?img.decode().catch(()=>{}):Promise.resolve();}
 async function ready(){
  if(completed)return;
  // Run after all synchronous DOMContentLoaded subscribers and their microtasks.
  await Promise.resolve();
  const style=root.dataset.wiredStyle;
  if(!style||!d.getElementById('wired-v091-launch-cards')?.children.length){fail();return;}
  const scene=new w.Image();scene.src=`assets/ui/style-tile-${style}.webp`;
  const images=[scene,...d.querySelectorAll('#wired-showcase-img,.wired-v091-launch-choice img,[data-style-option] img')];
  // Decode visible menu artwork; allow slow/broken images to degrade without trapping users.
  let timer;await Promise.race([Promise.all(images.map(decode)),new Promise(r=>{timer=w.setTimeout(r,2200);})]);w.clearTimeout(timer);
  completed=true;w.clearTimeout(watchdog);root.dataset.menuBoot='ready';
 }
 w.WiredMenuFirstRender={ready};
})(window);
