import test from 'node:test';
import assert from 'node:assert/strict';
import {SAVE_KEY,initial,encounters,next,wardCost,forge,defense,victory,readChapter,writeChapter} from '../valley/chapter.mjs';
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
