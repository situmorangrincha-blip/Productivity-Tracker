'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [['/tasks', 'Fokus'], ['/gtd', 'GTD'], ['/matrix', 'Eisenhower'], ['/para', 'PARA']]
export default function TaskNav() {
  const p = usePathname()
  return (
    <div className="tabs tasknav">
      {TABS.map(([h, n]) => <Link key={h} href={h} className={p === h ? 'on' : ''}>{n}</Link>)}
    </div>
  )
}
