'use client'
import { useCallback, useEffect, useState } from 'react'
import Gate from '@/components/Gate'
import Overlay from '@/components/Overlay'
import { useApp } from '@/lib/store'
import { Tabs, Empty } from '@/components/ui'

export default function Works() {
  const { auth, refreshAuth } = useApp()
  const [data, setData] = useState(null)
  const [gate, setGate] = useState(false)
  const [adding, setAdding] = useState(false)
  const [filter, setFilter] = useState('Semua')
  const [f, setF] = useState({ url: '', title: '', desc: '' })
  const [err, setErr] = useState('')

  const load = useCallback(async () => setData(await fetch('/api/works').then((r) => r.json())), [])
  useEffect(() => { load() }, [load, auth])

  const granted = async () => { setGate(false); await refreshAuth(); load() }
  const save = async (e) => {
    e.preventDefault(); setErr('')
    const r = await fetch('/api/works', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(f) })
    if (!r.ok) return setErr((await r.json()).error || 'Gagal menyimpan.')
    setAdding(false); setF({ url: '', title: '', desc: '' }); load()
  }
  const del = async (id) => { if (confirm('Hapus karya ini?')) { await fetch(`/api/works?id=${id}`, { method: 'DELETE' }); load() } }

  const kinds = ['Semua', ...new Set((data?.works || []).map((w) => w.kind))]
  const list = (data?.works || []).filter((w) => filter === 'Semua' || w.kind === filter)

  return (
    <section className="page works">
      <div className="page-head">
        <h1>Karya</h1>
        {data?.owner && <button className="btn solid sm" onClick={() => setAdding(true)}>+ Tambah karya</button>}
      </div>
      <p className="intro">Pratinjau terbuka untuk siapa saja. Tautan ke proyeknya baru muncul setelah akses disetujui.</p>
      {kinds.length > 2 && <Tabs tabs={kinds.map((k) => [k, k])} value={filter} onChange={setFilter} />}
      {data && list.length === 0 && <Empty>Belum ada karya.</Empty>}
      <div className="wgrid">
        {list.map((w, i) => (
          <article className="card wcard" key={w.id} style={{ '--i': i }}>
            <div className="shot">
              <div className="chrome"><i /><i /><i /></div>
              <div className="phold">{w.kind}</div>
              <img src={`/api/preview/${w.id}`} alt={`Pratinjau ${w.title}`} loading="lazy" onError={(e) => (e.currentTarget.style.display = 'none')} />
            </div>
            <div className="wbody">
              <div className="wtop"><h3>{w.title}</h3><span className="pill">{w.kind}</span></div>
              {w.desc && <p>{w.desc}</p>}
              <div className="wfoot">
                {data.open && w.url ? <a className="btn solid sm" href={w.url} target="_blank" rel="noopener noreferrer">Buka proyek</a> : <button className="btn ghost sm" onClick={() => setGate(true)}>Minta akses</button>}
                {data.owner && <button className="btn ghost sm" onClick={() => del(w.id)}>Hapus</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
      {gate && <Gate scope="works" title="Buka karya" sub="Masukkan kode, atau minta izin dan tunggu persetujuan." onClose={() => setGate(false)} onGranted={granted} />}
      {adding && (
        <Overlay onClose={() => setAdding(false)}>
          <form className="eform" onSubmit={save}>
            <h2>Tambah karya</h2>
            <p className="muted">Tempel link Vercel atau GitHub. Pratinjau dibuat otomatis.</p>
            <input className="field" placeholder="https://proyek-lu.vercel.app" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} autoFocus />
            <input className="field" placeholder="Judul" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            <input className="field" placeholder="Deskripsi singkat" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
            {err && <p className="err">{err}</p>}
            <button className="btn solid" disabled={!f.url}>Simpan karya</button>
          </form>
        </Overlay>
      )}
    </section>
  )
}
