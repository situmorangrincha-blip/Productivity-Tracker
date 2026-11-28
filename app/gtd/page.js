'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { OwnerOnly, Empty } from '@/components/ui'
import TaskRow from '@/components/TaskRow'
import TaskNav from '@/components/TaskNav'

const COLS = [['inbox', 'Inbox', 'Tangkap dulu, putuskan nanti'], ['next', 'Next actions', 'Langkah konkret berikutnya'], ['waiting', 'Waiting for', 'Menunggu orang lain'], ['someday', 'Someday / maybe', 'Ide untuk nanti']]

function Body() {
  const { data, create, update } = useApp()
  const [txt, setTxt] = useState('')
  const open = data.tasks.filter((t) => !t.done)
  const add = (e) => { e.preventDefault(); if (!txt.trim()) return; create('tasks', { title: txt.trim(), gtd: 'inbox', priority: 2 }); setTxt('') }
  return (
    <section className="page">
      <div className="page-head"><h1>Get Things Done</h1></div>
      <TaskNav />
      <form className="adder one" onSubmit={add}>
        <input className="add-in" placeholder="Tangkap sesuatu ke Inbox, lalu Enter" value={txt} onChange={(e) => setTxt(e.target.value)} />
        <button className="btn solid sm">Tangkap</button>
      </form>
      <div className="kanban">
        {COLS.map(([k, n, d]) => {
          const ts = open.filter((t) => (t.gtd || 'next') === k)
          return (
            <div key={k} className="kcol">
              <h3>{n} <b>{ts.length}</b></h3>
              <p className="muted sm">{d}</p>
              {ts.length ? <ul>{ts.map((t) => (
                <div key={t.id} className="kitem">
                  <TaskRow t={t} project />
                  <select className="field xs" value={k} onChange={(e) => update('tasks', t.id, { gtd: e.target.value })} aria-label="Pindah ke">
                    {COLS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              ))}</ul> : <Empty>Kosong.</Empty>}
            </div>
          )
        })}
      </div>
    </section>
  )
}
export default function Page() { return <OwnerOnly><Body /></OwnerOnly> }
