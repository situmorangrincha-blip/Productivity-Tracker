'use client'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/lib/store'
import { Panel, Tabs, AddBtn, Empty } from '@/components/ui'
import { AreaCard, GoalCard, ProjectCard, NotebookCard } from '@/components/Cards'
import Radar from '@/components/Radar'
import PixelArt from '@/components/PixelArt'
import { TLink } from '@/components/Transition'
import { HARI, BLN, ymd, addDays, weekStart, today, parse } from '@/lib/dates'
import { quadrant } from '@/lib/calc'
import { OWNER_NAME } from '@/lib/config'

function Public() {
  return (
    <div className="landing">
      <h2>Halo, ini ruang {OWNER_NAME}.</h2>
      <p className="muted">Pratinjau karya dan judul tulisan terbuka untuk siapa saja. Isi lengkapnya perlu kode atau izin. Ruang pribadi hanya untuk pemilik.</p>
      <div className="tiles two">
        {[['Karya', '/works', 'Proyek Vercel & GitHub', '#8B6CFF'], ['Tulisan', '/writing', 'Opini dan cerita fiksi', '#22C3A6']].map(([n, h, s, c]) => (
          <TLink key={h} href={h} color={c} label={n} className="card tile">
            <div className="cover"><PixelArt seed={n} color={c} /></div>
            <div className="cbody"><h3>{n}</h3><p className="muted">{s}</p></div>
          </TLink>
        ))}
      </div>
    </div>
  )
}

function Weekly() {
  const { data, update } = useApp()
  const [mode, setMode] = useState('week')
  const [off, setOff] = useState(0)
  const t0 = today()
  const base = mode === 'week' ? addDays(weekStart(new Date()), off * 7) : new Date(new Date().getFullYear(), new Date().getMonth() + off, 1)
  const days = useMemo(() => {
    if (mode === 'week') return Array.from({ length: 7 }, (_, i) => addDays(base, i))
    const first = weekStart(base), end = new Date(base.getFullYear(), base.getMonth() + 1, 0)
    const n = Math.ceil(((end - first) / 864e5 + 1) / 7) * 7
    return Array.from({ length: n }, (_, i) => addDays(first, i))
  }, [mode, off]) // eslint-disable-line
  const title = mode === 'week' ? `${days[0].getDate()} ${BLN[days[0].getMonth()]} – ${days[6].getDate()} ${BLN[days[6].getMonth()]} ${days[6].getFullYear()}` : `${BLN[base.getMonth()]} ${base.getFullYear()}`
  const by = (k) => data.tasks.filter((t) => t.due === k)

  return (
    <Panel icon="🗓️" title="Weekly-Overview" className="weekly">
      <div className="wk-head">
        <Tabs tabs={[['week', 'Minggu ini'], ['month', 'Bulan ini']]} value={mode} onChange={(m) => { setMode(m); setOff(0) }} />
        <div className="wk-nav">
          <b>{title}</b>
          <button className="icon-btn sm" onClick={() => setOff(off - 1)} aria-label="Sebelumnya">‹</button>
          <button className="btn ghost xs" onClick={() => setOff(0)}>Hari ini</button>
          <button className="icon-btn sm" onClick={() => setOff(off + 1)} aria-label="Berikutnya">›</button>
        </div>
      </div>
      <div className={`cal ${mode}`}>
        {days.slice(0, 7).map((d) => <div key={d.getDay()} className="dow">{HARI[d.getDay()]}</div>)}
        {days.map((d) => {
          const k = ymd(d), ts = by(k), muted = mode === 'month' && d.getMonth() !== base.getMonth()
          return (
            <div key={k} className={`day ${k === t0 ? 'now' : ''} ${muted ? 'dim' : ''}`}>
              <span className="dn">{d.getDate()}</span>
              {(mode === 'week' ? ts : ts.slice(0, 2)).map((t) => (
                <div key={t.id} className={`wtask ${t.done ? 'is-done' : k < t0 ? 'late' : ''}`}>
                  <p>{t.title}</p>
                  {mode === 'week' && <button onClick={() => update('tasks', t.id, { done: !t.done })}>{t.done ? 'Selesai ✓' : 'Tandai selesai'}</button>}
                </div>
              ))}
              {mode === 'month' && ts.length > 2 && <small className="more">+{ts.length - 2}</small>}
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

function Dashboard() {
  const { data, openForm } = useApp()
  const router = useRouter()
  const [pt, setPt] = useState('ongoing')
  const [gt, setGt] = useState('ongoing')
  const projects = data.projects.filter((p) => (pt === 'ongoing' ? p.status !== 'completed' : p.status === 'completed'))
  const goals = data.goals.filter((g) => (gt === 'ongoing' ? g.status !== 'achieved' : g.status === 'achieved'))
  const open = data.tasks.filter((t) => !t.done)
  const tiles = [
    ['PARA-Method', '/para', '#22C3A6', `${data.projects.filter((p) => p.status !== 'completed').length} project · ${data.areas.length} area`],
    ['Get-Things-Done', '/gtd', '#FF7A45', `${open.filter((t) => t.gtd === 'inbox').length} di inbox · ${open.filter((t) => t.gtd === 'next').length} next action`],
    ['Eisenhower-Matrix', '/matrix', '#8B6CFF', `${open.filter((t) => quadrant(t) === 1).length} perlu dikerjakan sekarang`],
  ]
  return (
    <div className="dash">
      <Panel icon="🌸" title="Life-Areas" actions={<AddBtn onClick={() => openForm('area')}>Area</AddBtn>}>
        <div className="grid g5">{data.areas.map((a) => <AreaCard key={a.id} a={a} onOpen={() => router.push('/areas')} />)}</div>
      </Panel>

      <div className="row2">
        <Panel icon="📊" title="Wheel-Of-Life"><Radar /></Panel>
        <Panel icon="🧰" title="Projects" actions={<AddBtn onClick={() => openForm('project')}>Project</AddBtn>}>
          <Tabs tabs={[['ongoing', 'Berjalan'], ['completed', 'Selesai']]} value={pt} onChange={setPt} />
          {projects.length ? <div className="grid g3">{projects.slice(0, 6).map((p) => <ProjectCard key={p.id} p={p} />)}</div> : <Empty>Belum ada project di sini.</Empty>}
        </Panel>
      </div>

      <div className="tiles three">
        {tiles.map(([n, h, c, s]) => (
          <TLink key={h} href={h} color={c} label={n.replace('-', ' ')} className="card tile">
            <div className="cover"><PixelArt seed={n} color={c} /></div>
            <div className="cbody"><h3>{n}</h3><p className="muted">{s}</p></div>
          </TLink>
        ))}
      </div>

      <Panel icon="🎯" title="Life-Goals" actions={<AddBtn onClick={() => openForm('goal')}>Goal</AddBtn>}>
        <Tabs tabs={[['ongoing', 'Berjalan'], ['completed', 'Tercapai']]} value={gt} onChange={setGt} />
        {goals.length ? <div className="grid g4">{goals.slice(0, 8).map((g) => <GoalCard key={g.id} g={g} />)}</div> : <Empty>Belum ada goal di sini.</Empty>}
      </Panel>

      <Panel icon="📓" title="My-Notebooks" actions={<AddBtn onClick={() => openForm('notebook')}>Notebook</AddBtn>}>
        <div className="grid g5">{data.notebooks.map((n) => <NotebookCard key={n.id} n={n} onClick={() => router.push('/notes')} />)}</div>
      </Panel>

      <Weekly />
    </div>
  )
}

export default function Home() {
  const { auth, data } = useApp()
  if (!auth) return <p className="muted pad">Memuat…</p>
  if (!auth.owner) return <Public />
  if (!data) return <p className="muted pad">Memuat data…</p>
  return <Dashboard />
}
