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

test('accented résumé and mixed intent acceptance', () => {
  assert.equal(run('Review résumé').agent, 'career')
})

import {verify} from './policy.mjs'
import {snapshot,decode,progressMarkdown} from './checkpoint.mjs'

test('independent routing acceptance and policy rejection', () => {
  for (const [task,agent,priority,status] of [
    ['Install MCP today','mercury','high','approval required'],
    ['optional scout github','scout','low','planned'],
    ['review stock market','trading','normal','planned'],
    ['send résumé','career','normal','approval required'],
    ['QA github','quality','normal','planned'],
    ['publish game','developer','normal','approval required'],
    ['urgent optional exercise','fitness','high','planned'],
    ['later','productivity','low','planned']
  ]) {
    const report = run(task)
    assert.deepEqual([report.agent,report.priority,report.status],[agent,priority,status])
    assert.ok(verify(task,report))
  }
  const task = 'publish game'
  for (const patch of [{mode:'live'},{agent:'quality'},{status:'planned'},
    {externalActions:1},{requiresApproval:false},{priority:'high'},
    {steps:['untrusted']},{command:'unexpected'}]) {
    assert.equal(verify(task,{...run(task),...patch}),false)
  }
  assert.equal(verify(task,run('publish gym')),false)
})

test('checkpoints omit prompts, validate counters and cannot advance held actions', async () => {
  const rows = snapshot(await batch('gym PRIVATE\nsend job\nfail', t=>t==='fail'?null:run(t)))
  rows[0][3]=2
  const raw = JSON.stringify(rows)
  assert.ok(!raw.includes('PRIVATE'))
  assert.deepEqual(decode(raw),rows)
  rows[1][3]=1
  for (const bad of [JSON.stringify(rows),'[]','{','[[1,"planned","constructor",0]]',
    '[[1,"planned","career",4]]','[[1,"failed",null,0],[1,"failed",null,0]]']) {
    assert.equal(decode(bad),null)
  }
})

test('Markdown contains only fixed labels and aggregate counts', () => {
  const rows = [[1,'planned','fitness',2],[2,'approval required','career',0],[3,'failed',null,0]]
  const summary = progressMarkdown(JSON.stringify(rows))
  assert.equal(summary, '# Nova checklist progress\n\n- Planned tasks: 1\n- Held for approval: 1\n- Failed tasks: 1\n- Planned steps reviewed: 2 of 3\n\nLocal mock review only. No actions were approved or executed.\n')
  rows[0][2] = 'developer'
  assert.equal(progressMarkdown(JSON.stringify(rows.reverse())),summary)
  assert.match(progressMarkdown('[[1,"failed",null,0]]'), /0 of 0/)
  for (const raw of [null,'[]','[[1,"planned","[link](private)",2]]','[[1,"planned","fitness",0,"private"]]']) {
    assert.equal(progressMarkdown(raw),null)
  }
})
