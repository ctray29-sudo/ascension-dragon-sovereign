import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {buildFieldKit} from '../valley/field-kits.mjs';
test('field kits are bounded, distinct and anchor shield to Vanguard forearm only',()=>{
 for(const kind of ['vanguard','ranger']){
  const rig=new T.Group(),arms=[new T.Group(),new T.Group()],elbows=[new T.Group(),new T.Group()];
  rig.add(...arms);arms[0].add(elbows[0]);arms[1].add(elbows[1]);
  const kit=buildFieldKit(T,rig,arms,elbows,kind);
  assert.ok(kit.pieces.length<13);
  assert.ok(kit.pieces.every(p=>p.geometry.attributes.position.array.every(Number.isFinite)));
  assert.equal(elbows[0].children.length,kind==='vanguard'?1:0);
  if(kind==='vanguard')assert.equal(elbows[0].children[0].children.length,3);
  kit.pose(1,2,.3);
 }
});
