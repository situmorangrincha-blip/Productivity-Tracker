'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import Gate from './Gate'

export function Panel({ icon, title, actions, children, className = '', collapsible = true, flush }) {
  const [c, setC] = useState(false)
  return (
    <section className={`panel ${className}`}>
      <header className="ph">
        <span className="pi" aria-hidden="true">{icon}</span>
        <h2>{title}</h2>
        <span className="grow" />
        {actions}
        {collapsible && <button className={`pc ${c ? 'is-c' : ''}`} onClick={() => setC(!c)} aria-label={c ? 'Buka panel' : 'Tutup panel'} aria-expanded={!c}>«</button>}
      </header>
      {!c && <div className={flush ? 'pbody flush' : 'pbody'}>{children}</div>}
    </section>
  )
}
export const Bar = ({ v, color }) => <div className="bar-t"><i style={{ width: `${Math.max(0, Math.min(100, v))}%`, background: color || 'var(--accent)' }} /></div>
export const Pill = ({ children, tone = '', onClick, title }) => (onClick
  ? <button className={`pill ${tone}`} onClick={onClick} title={title}>{children}</button>
  : <span className={`pill ${tone}`}>{children}</span>)
export const Tabs = ({ tabs, value, onChange, extra }) => (
  <div className="tabs" role="tablist">
    {tabs.map(([k, n]) => <button role="tab" aria-selected={value === k} key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{n}</button>)}
    {extra}
  </div>
)
export const Empty = ({ children, action }) => <p className="empty">{children}{action}</p>
export const AddBtn = ({ children, onClick }) => <button className="addrow" onClick={onClick}>+ {children}</button>

// Halaman privat: minta kode pemilik, lalu tampilkan isi setelah data siap
export function OwnerOnly({ children }) {
  const { auth, data, refreshAuth } = useApp()
  if (!auth) return <p className="muted pad">Memuat…</p>
  if (!auth.owner)
    return <Gate scope="owner" title="Ruang pribadi" sub="Masukkan kode pemilik untuk membuka Second Brain." onClose={() => (location.href = '/')} onGranted={refreshAuth} />
  if (!data) return <p className="muted pad">Memuat data…</p>
  return children
}
