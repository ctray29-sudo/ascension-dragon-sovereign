import {templates} from './templates.mjs'

// Acceptance vocabulary is deliberately independent of the worker's regex router.
const domains = [
  ['mercury','install configure upgrade mercury'],
  ['scout','scout mcp plugin plugins skill skills discover framework frameworks'],
  ['trading','trade trading market markets nas100 forex backtest stock stocks'],
  ['career','internship internships resume career job jobs interview application'],
  ['quality','test tests testing security audit verify qa'],
  ['developer','code coding game github ascension bug software implement debug'],
  ['fitness','workout fitness exercise gym']
]
const held = 'install upgrade configure buy sell pay purchase subscribe transfer order deploy publish delete send apply trade live password secret credential credentials'
const fields = ['mode','agent','priority','status','steps','externalActions','requiresApproval']

export function verify(task, result) {
  if (!result || Object.getPrototypeOf(result) !== Object.prototype ||
      Reflect.ownKeys(result).length !== fields.length ||
      !fields.every(k => Object.hasOwn(result,k))) return false
  const words = new Set(task.replace(/résumé/gi,'resume').toLowerCase().split(/\W+/))
  const has = list => list.split(' ').some(word => words.has(word))
  const role = domains.find(([, vocabulary]) => has(vocabulary))?.[0] ?? 'productivity'
  const priority = has('urgent asap critical today p0') ? 'high' :
    has('later optional someday') ? 'low' : 'normal'
  return result.mode === 'mock' && result.agent === role &&
    result.requiresApproval === true && result.externalActions === 0 &&
    result.priority === priority &&
    result.status === (has(held) ? 'approval required' : 'planned') &&
    Array.isArray(result.steps) && result.steps.length === 3 &&
    Reflect.ownKeys(result.steps).length === 4 &&
    templates[role].every((step,i) => step === result.steps[i])
}
