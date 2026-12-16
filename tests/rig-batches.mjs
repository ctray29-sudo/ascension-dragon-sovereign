import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {batchRig} from '../valley/rig-batches.mjs';
test('batch triangles and transforms under one joint without touching moving or translucent pieces',()=>{
 const rig=new T.Group(),arm=new T.Group(),mat=new T.MeshStandardMaterial(),clear=new T.MeshBasicMaterial({transparent:true});
 rig.add(arm);
 const a=new T.Mesh(new T.BoxGeometry(),mat),b=new T.Mesh(new T.BoxGeometry(),mat);
 a.position.x=-1;b.position.x=2;arm.add(a,b);
 const cape=new T.Mesh(new T.BoxGeometry(),mat),ghost=new T.Mesh(new T.BoxGeometry(),clear);
 rig.add(cape,ghost,new T.Mesh(new T.BoxGeometry(),clear));
 assert.equal(batchRig(T,rig,new Set([cape])),1);
 assert.equal(arm.children[0].material,mat);assert.equal(arm.children[0].geometry.index.count,72);
 assert.ok(Math.abs(arm.children[0].geometry.boundingBox.min.x+1.5)<1e-5);
 assert.ok(Math.abs(arm.children[0].geometry.boundingBox.max.x-2.5)<1e-5);
 assert.equal(cape.parent,rig);assert.equal(ghost.parent,rig);
 assert.equal(batchRig(T,rig,new Set([cape])),0);
});
