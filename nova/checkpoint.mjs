import {templates} from './templates.mjs'

// Only finite labels and counters cross the storage boundary.
export function snapshot(reports) {
  return reports.map(({line,status,agent}) =>
    [line,status,status === 'failed' ? null : agent,0])
}

export function decode(raw) {
  if (!raw || raw.length > 1024) return null
  try {
    const rows = JSON.parse(raw)
    if (!Array.isArray(rows) || !rows.length || rows.length > 12) return null
    const seen = new Set()
    for (const row of rows) {
      if (!Array.isArray(row) || row.length !== 4) return null
      const [line,status,role,done] = row
      if (!Number.isInteger(line) || line < 1 || line > rows.length || seen.has(line)) return null
      seen.add(line)
      if (!['planned','approval required','failed'].includes(status)) return null
      if (status === 'failed' ? role !== null :
        typeof role !== 'string' || !Object.hasOwn(templates, role)) return null
      if (!Number.isInteger(done) || done < 0 || done > 3 ||
        (status !== 'planned' && done !== 0)) return null
    }
    return rows
  } catch { return null }
}
