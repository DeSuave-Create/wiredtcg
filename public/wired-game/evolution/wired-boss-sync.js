/* WIRED: facial animation clocked to the original laugh audio. No gameplay state. */
(function(root){'use strict';
 const data=root.WiredBossSyncData||(typeof module!=='undefined'&&module.exports?require('./wired-boss-sync-data'):{});
 const base='assets/animations/boss-sync/';
 function levelAt(b,t){if(!b||!Number.isFinite(t)||t<0||t>=b.duration)return 0;const x=t*b.fps,i=Math.floor(x),f=x-i;return Math.max(0,Math.min(1,(b.env[i]||0)*(1-f)+(b.env[i+1]||0)*f));}
 function blink(t){const p=(t+.8)%3.7;return p<.15?Math.sin(p/.15*Math.PI):0;}
 function geometry(b,t){const v=levelAt(b,t),eyeY=Math.max(.12,1-.42*v-.88*blink(t));return {v,eyeY,height:1+.65*v,width:1+.07*v};}
 const cache=new Map();let active=null;
 function load(style){if(!cache.has(style)){const promise=Promise.all(['original','base','eyes','mouth'].map(part=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=base+style+'-'+part+'.png';})));cache.set(style,promise);promise.catch(()=>{if(cache.get(style)===promise)cache.delete(style);});}return cache.get(style);}
 function stop(){const a=active;active=null;if(!a)return;if(a.raf!==null)root.cancelAnimationFrame(a.raf);a.audio.removeEventListener('ended',a.reset);a.audio.removeEventListener('error',a.reset);a.canvas.remove();a.img.hidden=false;}
 function start(stage,style,audio,reduced){stop();const b=data[style],img=stage?.querySelector('.wd-boss-portrait');if(!b||!img||reduced)return;const canvas=document.createElement('canvas');canvas.className='wd-boss-portrait wd-boss-sync-canvas';canvas.width=b.w;canvas.height=b.h;canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');if(!ctx)return;
  const a={audio,img,canvas,raf:null,reset:null};active=a;a.reset=()=>{if(active===a)stop();};audio.addEventListener('ended',a.reset);audio.addEventListener('error',a.reset);
  load(style).then(([original,background,eyes,mouth])=>{if(active!==a)return;img.after(canvas);img.hidden=true;
   function frame(){if(active!==a)return;const t=audio.currentTime,playing=!audio.paused&&!audio.ended;const {v,eyeY,height,width}=geometry(b,t);ctx.clearRect(0,0,b.w,b.h);
    if(!playing||(v<.015&&blink(t)<.05)){ctx.drawImage(original,0,0);}else{ctx.drawImage(background,0,0);const e=b.eyes,m=b.mouth;ctx.save();ctx.filter=`brightness(${1+.30*v})`;ctx.drawImage(eyes,e.x,e.y+e.h*(1-eyeY)/2,e.w,e.h*eyeY);ctx.restore();ctx.save();ctx.filter=`brightness(${1+.23*v})`;ctx.drawImage(mouth,m.x+m.w*(1-width)/2,m.y+m.h*(1-height)*.35,m.w*width,m.h*height);ctx.restore();}
    a.raf=root.requestAnimationFrame(frame);
   }frame();
  }).catch(()=>{if(active===a)stop();});
 }
 const api={levelAt,geometry,start,stop};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WiredBossSync=api;
})(typeof window!=='undefined'?window:globalThis);
