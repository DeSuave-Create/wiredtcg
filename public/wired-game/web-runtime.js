/* WIRED browser edition: local, per-origin saves; no remote service or LAN. */
(()=>{'use strict';
 const A='wired.web.appearance.v1', E='wired.web.campaign.v1';
 const get=(key,fallback)=>{const raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw)};
 const put=(key,data)=>{localStorage.setItem(key,JSON.stringify(data));return data};
 function appearance(data){const p=get(A,{});if(data){if(['classic','scifi','tron','space','fantasy','astral'].includes(data.style))p.style=data.style;if(['analyst','facilities','fieldtech','hunter','security','supervisor','vendor','seal'].includes(data.character))p.character=data.character;if(['solo','ffa'].includes(data.mode))p.mode=data.mode;if([1,2,4].includes(Number(data.aiSpeed)))p.aiSpeed=Number(data.aiSpeed);put(A,p)}return p;}
 function campaign(method,data){if(method==='GET')return get(E,null);if(method!=='POST')throw Error('Unsupported save operation');if(data?.version!==1||!Array.isArray(data.profiles)||data.profiles.length>30||!data.profiles.every(p=>typeof p.id==='string'&&typeof p.name==='string'&&Array.isArray(p.saves)&&p.saves.length<=50))throw Error('Invalid campaign data');put(E,data);return {ok:true};}
 let progression;function engine(){return progression??=window.WiredWebProgression.createProgression()}
 const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
 async function request(url,options={}){try{const method=options.method||'GET',data=options.body?JSON.parse(options.body):undefined;switch(url){case '/__wired/appearance':return response(appearance(method==='POST'?data:null));case '/__wired/progression':return response(method==='POST'?engine().transact(data):engine().view());case '/__wired/start-host':case '/__wired/status':case '/__wired/join':return response({error:'LAN is available in the desktop edition only.'},403);default:return response({error:'Unknown browser service'},404)}}catch(error){return response({error:error.message},400)}}
 window.WiredWeb={request,campaign};
 try{window.WiredInitialAppearance=appearance();window.WiredInitialProfile=engine().view();}catch(e){console.error('WIRED browser storage unavailable',e);}
})();
