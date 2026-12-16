import test from 'node:test';
import assert from 'node:assert/strict';
import {SAVE_KEY,initial,encounters,next,wardCost,forge,defense,victory,readChapter,writeChapter,respawnIn,resolveEncounter,attune,relicPerks} from '../valley/chapter.mjs';
const store=initial=>{const data=new Map(Object.entries(initial));return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};};
test('five victories pay once each and end the chapter',()=>{
  let s=initial();
  for(const [i,e] of encounters.entries()){
    assert.equal(next(s),e);
    const upgraded=victory(s,i);
    assert.equal(upgraded.gold,s.gold+e.gold);
    assert.equal(victory(upgraded,i),upgraded);
    s=upgraded;
  }
  assert.equal(s.gold,690);
  assert.equal(next(s),null);
  assert.equal(victory(s,5),s);
});
test('ward requires camp, respects cap and reduces damage',()=>{
  const s={...initial(),gold:290};
  assert.equal(forge(s,false),s);
  assert.equal(forge(initial(),true).ward,0);
  const a=forge(s,true);
  assert.equal(a.gold,240);
  assert.equal(wardCost(a),90);
  assert.equal(defense(a,22),17);
  assert.equal(defense({...s,ward:3},4),1);
  assert.equal(forge(forge(forge(forge(s,true),true),true),true).ward,3);
});
test('checkpoint round-trips without modifying the production save',()=>{
  const local=store({ascension2:'original save'});
  const progress=forge(victory(initial(),0),true);
  assert.ok(writeChapter(local,progress,true));
  assert.deepEqual(readChapter(local),{state:progress,writable:true});
  assert.equal(local.getItem('ascension2'),'original save');
});
test('unknown and malformed data are not overwritten, even after load',()=>{
  for(const raw of ['null','{','{"version":2}','{"version":1,"defeated":99,"gold":0,"ward":0}']){
    const local=store({});
    assert.equal(readChapter(local).writable,true);
    local.setItem(SAVE_KEY,raw);
    assert.equal(readChapter(local).writable,false);
    assert.equal(writeChapter(local,initial(),true),false);
    assert.equal(local.getItem(SAVE_KEY),raw);
  }
});
test('blocked and full storage still permit in-memory play',()=>{
  const local={getItem:()=>{throw Error('blocked');}};
  assert.deepEqual(readChapter(local),{state:initial(),writable:false});
  assert.equal(writeChapter({getItem:()=>null,setItem:()=>{throw Error('full');}},initial(),true),false);
});

test('old finished chapter checkpoints unlock the next boss without altering earned gear',()=>{
  const raw=JSON.stringify({version:1,defeated:3,gold:240,ward:1});
  const local=store({[SAVE_KEY]:raw,ascension2:'legacy'});
  const {state,writable}=readChapter(local);
  assert.equal(writable,true);
  assert.equal(next(state).name,'Ashfang, the Gatekeeper');
  assert.equal(state.ward,1);
  assert.equal(local.getItem(SAVE_KEY),raw);
  assert.equal(next(victory(state,3)).name,'Nightshear, the Hollow Crown');
});

test('rematches unlock at exactly 60 seconds and never duplicate progress or gold',()=>{
  const t=370000;
  const first=resolveEncounter(initial(),0,t);
  assert.equal(first.defeated,1);
  assert.equal(first.gold,55);
  assert.equal(respawnIn(first,0,t+59999),1);
  assert.equal(resolveEncounter(first,0,t+59999),first);
  assert.equal(respawnIn(first,0,t+60000),0);
  const rematch=resolveEncounter(first,0,t+60000);
  assert.equal(rematch.defeated,1);
  assert.equal(rematch.gold,55);
  assert.equal(respawnIn(rematch,0,t+60000),60000);
  assert.equal(respawnIn(rematch,1,t+70000),Infinity);
});


test('Glassheart unlocks after Ashfang and applies one cost-free attunement only at camp',()=>{
 const pre={...initial(),defeated:3,gold:240,ward:1};
 assert.equal(attune(pre,'edge',true),pre);
 const cleared=victory(pre,3);
 assert.equal(attune(cleared,'ward',false),cleared);
 const edge=attune(cleared,'edge',true);
 assert.equal(edge.gold,cleared.gold);
 assert.deepEqual(relicPerks(edge),{arcCost:5,arcBonus:18,interceptCooldown:5,interceptDamage:.55});
 const ward=attune(edge,'ward',true);
 assert.deepEqual(relicPerks(ward),{arcCost:15,arcBonus:0,interceptCooldown:3.75,interceptDamage:.4});
 const local=store({[SAVE_KEY]:JSON.stringify(cleared),'ascension2':'original'});
 assert.deepEqual(readChapter(local).state,cleared);
 assert.ok(writeChapter(local,ward,true));
 assert.deepEqual(readChapter(local).state,ward);
 assert.equal(local.getItem('ascension2'),'original');
});
