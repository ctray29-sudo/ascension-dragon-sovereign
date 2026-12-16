import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {buildDuelist} from '../valley/duelist.mjs';
test('duelist coat stays bounded and armor follows the hero arm and hip joints',()=>{
 const rig=new T.Group(),arms=[new T.Group(),new T.Group()];
 rig.add(...arms);const material=new T.MeshStandardMaterial();
 const kit=buildDuelist(T,rig,arms,{leather:material,lining:material,bronze:material});
 assert.equal(arms[0].children.length,0);assert.equal(arms[1].children.length,3);
 assert.equal(kit.hipFlaps.length,2);
 assert.ok(kit.meshes.length<=13);
 for(const m of kit.meshes){
  assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 }
 kit.animate(1,1,.4,0);
 assert.notEqual(kit.hipFlaps[0].rotation.x,0);
 assert.ok(Math.abs(kit.hipFlaps[0].rotation.x)<.3);
});
