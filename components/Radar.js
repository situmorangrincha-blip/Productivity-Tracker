'use client'
import { useRef, useState } from 'react'
import { useApp } from '@/lib/store'

const CX = 170, CY = 128, R = 88
const pt = (i, n, v) => { const a = (-90 + (360 / n) * i) * Math.PI / 180; return [CX + Math.cos(a) * R * v, CY + Math.sin(a) * R * v] }

export default function Radar() {
  const { data, update } = useApp()
  const areas = data.areas
  const n = areas.length
  const [local, setLocal] = useState({})
  const timer = useRef({})
  const score = (a) => (a.id in local ? local[a.id] : a.score ?? 0)
  const set = (a, v) => {
    setLocal((l) => ({ ...l, [a.id]: v }))
    clearTimeout(timer.current[a.id])
    timer.current[a.id] = setTimeout(() => update('areas', a.id, { score: v }), 450)
  }
  if (n < 3) return <p className="empty">Tambah minimal 3 life area untuk melihat Wheel of Life.</p>
  const poly = (v) => areas.map((_, i) => pt(i, n, v).join(',')).join(' ')
  const shape = areas.map((a, i) => pt(i, n, score(a) / 10).join(',')).join(' ')
  return (
    <div className="radar">
      <svg viewBox="0 0 340 256" role="img" aria-label="Wheel of Life">
        {[0.2, 0.4, 0.6, 0.8, 1].map((v) => <polygon key={v} points={poly(v)} className="ring" />)}
        {areas.map((_, i) => <line key={i} x1={CX} y1={CY} x2={pt(i, n, 1)[0]} y2={pt(i, n, 1)[1]} className="ring" />)}
        <polygon points={shape} className="shape" />
        {areas.map((a, i) => { const [x, y] = pt(i, n, score(a) / 10); return <circle key={a.id} cx={x} cy={y} r="3.4" className="dot" /> })}
        {areas.map((a, i) => {
          const [x, y] = pt(i, n, 1.2)
          return <text key={a.id} x={x} y={y} textAnchor={x < CX - 8 ? 'end' : x > CX + 8 ? 'start' : 'middle'} dominantBaseline="middle" className="lbl">{a.name.length > 14 ? a.name.slice(0, 13) + '…' : a.name}</text>
        })}
      </svg>
      <details className="sliders">
        <summary>Atur skor (0–10)</summary>
        {areas.map((a) => (
          <label key={a.id}>
            <span>{a.icon} {a.name}</span>
            <input type="range" min="0" max="10" value={score(a)} onChange={(e) => set(a, Number(e.target.value))} style={{ '--c': a.color }} />
            <b>{score(a)}</b>
          </label>
        ))}
      </details>
    </div>
  )
}
