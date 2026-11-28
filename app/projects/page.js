'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { OwnerOnly, AddBtn, Empty, Tabs } from '@/components/ui'
import { ProjectCard } from '@/components/Cards'

function Body() {
  const { data, openForm } = useApp()
  const [t, setT] = useState('ongoing')
  const list = data.projects.filter((p) => (t === 'ongoing' ? p.status !== 'completed' : p.status === 'completed'))
  return (
    <section className="page">
      <div className="page-head"><h1>Projects</h1><AddBtn onClick={() => openForm('project')}>Project</AddBtn></div>
      <p className="intro">Kumpulan task dengan hasil akhir yang jelas.</p>
      <Tabs tabs={[['ongoing', 'Berjalan'], ['completed', 'Selesai']]} value={t} onChange={setT} />
      {list.length ? <div className="grid g3">{list.map((p) => <ProjectCard key={p.id} p={p} expanded />)}</div> : <Empty>Belum ada project di sini.</Empty>}
    </section>
  )
}
export default function Page() { return <OwnerOnly><Body /></OwnerOnly> }
