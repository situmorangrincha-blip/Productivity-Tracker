'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { OwnerOnly, Empty } from '@/components/ui'
import TaskRow from '@/components/TaskRow'
import TaskNav from '@/components/TaskNav'
import { quadrant } from '@/lib/calc'

const Q = [
  [1, 'Do first', 'Penting & mendesak', { important: true, urgent: true }, 'var(--p1)'],
  [2, 'Schedule', 'Penting, tidak mendesak', { important: true, urgent: false }, 'var(--accent)'],
  [3, 'Delegate', 'Mendesak, kurang penting', { important: false, urgent: true }, 'var(--p2)'],
  [4, 'Eliminate', 'Tidak penting & tidak mendesak', { important: false, urgent: false }, 'var(--mute)'],
]

function Body() {
  const { data, update, create } = useApp()
  const [over, setOver] = useState(0)
  const [txt, setTxt] = useState('')
  const open = data.tasks.filter((t) => !t.done)
  const drop = (e, flags) => { e.preventDefault(); setOver(0); const id = e.dataTransfer.getData('text/plain'); if (id) update('tasks', id, flags) }
  return (
    <section className="page">
      <div className="page-head"><h1>Eisenhower Matrix</h1></div>
      <TaskNav />
      <p className="intro">Seret task antar kuadran untuk mengubah penting dan mendesaknya.</p>
      <form className="adder one" onSubmit={(e) => { e.preventDefault(); if (txt.trim()) { create('tasks', { title: txt.trim(), important: true, urgent: true, priority: 1 }); setTxt('') } }}>
        <input className="add-in" placeholder="Task baru (masuk ke Do first), lalu Enter" value={txt} onChange={(e) => setTxt(e.target.value)} />
        <button className="btn solid sm">Tambah</button>
      </form>
      <div className="matrix">
        {Q.map(([n, name, desc, flags, col]) => {
          const ts = open.filter((t) => quadrant(t) === n)
          return (
            <div key={n} className={`quad ${over === n ? 'over' : ''}`} style={{ '--q': col }} onDragOver={(e) => { e.preventDefault(); setOver(n) }} onDragLeave={() => setOver(0)} onDrop={(e) => drop(e, flags)}>
              <h3>{name} <b>{ts.length}</b></h3>
              <p className="muted sm">{desc}</p>
              {ts.length ? <ul>{ts.map((t) => (
                <div key={t.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)} className="kitem drag"><TaskRow t={t} project /></div>
              ))}</ul> : <Empty>Seret task ke sini.</Empty>}
            </div>
          )
        })}
      </div>
    </section>
  )
}
export default function Page() { return <OwnerOnly><Body /></OwnerOnly> }
