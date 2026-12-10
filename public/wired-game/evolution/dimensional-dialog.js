/* Shared, in-game confirmation and notice UI. No browser prompt required. */
(() => {
 'use strict';
 let pending=false;
 function show(message, { title='Confirm action', accept='Confirm', cancel='Cancel', notice=false }={}) {
  if(pending) return Promise.resolve(false);
  pending=true;
  const previous=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.className='wired-dimensional-dialog';
  dialog.setAttribute('aria-labelledby','wired-confirm-title');
  dialog.setAttribute('aria-describedby','wired-confirm-message');
  const h=document.createElement('h2'); h.id='wired-confirm-title';h.textContent=title;
  const p=document.createElement('p'); p.id='wired-confirm-message';p.textContent=message;
  const emblem=document.createElement('span');emblem.className='wired-dialog-emblem';emblem.setAttribute('aria-hidden','true');emblem.textContent=notice?'i':'!';
  const controls=document.createElement('div');controls.className='wired-dialog-actions';
  const yes=document.createElement('button');yes.type='button';yes.className='wired-dialog-accept';yes.textContent=accept;
  const no=document.createElement('button');no.type='button';no.textContent=cancel;
  dialog.append(emblem,h,p,controls);if(!notice)controls.append(no);controls.append(yes);document.body.append(dialog);
  return new Promise(resolve=>{
   let settled=false;
   function finish(value){if(settled)return;settled=true;pending=false;if(dialog.open)dialog.close();dialog.remove();if(previous?.isConnected)previous.focus({preventScroll:true});resolve(value);}
   yes.addEventListener('click',()=>finish(true));no.addEventListener('click',()=>finish(false));dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});dialog.addEventListener('close',()=>finish(false));
   try{dialog.showModal();(notice?yes:no).focus();}catch{finish(false);}
  });
 }
 window.WiredDialog={confirm:(message,options)=>show(message,options),notice:(message,options)=>show(message,{title:'Adventure notice',accept:'Continue',notice:true,...options})};
})();
