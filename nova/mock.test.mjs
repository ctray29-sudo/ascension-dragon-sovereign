import test from 'node:test'
import assert from 'node:assert/strict'
import {run, selfTest} from './mock.mjs'
import {batch} from './batch.mjs'

test('roles, prioritization and approval', async () => {
  assert.ok(selfTest().every(t=>t.pass))
  const reports = await batch('optional gym\nresume\nurgent publish game',run)
  assert.deepEqual(reports.map(r=>r.line),[3,2,1])
  assert.equal(reports[0].status,'approval required')
  assert.ok(reports.every(r=>r.externalActions===0 && r.requiresApproval))
})
test('bounded concurrency and progress', async () => {
  let peak=0, active=0
  const progress=[]
  await batch('a\nb\nc\nd\ne',async task=>{
    peak=Math.max(peak,++active)
    await new Promise(resolve=>setImmediate(resolve))
    active--
    return run(task)
  }, done=>progress.push(done))
  assert.equal(peak,4)
  assert.deepEqual(progress,[1,2,3,4,5])
})
test('reject corrupt result, retry once, isolate failures', async () => {
  let attempts=0
  const reports=await batch('a\nb',task=>{
    if(task==='a' && ++attempts===2) return run(task)
    return {...run(task),externalActions:1}
  })
  assert.deepEqual(reports.map(r=>r.audit),[['failed','verified'],['failed','failed']])
})
test('input bounds',async()=>{
  for(const input of ['  ','a\n'.repeat(13),'a'.repeat(501)]) await assert.rejects(batch(input,run),RangeError)
})
test('discover capabilities separately from installation and approval', () => {
  assert.equal(run('Scout GitHub MCP servers').agent,'scout')
  const request=run('install a plugin')
  assert.equal(request.agent,'mercury')
  assert.equal(request.status,'approval required')
  assert.equal(request.externalActions,0)
})
