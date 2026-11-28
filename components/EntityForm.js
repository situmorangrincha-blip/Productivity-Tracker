'use client'
import { useState } from 'react'
import Overlay from './Overlay'
import { useApp } from '@/lib/store'

export default function EntityForm() {
  const { form, closeForm, data, create, update, remove, FORMS } = useApp()
  const cfg = FORMS[form.kind]
  const editing = !!form.initial.id
  const [v, setV] = useState(() => {
    const o = {}
    for (const f of cfg.fields) o[f.k] = form.initial[f.k] ?? f.def ?? (f.t === 'bool' ? false : '')
    return o
  })
  const [err, setErr] = useState('')
  const set = (k, val) => setV((x) => ({ ...x, [k]: val }))

  const options = (f) => Array.isArray(f.opts)
    ? f.opts
    : (data[f.opts.from] || []).map((r) => [r.id, `${f.opts.icon && r[f.opts.icon] ? r[f.opts.icon] + ' ' : ''}${r[f.opts.label]}`])

  const submit = (e) => {
    e.preventDefault()
    for (const f of cfg.fields) if (f.req && !String(v[f.k]).trim()) return setErr(`${f.l} wajib diisi.`)
    const row = {}
    for (const f of cfg.fields) row[f.k] = f.num ? Number(v[f.k]) : v[f.k]
    if (editing) update(cfg.table, form.initial.id, row); else create(cfg.table, { ...row, ...(form.initial.extra || {}) })
    closeForm()
  }
  const del = () => { if (confirm(`Hapus ${cfg.title.toLowerCase()} ini?`)) { remove(cfg.table, form.initial.id); closeForm() } }

  return (
    <Overlay onClose={closeForm} wide={cfg.fields.some((f) => f.tall)}>
      <form className="eform" onSubmit={submit}>
        <h2>{editing ? 'Ubah' : 'Tambah'} {cfg.title.toLowerCase()}</h2>
        {cfg.fields.map((f, i) => (
          <label key={f.k} className={f.t === 'bool' ? 'chkrow' : 'fld'}>
            <span>{f.l}</span>
            {f.opts ? (
              <select className="field" value={v[f.k] ?? ''} onChange={(e) => set(f.k, e.target.value)}>
                <option value="">—</option>
                {options(f).map(([val, lab]) => <option key={val} value={val}>{lab}</option>)}
              </select>
            ) : f.t === 'area' ? (
              <textarea className={`field ${f.tall ? 'tall' : ''}`} value={v[f.k]} onChange={(e) => set(f.k, e.target.value)} />
            ) : f.t === 'bool' ? (
              <input type="checkbox" checked={!!v[f.k]} onChange={(e) => set(f.k, e.target.checked)} />
            ) : (
              <input className={f.t === 'color' ? 'field color' : 'field'} type={f.t || 'text'} value={v[f.k]} onChange={(e) => set(f.k, e.target.value)} autoFocus={i === 0 && !editing} />
            )}
          </label>
        ))}
        {err && <p className="err">{err}</p>}
        <div className="frow">
          <button className="btn solid">Simpan</button>
          {editing && <button type="button" className="btn ghost danger" onClick={del}>Hapus</button>}
        </div>
      </form>
    </Overlay>
  )
}
