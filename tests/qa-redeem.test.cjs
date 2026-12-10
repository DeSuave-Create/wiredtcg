// Rules for the temporary QA redemption code in the WIRED browser edition.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../public/wired-game/web-progression.js'),'utf8');
const KEY='wired.web.progression.v1',ALL=['classic','scifi','tron','space','fantasy','astral'],CHARS=['analyst','facilities','fieldtech','hunter','security','supervisor','vendor','seal'];
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};
function engine(hostname,storage=store()){const ctx={window:{},localStorage:storage,structuredClone,console};if(hostname)ctx.location={hostname};vm.createContext(ctx);vm.runInContext(src,ctx);return {e:ctx.window.WiredWebProgression.createProgression(),storage};}
const PREVIEW='id-preview--01a84b36-38b5-44f5-84e8-d310aea37c80.lovable.app';

test('QA code unlocks all six styles with the confirmation message, in any letter case',()=>{
  for(const code of ['WIRED-QA-UNLOCKALL','wired-qa-unlockall','  Wired-Qa-UnlockAll ']){
    const {e}=engine(PREVIEW),r=e.transact({kind:'redeem',code});
    assert.equal(r.result.message,'QA Access Granted \u2014 All 6 Styles and All Characters Unlocked.');
    assert.deepEqual([...r.profile.unlockedStyles].sort(),[...ALL].sort());
    assert.deepEqual([...r.profile.ownedCharacters].sort(),[...CHARS].sort());
  }
});

test('QA code keeps tokens, owned characters, achievements progress and stats, and grants no tokens, Founder or Developer access',()=>{
  const s=store(),saved={schemaVersion:1,tokens:1234,ownedCharacters:['fieldtech','seal'],unlockedStyles:['classic','tron'],styleProgress:{classic:1,scifi:2,tron:3,space:0,fantasy:1,astral:0},daily:{date:'',completed:[],claimed:[]},stats:{matches:9,wins:4,losses:5,totalEarned:2000},entitlements:{developer:false,founder:false},developerMode:false,receipts:{},redeemed:[]};
  s.setItem(KEY,JSON.stringify(saved));
  const {e}=engine('localhost',s);
  e.transact({kind:'redeem',code:'WIRED-QA-UNLOCKALL'});
  const twice=e.transact({kind:'redeem',code:'WIRED-QA-UNLOCKALL'});
  assert.equal(twice.result.message,'QA Access Granted \u2014 All 6 Styles and All Characters Unlocked.');
  const after=JSON.parse(s.getItem(KEY));
  assert.equal(after.tokens,1234);
  assert.deepEqual(after.ownedCharacters.slice(0,2),['fieldtech','seal']);
  assert.deepEqual([...after.ownedCharacters].sort(),[...CHARS].sort());
  assert.deepEqual(after.styleProgress,saved.styleProgress);
  assert.deepEqual(after.stats,saved.stats);
  assert.deepEqual(after.entitlements,{developer:false,founder:false});
  assert.equal(after.developerMode,false);
  assert.equal(after.unlockedStyles.length,6);
  assert.equal(twice.profile.developerMode,false);
});

test('QA code is accepted on Lovable preview and the owner-approved live sites',()=>{
  for(const host of ['localhost','preview--wired-tcg.lovable.app','01a84b36-38b5-44f5-84e8-d310aea37c80.lovableproject.com',PREVIEW,'wiredtcg.com','www.wiredtcg.com','wired-tcg.lovable.app']){
    const {e}=engine(host);
    assert.equal(e.view().qaRedeem,true);
    assert.equal(e.transact({kind:'redeem',code:'WIRED-QA-UNLOCKALL'}).profile.unlockedStyles.length,6);
  }
});

test('QA code is rejected on unrelated and spoofed hosts',()=>{
  for(const host of ['example.com','wiredtcg.com.evil.com','preview.lovable.app.evil.com','lovableproject.com.evil.com',undefined]){
    const {e,storage}=engine(host);
    assert.throws(()=>e.transact({kind:'redeem',code:'WIRED-QA-UNLOCKALL'}));
    assert.equal(storage.getItem(KEY),null);
    assert.equal(e.view().qaRedeem,undefined);
  }
});

test('other codes and Developer Mode stay unavailable in the testing environment',()=>{
  const {e}=engine(PREVIEW);
  assert.throws(()=>e.transact({kind:'redeem',code:'WIRED-FOUNDER'}));
  assert.throws(()=>e.transact({kind:'redeem',code:'WIRED-QA-ALLSTYLES'}));
  assert.throws(()=>e.transact({kind:'redeem'}));
  assert.throws(()=>e.transact({kind:'developer',enabled:true}));
  assert.deepEqual(e.view().unlockedStyles,['classic']);
  assert.deepEqual(e.view().ownedCharacters,['fieldtech']);
});
