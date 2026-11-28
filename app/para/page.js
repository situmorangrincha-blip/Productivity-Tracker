'use client'
import { useApp } from '@/lib/store'
import { OwnerOnly, Empty } from '@/components/ui'
import TaskNav from '@/components/TaskNav'
import { projectStats } from '@/lib/calc'
import { Bar } from '@/components/ui'
import Link from 'next/link'

function Body() {
  const { data, openForm } = useApp()
  const projects = data.projects.filter((p) => p.status !== 'completed')
  const archive = [
    ...data.projects.filter((p) => p.status === 'completed').map((p) => ({ id: p.id, t: p.title, s: 'Project selesai', f: () => openForm('project', p) })),
    ...data.goals.filter((g) => g.status === 'achieved').map((g) => ({ id: g.id, t: g.title, s: 'Goal tercapai', f: () => openForm('goal', g) })),
  ]
  const col = (title, sub, children) => <div className="kcol"><h3>{title}</h3><p className="muted sm">{sub}</p>{children}</div>
  return (
    <section className="page">
      <div className="page-head"><h1>PARA Method</h1></div>
      <TaskNav />
      <div className="kanban">
        {col('Projects', 'Punya tenggat dan hasil akhir', projects.length ? projects.map((p) => (
          <button key={p.id} className="pitem" onClick={() => openForm('project', p)}><b>{p.title}</b><Bar v={projectStats(data, p).pct} /></button>
        )) : <Empty>Belum ada project.</Empty>)}
        {col('Areas', 'Tanggung jawab berkelanjutan', data.areas.map((a) => <Link key={a.id} href="/areas" className="pitem"><b>{a.icon} {a.name}</b></Link>))}
        {col('Resources', 'Topik dan sumber yang berguna', <>
          {data.topics.map((t) => <Link key={t.id} href="/topics" className="pitem"><b>🏷️ {t.title}</b></Link>)}
          {data.resources.slice(0, 8).map((r) => <button key={r.id} className="pitem" onClick={() => openForm('resource', r)}><b>🔗 {r.title}</b></button>)}
          {!data.topics.length && !data.resources.length && <Empty>Belum ada topik atau sumber.</Empty>}
        </>)}
        {col('Archive', 'Yang sudah selesai', archive.length ? archive.slice(0, 12).map((x) => <button key={x.id} className="pitem" onClick={x.f}><b>{x.t}</b><span className="muted sm">{x.s}</span></button>) : <Empty>Belum ada arsip.</Empty>)}
      </div>
    </section>
  )
}
export default function Page() { return <OwnerOnly><Body /></OwnerOnly> }
