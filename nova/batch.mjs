import { priority, run } from './mock.mjs'

const ranks = { high: 0, normal: 1, low: 2 }

// Compare the entire worker message against trusted local templates.
// This checks message integrity only. Fixtures independently test routing.
export function verify(task, result) {
  return JSON.stringify(result) === JSON.stringify(run(task))
}

function workerPlan(task) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.mjs', import.meta.url), {type: 'module'})
    function finish(callback, value) {
      clearTimeout(timer)
      worker.terminate()
      callback(value)
    }
    const timer = setTimeout(() => finish(reject, Error('timeout')), 5000)
    worker.onerror = () => finish(reject, Error('worker failed'))
    worker.onmessageerror = () => finish(reject, Error('invalid message'))
    worker.onmessage = event => finish(resolve, event.data)
    worker.postMessage(task)
  })
}

// Separate workers share no state. Preserve priority order even on partial failure.
export async function batch(input, plan = workerPlan, progress = () => {}) {
  const tasks = input.split('\n').map(line => line.trim()).filter(Boolean)
  if (!tasks.length || tasks.length > 12 || tasks.some(task => task.length > 500)) {
    throw RangeError('Enter 1–12 tasks, up to 500 characters per line.')
  }
  const tasksByPriority = tasks.map((task, i) => ({task, line:i+1}))
    .sort((a,b) => ranks[priority(a.task)] - ranks[priority(b.task)])
  const results = []
  let completed = 0
  let next = 0
  async function consume() {
    while (next < tasks.length) {
      const index = next++
      const {task, line} = tasksByPriority[index]
      const audit = []
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const report = await plan(task)
          if (!verify(task, report)) throw Error('unexpected report')
          audit.push('verified')
          results[index] = {...report, line, audit}
          break
        } catch {
          audit.push('failed')
        }
      }
      results[index] ??= {line, status: 'failed', externalActions: 0, audit}
      progress(++completed, tasks.length)
    }
  }
  await Promise.all(Array.from({length: Math.min(tasks.length, 4)}, consume))
  return results
}
