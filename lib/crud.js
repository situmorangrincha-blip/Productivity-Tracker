import { db } from './db'
import { COLS, INT, BOOL, JSONB } from './schema'

const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)

function norm(col, v) {
  if (INT.has(col)) return v === '' || v == null ? null : Number(v)
  if (BOOL.has(col)) return !!v
  if (JSONB.has(col)) return JSON.stringify(v ?? [])
  if ((col.endsWith('_id') || col === 'due') && v === '') return null
  if (typeof v === 'string') return v.slice(0, 20000)
  return v
}
const ph = (col, i) => (JSONB.has(col) ? `$${i}::jsonb` : `$${i}`)

export async function loadAll() {
  const c = await db()
  const out = {}
  for (const t of Object.keys(COLS)) {
    const order = t === 'areas' ? 'pos, created_at' : t === 'daily' ? 'id desc limit 90' : 'created_at'
    out[t] = await c.q(`select * from ${t} order by ${order}`)
  }
  return out
}

export async function insertRow(table, row) {
  if (!COLS[table]) throw new Error('Tabel tidak dikenal')
  const c = await db()
  const id = /^[A-Za-z0-9-]{6,40}$/.test(row.id || '') ? row.id : uid()
  const cols = COLS[table].filter((k) => k in row && k !== 'done')
  const vals = cols.map((k) => norm(k, row[k]))
  const sql = `insert into ${table}(id${cols.map((k) => ',' + k).join('')}) values($1${cols.map((k, i) => ',' + ph(k, i + 2)).join('')}) returning *`
  const r = (await c.q(sql, [id, ...vals]))[0]
  if (table === 'tasks' && row.frog) await c.q('update tasks set frog=false where id<>$1', [id])
  return r
}

export async function updateRow(table, id, patch) {
  if (!COLS[table]) throw new Error('Tabel tidak dikenal')
  const c = await db()
  const keys = COLS[table].filter((k) => k in patch)
  const sets = keys.map((k, i) => `${k}=${ph(k, i + 2)}`)
  const vals = keys.map((k) => norm(k, patch[k]))

  if (table === 'tasks') {
    const i = sets.findIndex((s) => s.startsWith('done='))
    if ('done' in patch) {
      const cur = (await c.q('select frog,done from tasks where id=$1', [id]))[0]
      if (cur && !!patch.done !== cur.done) {
        sets.push(patch.done ? 'done_at=now()' : 'done_at=null')
        if (patch.done && cur.frog) sets.push('was_frog=true', 'frog=false')
      } else if (i >= 0) { sets.splice(i, 1); vals.splice(i, 1); /* tidak berubah */ }
    }
    if (patch.frog === true) await c.q('update tasks set frog=false where id<>$1', [id])
  }
  if (table === 'notes') sets.push('updated_at=now()')
  if (!sets.length) return (await c.q(`select * from ${table} where id=$1`, [id]))[0]
  // placeholder harus berurutan setelah penghapusan; susun ulang
  let n = 1
  const fixed = sets.map((s) => (s.includes('$') ? s.replace(/\$\d+/, `$${++n}`) : s))
  return (await c.q(`update ${table} set ${fixed.join(',')} where id=$1 returning *`, [id, ...vals]))[0]
}

export async function deleteRow(table, id) {
  if (!COLS[table]) throw new Error('Tabel tidak dikenal')
  await (await db()).q(`delete from ${table} where id=$1`, [id])
}
