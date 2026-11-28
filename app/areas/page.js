'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { OwnerOnly, AddBtn, Empty } from '@/components/ui'
import { AreaCard, GoalCard, ProjectCard } from '@/components/Cards'
import Overlay from '@/components/Overlay'
import { areaStats } from '@/lib/calc'

function Detail({ id, onClose }) {
  const { data, openForm } = useApp()
  const a = data.areas.find((x) => x.id === id)
  if (!a) return null
  const s = areaStats(data, a)
  const goals = data.goals.filter((g) => g.area_id === id), projects = data.projects.filter((p) => p.area_id === id)
  return (
    <Overlay side onClose={onClose}>
      <div className="adetail" style={{ '--c': a.color }}>
        <h2><span>{a.icon}</span> {a.name}</h2>
        <p className="muted">Progres {s.progress}% · skor Wheel of Life {a.score}/10</p>
        <div className="frow"><button className="btn ghost sm" onClick={() => openForm('area', a)}>Ubah area</button></div>
        <h3 className="sub">Goals <AddBtn onClick={() => openForm('goal', { area_id: a.id })}>Goal</AddBtn></h3>
        {goals.length ? <div className="grid g2">{goals.map((g) => <GoalCard key={g.id} g={g} />)}</div> : <Empty>Belum ada goal.</Empty>}
        <h3 className="sub">Projects <AddBtn onClick={() => openForm('project', { area_id: a.id })}>Project</AddBtn></h3>
        {projects.length ? <div className="grid g2">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div> : <Empty>Belum ada project.</Empty>}
      </div>
    </Overlay>
  )
}

function Body() {
  const { data, openForm } = useApp()
  const [open, setOpen] = useState(null)
  return (
    <section className="page">
      <div className="page-head"><h1>Areas</h1><AddBtn onClick={() => openForm('area')}>Life area</AddBtn></div>
      <p className="intro">Bidang hidup yang lu jaga. Progres dihitung dari goal di dalamnya.</p>
      {data.areas.length ? <div className="grid g4">{data.areas.map((a) => <AreaCard key={a.id} a={a} onOpen={() => setOpen(a.id)} />)}</div> : <Empty>Belum ada area.</Empty>}
      {open && <Detail id={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
export default function Page() { return <OwnerOnly><Body /></OwnerOnly> }
