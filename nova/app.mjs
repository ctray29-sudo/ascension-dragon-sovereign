import {snapshot, decode, progressMarkdown} from './checkpoint.mjs'
import {templates} from './templates.mjs'
import { batch } from './batch.mjs'
import { selfTest } from './mock.mjs'
const get = id => document.getElementById(id)
const project = get('project')
const key = () => 'nova.v2.' + project.value
function history(action) {
  if (action === 'clear' || !action) resume(action)
  try {
    if (action === 'clear') localStorage.removeItem(key())
    const entries = JSON.parse(localStorage.getItem(key()) || '[]')
    if (!Array.isArray(entries) || entries.length > 10 ||
      entries.some(item => typeof item !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{1,2} planned · \d{1,2} held · \d{1,2} failed$/.test(item))) {
      throw Error('invalid history')
    }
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
    resume(snapshot(reports))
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

function resume(action) {
  const out = get('resume')
  const slot = key() + '.checklist.v1'
  out.replaceChildren()
  try {
    if (action === 'clear') localStorage.removeItem(slot)
    if (Array.isArray(action)) localStorage.setItem(slot, JSON.stringify(action))
    const raw = localStorage.getItem(slot)
    const rows = decode(raw)
    if (!rows) {
      out.textContent = raw === null ? 'No checklist saved.' : 'Invalid checklist. Clear history to reset.'
      return
    }
    const download = document.createElement('button')
    download.textContent = 'Download counts only (.md)'
    download.onclick = () => {
      try {
        if (localStorage.getItem(slot) !== raw) return resume()
        const markdown = progressMarkdown(raw)
        if (!markdown) return
        const link = document.createElement('a')
        link.download = 'nova-progress.md'
        link.href = URL.createObjectURL(new Blob([markdown], {type:'text/markdown;charset=utf-8'}))
        try { link.click() }
        finally { setTimeout(() => URL.revokeObjectURL(link.href), 1000) }
      } catch {
        download.textContent = 'Download unavailable. Retry'
      }
    }
    out.append(download)
    for (const row of rows) {
      const [line,status,role,done] = row
      const item = document.createElement('p')
      item.textContent = ['Task '+line, role, status].filter(Boolean).join(' · ')
      if (status === 'planned') {
        item.append(' · '+done+'/3 reviewed ')
        if (done < 3) {
          const button = document.createElement('button')
          button.textContent = 'Mark reviewed'
          button.onclick = () => {
            if (button.disabled) return
            try {
              if (localStorage.getItem(slot) !== raw) return resume()
              row[3]++
              resume(rows)
            } catch { out.textContent = 'Checklist storage unavailable.' }
          }
          item.append(templates[role][done]+' ', button)
        }
      }
      out.append(item)
    }
  } catch { out.textContent = 'Checklist storage unavailable.' }
}
