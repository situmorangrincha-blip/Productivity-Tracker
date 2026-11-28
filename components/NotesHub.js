'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useApp } from '@/lib/store'
import { OwnerOnly, AddBtn, Empty } from './ui'
import { NotebookCard } from './Cards'

const TABS = [['/notes', 'Catatan', 'notes'], ['/topics', 'Topik', 'topics'], ['/resources', 'Sumber', 'resources']]
const fmt = (s) => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

function Body({ tab }) {
  const { data, openForm } = useApp()
  const [nb, setNb] = useState('')
  const [q, setQ] = useState('')
  const notes = data.notes.filter((n) => (!nb || n.notebook_id === nb) && (!q || (n.title + n.body).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || String(b.updated_at).localeCompare(String(a.updated_at)))
  const topicName = (id) => data.topics.find((t) => t.id === id)?.title
  return (
    <section className="page">
      <div className="page-head">
        <h1>Knowledge</h1>
        <AddBtn onClick={() => openForm(tab === 'notes' ? 'note' : tab === 'topics' ? 'topic' : 'resource', tab === 'notes' && nb ? { notebook_id: nb } : {})}>{tab === 'notes' ? 'Catatan' : tab === 'topics' ? 'Topik' : 'Sumber'}</AddBtn>
      </div>
      <div className="tabs tasknav">{TABS.map(([h, n, k]) => <Link key={h} href={h} className={tab === k ? 'on' : ''}>{n}</Link>)}</div>

      {tab === 'notes' && (
        <>
          <div className="grid g5 nbs">
            {data.notebooks.map((n) => <NotebookCard key={n.id} n={n} active={nb === n.id} onClick={() => setNb(nb === n.id ? '' : n.id)} />)}
            <button className="card ncard add" onClick={() => openForm('notebook')}>+ Notebook</button>
          </div>
          <input className="field search" placeholder="Cari catatan…" value={q} onChange={(e) => setQ(e.target.value)} />
          {notes.length ? (
            <div className="grid g3">
              {notes.map((n) => (
                <button key={n.id} className="card note" onClick={() => openForm('note', n)}>
                  <h3>{n.pinned && '📌 '}{n.title}</h3>
                  <p>{(n.body || '').slice(0, 160)}</p>
                  <span className="muted sm">{fmt(n.updated_at)}{n.topic_id && ` · ${topicName(n.topic_id)}`}</span>
                </button>
              ))}
            </div>
          ) : <Empty>{q || nb ? 'Tidak ada catatan yang cocok.' : 'Belum ada catatan. Tulis yang pertama.'}</Empty>}
        </>
      )}

      {tab === 'topics' && (data.topics.length ? (
        <div className="grid g3">
          {data.topics.map((t) => {
            const n = data.notes.filter((x) => x.topic_id === t.id).length, r = data.resources.filter((x) => x.topic_id === t.id).length
            return (
              <button key={t.id} className="card note" onClick={() => openForm('topic', t)}>
                <h3>🏷️ {t.title}</h3><p>{t.note}</p><span className="muted sm">{n} catatan · {r} sumber</span>
              </button>
            )
          })}
        </div>
      ) : <Empty>Belum ada topik.</Empty>)}

      {tab === 'resources' && (data.resources.length ? (
        <ul className="plain">
          {data.resources.map((r) => (
            <li key={r.id} className="rrow">
              <span className="pill">{r.kind}</span>
              {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="rt">{r.title}</a> : <span className="rt">{r.title}</span>}
              <span className="muted sm">{topicName(r.topic_id)}</span>
              <button className="icon-btn sm" onClick={() => openForm('resource', r)} aria-label="Ubah">✎</button>
            </li>
          ))}
        </ul>
      ) : <Empty>Belum ada sumber.</Empty>)}
    </section>
  )
}
export default function NotesHub({ tab }) { return <OwnerOnly><Body tab={tab} /></OwnerOnly> }
