// Rules for the WIRED browser edition's per-tab match configuration (clean addresses, no query strings).
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const sandbox={module:{exports:{}},URL,URLSearchParams,JSON};vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/wired-game/wired-match-config.js'),'utf8'),sandbox);
const {createMatchConfig,KEY}=sandbox.module.exports;
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),map:m}};
// Opens a page in the same tab (shared storage) and reports what the address bar ends up showing.
function open(storage,url,{navType='navigate',framed=false}={}){
  const u=new URL(url,'https://wiredtcg.com');
  const location={pathname:u.pathname,search:u.search,hash:u.hash,href:u.href,origin:u.origin,replaced:null,replace(x){this.replaced=x}};
  const history={state:null,replaceState(_s,_t,x){const n=new URL(x,u);location.pathname=n.pathname;location.search=n.search;location.href=n.href}};
  return {c:createMatchConfig({location,history,storage,navType,framed}),location};
}
const SOLO='/wired-game/index.html',Q='from=menu&character=seal&style=tron&difficulty=4&name=Acme&rival=Bot&dynamic=1';

test('menu hands the match settings over internally and the match address is clean',()=>{
  const s=store(),menu=open(s,'/wired-game/launcher.html');
  assert.equal(menu.c.stash('index.html?'+Q),SOLO);
  const match=open(s,SOLO);
  assert.equal(match.location.search,'');
  const p=match.c.params();
  assert.deepEqual([p.get('character'),p.get('style'),p.get('difficulty'),p.get('name'),p.get('rival'),p.get('dynamic')],['seal','tron','4','Acme','Bot','1']);
});

test('refreshing or going back/forward keeps the same match settings',()=>{
  const s=store();open(s,'/wired-game/launcher.html').c.stash('ffa.html?from=menu&ai=3&name=Acme');
  open(s,'/wired-game/ffa.html');
  for(const navType of ['reload','back_forward'])assert.equal(open(s,'/wired-game/ffa.html',{navType}).c.params().get('ai'),'3');
});

test('legacy addresses still work and their query string is removed from the address bar',()=>{
  const s=store(),m=open(s,SOLO+'?'+Q);
  assert.equal(m.location.search,'');assert.equal(m.c.params().get('character'),'seal');assert.equal(m.location.replaced,null);
  assert.equal(open(s,SOLO,{navType:'reload'}).c.params().get('difficulty'),'4');
});

test('opening a match address directly without settings returns to the menu',()=>{
  const s=store(),m=open(s,SOLO);
  assert.equal(m.c.requireOr('launcher.html'),false);assert.equal(m.location.replaced,'launcher.html');
  // settings from an earlier match in the tab are not reused by a fresh direct visit
  open(s,SOLO+'?'+Q);const again=open(s,SOLO);
  assert.equal(again.c.valid(),false);assert.equal(again.c.params().get('character'),null);
});

test('a new launch without settings clears the previous ones for that screen',()=>{
  const s=store(),B='/wired-game/evolution/board/index.html',menu=open(s,'/wired-game/evolution-menu.html');
  menu.c.stash('evolution/board/index.html?resume=1');assert.equal(open(s,B).c.params().has('resume'),true);
  assert.equal(menu.c.stash('evolution/board/index.html'),B);assert.equal(open(s,B).c.params().has('resume'),false);
});

test('embedded battles keep their own frame address untouched',()=>{
  const s=store(),m=open(s,'/wired-game/evolution/index.html?evolution=tok&battleground=1',{framed:true});
  assert.equal(m.location.search,'?evolution=tok&battleground=1');assert.equal(m.c.params().get('evolution'),'tok');
  assert.equal(m.c.valid(),true);assert.equal(s.map.size,0);
});

test('match settings never touch saves and fall back to the legacy address when storage is unavailable',()=>{
  const s=store();open(s,SOLO+'?'+Q);assert.deepEqual([...s.map.keys()],[KEY]);
  const broken={getItem:()=>null,setItem(){throw Error('blocked')}};
  assert.equal(open(broken,'/wired-game/launcher.html').c.stash('index.html?'+Q),'index.html?'+Q);
  assert.equal(open(broken,SOLO+'?'+Q).c.params().get('character'),'seal');
});
