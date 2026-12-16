import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {buildRaiment} from '../valley/warden-raiment.mjs';
test('the Warden costume shares materials and keeps four independently animated cloth panels',()=>{
 const rig=new T.Group(),arms=[new T.Group(),new T.Group()];
 const ivory=new T.MeshStandardMaterial(),royal=new T.MeshStandardMaterial(),gold=new T.MeshStandardMaterial();
 const art=buildRaiment(T,rig,arms,ivory,royal,gold);
 assert.equal(art.panels.length,4);
 assert.ok(art.pieces.length<=16);
 assert.ok(art.pieces.every(p=>p.geometry.attributes.position.array.every(Number.isFinite)));
 art.pose(1,.6,.7);assert.notEqual(art.panels[0].rotation.x,art.panels[1].rotation.x);
 assert.equal(arms[0].children.length,1);assert.equal(arms[1].children.length,1);
});
