// No network, model, credentials or execution adapters.
const rules = [
  ['mercury', /\b(install|configure|upgrade|mercury)\b/i, ['Check pinned source and license','Require independent security review','Verify compatibility in isolation before approval']],
  ['scout', /\b(scout|mcp|plugins?|skills?|discover|frameworks?)\b/i, ['Compare against existing inventory','Inspect code, ownership, dependencies and advisories','Score benefits and flag missing evidence for review']],
  ['trading', /\b(trad(e|ing)|markets?|nas100|forex|backtest|stocks?)\b/i, ['Review demo risk limits','Check simulated setup','Record decision without placing orders']],
  ['career', /\b(internships?|resume|résumé|career|jobs?|interview|application)\b/i, ['Identify target role','Review application requirements','Draft application checklist']],
  ['quality', /\b(test(s|ing)?|security|audit|verify|qa)\b/i, ['Define acceptance criteria','Check isolated fixtures','Report evidence and limitations']],
  ['developer', /\b(code|coding|game|github|ascension|bug|software|implement|debug)\b/i, ['Inspect requirements','Plan smallest testable change','Review test results']],
  ['fitness', /\b(workout|fitness|exercise|gym)\b/i, ['Choose exercise session','Set achievable volume','Record completion']],
  ['productivity', /.*/, ['Identify priority','Time-box next action','Review completion']]
]

export function route(input) {
  return rules.find(([, pattern]) => pattern.test(String(input)))[0]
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
    steps: [...rules.find(([name]) => name === agent)[2]],
    externalActions: 0, requiresApproval: true
  }
}

export function selfTest() {
  return [['NAS100 trade','trading'],['internship','career'],['game code','developer'],
    ['workout','fitness'],['schedule','productivity'],['audit github','quality']]
    .map(([q,expected]) => ({q,pass:run(q).agent===expected && run(q).externalActions===0}))
}
