'use client'
import { useApp } from '@/lib/store'
import PixelArt from './PixelArt'
import { Bar, Pill } from './ui'
import { areaStats, goalProgress, projectStats, dueText } from '@/lib/calc'

const GOAL_LABEL = { not_started: 'Belum mulai', in_progress: 'Berjalan', achieved: 'Tercapai' }
const GOAL_NEXT = { not_started: 'in_progress', in_progress: 'not_started' }

export function AreaCard({ a, onOpen }) {
  const { data } = useApp()
  const s = areaStats(data, a)
  return (
    <button className="card acard" onClick={onOpen} style={{ '--c': a.color }}>
      <div className="cover"><PixelArt seed={a.id} color={a.color} /></div>
      <div className="cbody">
        <h3><span aria-hidden="true">{a.icon}</span> {a.name}</h3>
        <p className="stat"><i className="b1" />Progres saat ini <b>{s.progress}%</b></p>
        <p className="stat"><i className="b2" />Goal aktif <b>{s.goals}</b></p>
        <p className="stat"><i className="b3" />Project aktif <b>{s.projects}</b></p>
      </div>
    </button>
  )
}

export function GoalCard({ g }) {
  const { data, update, openForm } = useApp()
  const a = data.areas.find((x) => x.id === g.area_id)
  const pr = goalProgress(data, g)
  const days = g.due && g.status !== 'achieved' ? dueText(Math.round((new Date(g.due + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5)) : null
  return (
    <article className={`card gcard ${g.status === 'achieved' ? 'is-ach' : ''}`}>
      <div className="ctop">
        <h3>{g.title}</h3>
        <button className="icon-btn sm" onClick={() => openForm('goal', g)} aria-label="Ubah goal">✎</button>
      </div>
      {a && <p className="chip-line"><span>{a.icon}</span> {a.name}</p>}
      <Bar v={pr} color={a?.color} />
      <p className="stat"><b>{pr}%</b> progres{days && <> · <span className={days.startsWith('Telat') ? 'late' : ''}>{days}</span></>}</p>
      <div className="crow">
        {g.status !== 'achieved'
          ? <button className="btn ghost xs" onClick={() => update('goals', g.id, { status: 'achieved' })}>✓ Tercapai</button>
          : <button className="btn ghost xs" onClick={() => update('goals', g.id, { status: 'in_progress' })}>Buka lagi</button>}
        <Pill tone={g.status} onClick={g.status === 'achieved' ? undefined : () => update('goals', g.id, { status: GOAL_NEXT[g.status] })} title="Ganti status">{GOAL_LABEL[g.status]}</Pill>
      </div>
    </article>
  )
}

export function ProjectCard({ p, expanded }) {
  const { data, update, openForm, create } = useApp()
  const a = data.areas.find((x) => x.id === p.area_id)
  const s = projectStats(data, p)
  const ts = data.tasks.filter((t) => t.project_id === p.id)
  const dt = dueText(s.days)
  return (
    <article className="card pcard">
      <div className="ctop">
        <h3>{p.title}</h3>
        <button className="icon-btn sm" onClick={() => openForm('project', p)} aria-label="Ubah project">✎</button>
      </div>
      {a && <p className="chip-line"><span>{a.icon}</span> {a.name}</p>}
      <Bar v={s.pct} color={a?.color} />
      <p className="stat">Total task <b>{s.total}</b></p>
      <p className="stat">Belum selesai <b>{s.left}</b></p>
      <p className="stat">Selesai <b>{s.done}</b></p>
      {dt && p.status !== 'completed' && <p className={`stat due ${s.days < 0 ? 'late' : ''}`}>📅 {dt}</p>}
      {expanded && (
        <ul className="mini">
          {ts.map((t) => (
            <li key={t.id} className={t.done ? 'is-done' : ''}>
              <input type="checkbox" checked={t.done} onChange={() => update('tasks', t.id, { done: !t.done })} aria-label={t.title} />
              <span>{t.title}</span>
              <button className="icon-btn sm" onClick={() => openForm('task', t)} aria-label="Ubah">✎</button>
            </li>
          ))}
          <li><button className="addrow" onClick={() => openForm('task', { extra: { project_id: p.id }, project_id: p.id, area_id: p.area_id || '' })}>+ Task di project ini</button></li>
        </ul>
      )}
      <div className="crow">
        {p.status !== 'completed'
          ? <button className="btn ghost xs" onClick={() => update('projects', p.id, { status: 'completed' })}>Selesai</button>
          : <button className="btn ghost xs" onClick={() => update('projects', p.id, { status: 'ongoing' })}>Buka lagi</button>}
      </div>
    </article>
  )
}

export function NotebookCard({ n, onClick, active }) {
  const { data } = useApp()
  const c = data.notes.filter((x) => x.notebook_id === n.id).length
  return (
    <button className={`card ncard ${active ? 'on' : ''}`} onClick={onClick}>
      <div className="cover"><PixelArt seed={n.id} color={n.color} /></div>
      <div className="cbody"><h3><span aria-hidden="true">{n.icon}</span> {n.title}</h3><p className="stat">Total catatan: <b>{c}</b></p></div>
    </button>
  )
}
