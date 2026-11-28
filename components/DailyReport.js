'use client'
import { useEffect, useState } from 'react'
import { useApp } from '@/lib/store'
import { Panel } from './ui'
import { today, ymd, addDays, HARI_FULL, BLN_FULL, weekNo, parse } from '@/lib/dates'

export const MOODS = [['productive', '🟢', 'Produktif'], ['calm', '🔵', 'Tenang'], ['inspired', '🟣', 'Terinspirasi'], ['tired', '🟠', 'Lelah'], ['stressed', '🔴', 'Tertekan']]

export default function DailyReport() {
  const { data, saveDaily, update } = useApp()
  const t = today(), now = new Date()
  const row = data.daily.find((x) => x.id === t)
  const [top, setTop] = useState([{ t: '', done: false }, { t: '', done: false }, { t: '', done: false }])
  useEffect(() => { const s = row?.top3 || []; setTop([0, 1, 2].map((i) => s[i] || { t: '', done: false })) }, [row?.top3]) // eslint-disable-line

  const commit = (next) => { setTop(next); saveDaily({ top3: next }) }
  const open = data.tasks.filter((x) => !x.done)
  const overdue = open.filter((x) => x.due && x.due < t)
  const lastWeek = open.filter((x) => x.due && x.due < t && x.due >= ymd(addDays(now, -7)))
  const monthEnd = ymd(new Date(now.getFullYear(), now.getMonth() + 1, 0))
  const upcoming = open.filter((x) => x.due && x.due >= t && x.due <= monthEnd)
  const frog = open.find((x) => x.frog) || [...open].sort((a, b) => a.priority - b.priority || (a.due || '9').localeCompare(b.due || '9'))[0]
  const doneCount = top.filter((x) => x.done && x.t).length, filled = top.filter((x) => x.t).length

  return (
    <Panel icon="☀️" title="Daily-Report" className="daily">
      <p className="date">{HARI_FULL[now.getDay()]}, {now.getDate()} {BLN_FULL[now.getMonth()]} {now.getFullYear()} <span>· Minggu {weekNo(now)}</span></p>
      <label className="moodrow">
        <span>Mood</span>
        <select className="field sm" value={row?.mood || ''} onChange={(e) => saveDaily({ mood: e.target.value })}>
          <option value="">Pilih mood</option>
          {MOODS.map(([k, e, n]) => <option key={k} value={k}>{e} {n}</option>)}
        </select>
      </label>

      {frog && (
        <div className="frogline">
          <span>🐸 Frog hari ini</span>
          <b>{frog.title}</b>
          <button className="btn solid xs" onClick={() => update('tasks', frog.id, { done: true })}>Selesai</button>
        </div>
      )}

      <p className="k">Top 3 hari ini ({doneCount}/{filled || 3})</p>
      <ul className="top3">
        {top.map((x, i) => (
          <li key={i} className={x.done ? 'is-done' : ''}>
            <input type="checkbox" checked={x.done} disabled={!x.t} onChange={(e) => commit(top.map((y, j) => (j === i ? { ...y, done: e.target.checked } : y)))} aria-label={`Selesai ${i + 1}`} />
            <input className="t3" placeholder={`Prioritas ${i + 1}`} value={x.t} onChange={(e) => setTop(top.map((y, j) => (j === i ? { ...y, t: e.target.value } : y)))} onBlur={() => saveDaily({ top3: top })} />
          </li>
        ))}
      </ul>

      <p className="k warn">Jatuh tempo & mendatang</p>
      <p className={`dueline ${overdue.length ? 'bad' : 'good'}`}>{overdue.length ? `Ada ${overdue.length} tugas telat. Beresin dulu.` : 'Aman! Tidak ada tugas telat.'}</p>
      <p className="k">Pengingat</p>
      <p className="remind">⚠️ {lastWeek.length} tugas telat minggu lalu</p>
      <p className="remind">🔔 {upcoming.length} tugas jatuh tempo bulan ini</p>
    </Panel>
  )
}
