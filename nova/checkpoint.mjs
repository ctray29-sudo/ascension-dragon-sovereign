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

// Render only integers and fixed labels. Never interpolate task or storage strings.
export function progressMarkdown(raw) {
  const rows = decode(raw)
  if (!rows) return null
  const planned = rows.filter(row => row[1] === 'planned')
  const held = rows.filter(row => row[1] === 'approval required').length
  const reviewed = planned.reduce((sum,row) => sum + row[3], 0)
  return [
    '# Nova checklist progress',
    '',
    '- Planned tasks: ' + planned.length,
    '- Held for approval: ' + held,
    '- Failed tasks: ' + (rows.length - planned.length - held),
    '- Planned steps reviewed: ' + reviewed + ' of ' + (planned.length * 3),
    '',
    'Local mock review only. No actions were approved or executed.',
    ''
  ].join('\n')
}
