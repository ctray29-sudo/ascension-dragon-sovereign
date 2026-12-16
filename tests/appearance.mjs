import test from 'node:test';
import assert from 'node:assert/strict';
import {PARTY_KEY,defaultParty,looks,readParty,writeParty} from '../valley/appearance.mjs';
const store=(records={})=>({getItem:k=>records[k]??null,setItem:(k,v)=>records[k]=v});
test('all four members edit independently and survive reload without touching campaign progress',()=>{
 const records={'ascension:vale-chapter:v1':'original','ascension2':'legacy'},local=store(records);
 const base=readParty(local).state;
 let s=base;
 for(let i=0;i<4;i++)s=looks(s,i,{face:i%2?'female':'male',dye:['ember','moon','forest','ember'][i]});
 assert.deepEqual(s.members.map(x=>x.face),['male','female','male','female']);
 assert.deepEqual(base,defaultParty());
 assert.equal(writeParty(local,s,true),true);
 assert.deepEqual(readParty(local).state,s);
 assert.equal(records['ascension:vale-chapter:v1'],'original');
 assert.equal(records.ascension2,'legacy');
});
test('invalid, sparse, future or blocked data never gets overwritten',()=>{
 const s=defaultParty();
 assert.equal(looks(s,5,{face:'male'}),s);
 assert.equal(looks(s,2,{dye:'unknown'}),s);
 assert.equal(looks(s,1,{face:'female',foo:1}),s);
 for(const raw of ['corrupt',JSON.stringify({...s,v:2}),JSON.stringify({v:1,members:Array(4)})]){
  const local=store({[PARTY_KEY]:raw});
  assert.equal(readParty(local).writable,false);
  assert.equal(writeParty(local,s,true),false);
  assert.equal(local.getItem(PARTY_KEY),raw);
 }
 const blocked={getItem:()=>null,setItem:()=>{throw Error('full');}};
 assert.equal(writeParty(blocked,s,true),false);
});
