import {templates} from './templates.mjs'
// No network, model, credentials or execution adapters.
const rules = [
  ['mercury', /\b(install|configure|upgrade|mercury)\b/i],
  ['scout', /\b(scout|mcp|plugins?|skills?|discover|frameworks?)\b/i],
  ['trading', /\b(trad(e|ing)|markets?|nas100|forex|backtest|stocks?)\b/i],
  ['career', /\b(internships?|resume|résumé|career|jobs?|interview|application)\b/i],
  ['quality', /\b(test(s|ing)?|security|audit|verify|qa)\b/i],
  ['developer', /\b(code|coding|game|github|ascension|bug|software|implement|debug)\b/i],
  ['fitness', /\b(workout|fitness|exercise|gym)\b/i],
  ['productivity', /.*/]
]

export function route(input) {
  return rules.find(([, pattern]) => pattern.test(String(input).replace(/résumé/gi,"resume")))[0]
}

export function priority(task) {
  if (/\b(urgent|asap|critical|today|p0)\b/i.test(task)) return 'high'
  return /\b(later|optional|someday)\b/i.test(task) ? 'low' : 'normal'
}

export function run(input) {
  const agent = route(input)
  const sensitive = /\b(install|upgrade|configure|buy|sell|pay|purchase|subscribe|transfer|order|deploy|publish|delete|send|apply|trade|live|password|secret|credentials?)\b/i.test(input)
  return {
    mode: 'mock', agent, priority: priority(input),
    status: sensitive ? 'approval required' : 'planned',
    steps: [...templates[agent]],
    externalActions: 0, requiresApproval: true
  }
}

export function selfTest() {
  return [['NAS100 trade','trading'],['internship','career'],['game code','developer'],
    ['install plugin','mercury'],['discover skills','scout'],['workout','fitness'],['schedule','productivity'],['audit github','quality']]
    .map(([q,expected]) => ({q,pass:run(q).agent===expected && run(q).externalActions===0}))
}
