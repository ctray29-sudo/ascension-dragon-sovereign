import { batch } from './batch.mjs'
import { selfTest } from './mock.mjs'
const get = id => document.getElementById(id)
const project = get('project')
const key = () => 'nova.v2.' + project.value
function history(action) {
  try {
    if (action === 'clear') localStorage.removeItem(key())
    const entries = JSON.parse(localStorage.getItem(key()) || '[]')
    if (typeof action === 'string' && action !== 'clear') {
      entries.unshift(action)
      localStorage.setItem(key(), JSON.stringify(entries.slice(0,10)))
    }
    get('memory').textContent = 'Recent runs on this device · ' + (entries.slice(0,10).join(' / ') || 'None')
  } catch {
    get('memory').textContent = 'History unavailable. Clear history or check browser storage.'
  }
}
function reset() {
  get('out').replaceChildren()
  get('progress').value = 0
  get('summary').textContent = ''
}
project.onchange = () => { reset(); get('q').value = ''; history() }
get('clear').onclick = () => history('clear')
history()
get('test').onclick = () => {
  reset()
  for (const test of selfTest()) render(test.q, test.pass ? 'Pass' : 'Fail', '')
}
function render(title, body, audit) {
  const card = document.createElement('article')
  for (const [tag, value] of [['h2',title],['p',body],['small',audit]]) {
    const el = document.createElement(tag)
    el.textContent = value
    card.append(el)
  }
  get('out').append(card)
}
get('go').onclick = async () => {
  reset()
  const controls = document.querySelectorAll('button,select,textarea')
  controls.forEach(el => el.disabled = true)
  try {
    const reports = await batch(get('q').value, undefined, (done,total) => {
      get('progress').value = 100 * done / total
      get('summary').textContent = done + ' of ' + total + ' processed'
    })
    const count = status => reports.filter(r => r.status === status).length
    const summary = count('planned')+' planned · '+count('approval required')+' held · '+count('failed')+' failed'
    get('summary').textContent = summary + ' · 0 external actions'
    history(new Date().toISOString().slice(0,10)+' '+summary)
    for (const r of reports) {
      render(['Task '+r.line,r.priority,r.agent,r.status].filter(Boolean).join(' · '),
        r.steps?.join(' → ') || 'Check local worker support and retry.',
        'Attempt log · ' + r.audit.join(' → '))
    }
  } catch (error) {
    get('summary').textContent = error.message
  } finally {
    controls.forEach(el => el.disabled = false)
  }
}
