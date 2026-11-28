'use client'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { OwnerOnly, AddBtn, Empty, Tabs } from '@/components/ui'
import { GoalCard } from '@/components/Cards'

function Body() {
  const { data, openForm } = useApp()
  const [t, setT] = useState('ongoing')
  const list = data.goals.filter((g) => (t === 'all' ? true : t === 'ongoing' ? g.status !== 'achieved' : g.status === 'achieved'))
  return (
    <section className="page">
      <div className="page-head"><h1>Goals</h1><AddBtn onClick={() => openForm('goal')}>Goal</AddBtn></div>
      <p className="intro">Target yang mau dicapai. Progres naik otomatis saat task terkait selesai.</p>
      <Tabs tabs={[['ongoing', 'Berjalan'], ['achieved', 'Tercapai'], ['all', 'Semua']]} value={t} onChange={setT} />
      {list.length ? <div className="grid g4">{list.map((g) => <GoalCard key={g.id} g={g} />)}</div> : <Empty>Belum ada goal di sini.</Empty>}
    </section>
  )
}
export default function Page() { return <OwnerOnly><Body /></OwnerOnly> }
