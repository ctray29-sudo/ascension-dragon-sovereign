import test from 'node:test';
import assert from 'node:assert/strict';
import {chainHit,emptyChain,pending,WINDOW,assaultCost} from '../valley/chains.mjs';
const sequence=(moves,times)=>moves.reduce((r,m,i)=>chainHit(r.next,m,times[i]),{next:emptyChain()});
test('two strikes then assault break guard and consume the chain',()=>{
 const r=sequence(['strike','strike','assault'],[1,1.7,2.4]);
 assert.equal(r.type,'guardbreak');assert.equal(r.bonus,18);assert.deepEqual(r.next,emptyChain());
});
test('strike assault strike finishes with the heavier flame arc',()=>{
 const r=sequence(['strike','assault','strike'],[1,1.7,3.1]);
 assert.equal(r.type,'flamearc');assert.equal(r.bonus,42);
});
test('timeouts do not chain stale attacks and only the last two are retained',()=>{
 const r=sequence(['strike','strike','assault'],[1,1.6,1.6+WINDOW+.01]);
 assert.equal(r.type,null);assert.deepEqual(r.next.moves,['assault']);
 assert.deepEqual(pending(r.next,6),[]);
 assert.deepEqual(sequence(['strike','strike','strike','strike'],[0,.7,1.4,2.1]).next.moves,['strike','strike']);
});

test('an immediate single-strike weave costs 15 Bond; guardbreak and unattached Assault cost 30',()=>{
 assert.equal(assaultCost(sequence(['strike'],[0]).next,1),15);
 assert.equal(assaultCost(sequence(['strike','strike'],[0,.7]).next,1),30);
 assert.equal(assaultCost(sequence(['strike'],[0]).next,5),30);
});
