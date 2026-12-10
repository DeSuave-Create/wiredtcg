/* Neutral-zone display only; original card library and rules are unchanged. */
(()=>{
 'use strict';
 const root=document.documentElement;
 const images={classic:'assets/cards/internet.webp',scifi:'assets/ui/internet-scifi.webp',tron:'assets/ui/internet-tron.webp',space:'assets/ui/internet-space.webp',fantasy:'assets/ui/internet-fantasy.webp',astral:'assets/ui/internet-astral.webp'};
 function refresh(){
  const style=root.dataset.wiredStyle;
  const src=Object.hasOwn(images,style)?images[style]:images.classic;
  document.querySelectorAll('img[data-wired-neutral-internet]').forEach(img=>{
   if(img.getAttribute('src')!==src)img.setAttribute('src',src);
  });
 }
 new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-wired-style']});
 refresh();
})();
