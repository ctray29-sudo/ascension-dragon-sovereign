import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../valley/three.js';
import {createImpact} from '../valley/impact.mjs';
test('two impacts swap shapes, honor reduced motion, and reuse a fixed pool',()=>{
 const fx=createImpact(T), target=new T.Vector3(2,1,3);
 const [wave,outer,inner,sparks]=fx.root.children;
 assert.equal(fx.update('guardbreak',.18,target,0,0,false),true);
 assert.equal(wave.visible,true);assert.equal(outer.visible,false);assert.equal(inner.visible,false);
 assert.equal(sparks.count,7);
 assert.equal(fx.update('flamearc',.31,target,1,1,false),true);
 assert.equal(wave.visible,false);assert.equal(outer.visible,true);assert.equal(inner.visible,true);
 assert.equal(sparks.count,14);
 assert.equal(fx.update('flamearc',.31,target,1,1,true),false);assert.equal(fx.root.visible,false);
 assert.equal(fx.update('flamearc',1,target,1,1,false),false);
 assert.equal(fx.root.children[3],sparks);assert.equal(fx.root.children.length,4);
});
