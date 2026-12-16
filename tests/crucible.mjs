import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {CRUCIBLE_Z,arenaMask,buildCrucible} from '../valley/crucible.mjs';
test('blackglass color stays local and the scenery uses five fixed batches',()=>{
 assert.equal(arenaMask(2,CRUCIBLE_Z,2),1);
 assert.equal(arenaMask(2,11,2),0);
 assert.ok(arenaMask(2,-22,2)>0&&arenaMask(2,-22,2)<1);
 const scene=buildCrucible(T,()=>0,2);
 assert.equal(scene.children.length,5);
 const position=new T.Vector3(),matrix=new T.Matrix4();
 const columns=scene.children[0];
 for(let i=0;i<columns.count;i++){
  columns.getMatrixAt(i,matrix);
  position.setFromMatrixPosition(matrix);
  assert.ok(position.z< -33 || Math.abs(position.x)>14);
 }
});
