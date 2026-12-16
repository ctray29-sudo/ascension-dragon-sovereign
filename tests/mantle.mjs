import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {makeMantle,addStitching} from '../valley/mantle.mjs';
test('original collar and stitches are bounded and do not block the face',()=>{
 const mantle=makeMantle(T),position=mantle.geometry.attributes.position;
 assert.equal(position.count,1224);
 assert.equal(position.count,mantle.geometry.attributes.color.count);
 assert.ok(position.array.every(Number.isFinite));
 for(let i=0;i<position.count;i++)assert.ok(position.getY(i)<1.49);
 const rig=new T.Group(),stitch=addStitching(T,rig);
 assert.equal(stitch.count,32);
 assert.equal(rig.children.length,1);
});

import {alignIris} from '../valley/dragonbound.js';
test('leading eye points land on the iris centers rather than the atlas corner',()=>{
 const uv=alignIris([-.29,0,.74,-.43,.02,.65,.29,.01,.74,.40,.014,.69]);
 assert.deepEqual(uv.filter((_,i)=>i<2||i===4||i===5),[.295,.295,.705,.705]);
 assert.ok(uv.every(x=>x>0&&x<1));
});
