'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { FORMS } from './forms'
import { today } from './dates'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)
const EMPTY = { areas: [], goals: [], projects: [], tasks: [], notebooks: [], topics: [], notes: [], resources: [], books: [], highlights: [], daily: [] }

export function AppProvider({ children }) {
  const [auth, setAuth] = useState(null) // {owner, works, writing}
  const [data, setData] = useState(null)
  const [toast, setToast] = useState('')
  const [form, setForm] = useState(null) // { kind, initial }

  const notify = useCallback((m) => { setToast(m); setTimeout(() => setToast(''), 3500) }, [])

  const load = useCallback(async () => {
    const r = await fetch('/api/data')
    const d = await r.json().catch(() => ({}))
    if (r.status === 401) return setData(null)
    if (!r.ok) return notify(d.error || 'Gagal memuat data.')
    setData({ ...EMPTY, ...d })
  }, [notify])

  const refreshAuth = useCallback(async () => {
    const a = await fetch('/api/auth').then((r) => r.json()).catch(() => ({}))
    setAuth(a)
    if (a.owner) await load(); else setData(null)
    return a
  }, [load])

  useEffect(() => { refreshAuth() }, [refreshAuth])

  const api = useCallback(async (method, body, qs = '') => {
    const r = await fetch('/api/data' + qs, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.error || 'Gagal menyimpan.')
    return d
  }, [])

  const create = useCallback(async (table, row) => {
    const id = row.id || newId()
    const tmp = { created_at: new Date().toISOString(), done: false, ...row, id }
    setData((d) => ({ ...d, [table]: [...(table === 'tasks' && row.frog ? d[table].map((x) => ({ ...x, frog: false })) : d[table]), tmp] }))
    try {
      const { row: saved } = await api('POST', { table, row: { ...row, id } })
      setData((d) => ({ ...d, [table]: d[table].map((x) => (x.id === id ? saved : x)) }))
    } catch (e) { setData((d) => ({ ...d, [table]: d[table].filter((x) => x.id !== id) })); notify(e.message) }
    return id
  }, [api, notify])

  const update = useCallback(async (table, id, patch) => {
    setData((d) => ({
      ...d,
      [table]: d[table].map((x) => {
        if (x.id !== id) return table === 'tasks' && patch.frog === true ? { ...x, frog: false } : x
        const n = { ...x, ...patch }
        if (table === 'tasks' && 'done' in patch && patch.done !== x.done) {
          n.done_at = patch.done ? new Date().toISOString() : null
          if (patch.done && x.frog) { n.was_frog = true; n.frog = false }
        }
        return n
      }),
    }))
    try {
      const { row } = await api('PATCH', { table, id, patch })
      if (row) setData((d) => ({ ...d, [table]: d[table].map((x) => (x.id === id ? row : x)) }))
    } catch (e) { notify(e.message); load() }
  }, [api, notify, load])

  const remove = useCallback(async (table, id) => {
    setData((d) => ({ ...d, [table]: d[table].filter((x) => x.id !== id) }))
    try { await api('DELETE', null, `?table=${table}&id=${id}`); await load() } catch (e) { notify(e.message); load() }
  }, [api, notify, load])

  // daily report: satu baris per tanggal (id = YYYY-MM-DD)
  const saveDaily = useCallback(async (patch) => {
    const id = today()
    const cur = data?.daily.find((x) => x.id === id)
    if (cur) return update('daily', id, patch)
    return create('daily', { id, mood: '', note: '', top3: [], ...patch })
  }, [data, update, create])

  const openForm = useCallback((kind, initial = {}) => setForm({ kind, initial }), [])

  const value = useMemo(() => ({ auth, data, load, refreshAuth, create, update, remove, saveDaily, openForm, notify, form, closeForm: () => setForm(null), toast, FORMS }),
    [auth, data, load, refreshAuth, create, update, remove, saveDaily, openForm, notify, form, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
