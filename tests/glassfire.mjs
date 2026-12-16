import test from 'node:test';
import assert from 'node:assert/strict';
import {SWEEP_RANGE,SWEEP_HALF_ANGLE,lockSweep,inSweep,sidestep} from '../valley/glassfire.mjs';
test('a locked sweep hits along its telegraphed lane only',()=>{
 const s=lockSweep(2,-3,2,1);
 assert.ok(inSweep(s,2,-3+SWEEP_RANGE));
 assert.ok(!inSweep(s,2,-3+SWEEP_RANGE+.01));
 assert.ok(!inSweep(s,2,-4));
 assert.ok(!inSweep(s,5,-2));
 const edge=s.angle+SWEEP_HALF_ANGLE;
 assert.ok(inSweep(s,2+Math.cos(edge)*3,-3+Math.sin(edge)*3));
});
test('pawn escape targets leave either side of the same locked lane',()=>{
 const s=lockSweep(0,0,1,0);
 for(const [x,z,preferred] of [[0,0,-1],[2,0,1],[5,1,-1],[5,-1,1]]){
  const result=sidestep(s,x,z,preferred);
  assert.ok(!inSweep(s,...result));
  assert.equal(Math.sign(result[1]),Math.abs(z)<.08?preferred:Math.sign(z));
 }
});
