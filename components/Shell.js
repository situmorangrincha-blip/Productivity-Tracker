'use client'
import { useCallback, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AppProvider, useApp } from '@/lib/store'
import { TransitionProvider, TLink } from './Transition'
import Background from './Background'
import Banner from './Banner'
import Settings from './Settings'
import EntityForm from './EntityForm'
import DailyReport from './DailyReport'
import Gate from './Gate'
import { Panel } from './ui'
import { SITE_TITLE, TAGLINE, QUOTE, OWNER_NAME } from '@/lib/config'
import { DEFAULTS, applyTheme, readTheme, saveTheme } from '@/lib/theme'

const NAV = [
  ['➕', 'Quick-Add', [['Add Life Area', 'area'], ['Add Goal', 'goal'], ['Add Project', 'project'], ['Add New Task', 'task']], 'form'],
  ['📥', 'Capture', [['New Notebook', 'notebook'], ['New Note', 'note'], ['New Topic', 'topic'], ['New Resource', 'resource']], 'form'],
  ['🗂️', 'Organize', [['Areas', '/areas'], ['Goals', '/goals'], ['Projects', '/projects'], ['Tasks', '/tasks']], 'link'],
  ['💡', 'Knowledge', [['Notebook', '/notes'], ['Notes', '/notes'], ['Topics', '/topics'], ['Resources', '/resources']], 'link'],
  ['🏛️', 'Library-Vault', [['Book Library', '/library'], ['Highlights', '/highlights']], 'link'],
]
const SHOW = [['Karya', '/works'], ['Tulisan', '/writing']]

function Logo() {
  return (
    <svg viewBox="0 0 48 48" className="logo" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 10v28M14 17c0 4 4 4 4 8s-4 4-4 8M34 17c0 4-4 4-4 8s4 4 4 8M18 15h12M18 33h12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="24" r="3" fill="var(--accent)" />
    </svg>
  )
}

function Frame({ children }) {
  const { auth, data, refreshAuth, openForm, form, toast } = useApp()
  const pathname = usePathname()
  const [theme, setTheme] = useState(DEFAULTS)
  const [showSet, setShowSet] = useState(false)
  const [nav, setNav] = useState(false)
  const [login, setLogin] = useState(false)

  useEffect(() => { const t = readTheme(); setTheme(t); applyTheme(t) }, [])
  useEffect(() => { setNav(false) }, [pathname])
  useEffect(() => { // pemilik: tarik pengaturan dari database (sinkron antar perangkat)
    if (!auth?.owner) return
    fetch('/api/settings').then((r) => r.json()).then(({ settings }) => { if (settings) { setTheme(settings); applyTheme(settings); saveTheme(settings) } }).catch(() => {})
  }, [auth?.owner])

  const changeTheme = useCallback((t) => {
    setTheme(t); applyTheme(t); saveTheme(t)
    if (auth?.owner) fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(t) }).catch(() => {})
  }, [auth])
  const logout = async () => { await fetch('/api/auth', { method: 'DELETE' }); setShowSet(false); await refreshAuth(); location.href = '/' }

  const owner = !!auth?.owner
  const link = (name, href) => (
    <TLink key={name + href} href={href} color="var(--accent)" label={name.replace(/^Add |^New /, '')} className={`nav-a ${pathname === href ? 'on' : ''}`}>{name}</TLink>
  )

  return (
    <>
      <Background />
      <header className="hero"><Banner /></header>
      <div className="wrap">
        <div className="titlebar">
          <TLink href="/" color="var(--accent)" label={SITE_TITLE} className="brand"><Logo /></TLink>
          <div className="tt">
            <h1>{SITE_TITLE} <small>({OWNER_NAME})</small></h1>
            <p className="tag">{TAGLINE}</p>
          </div>
          <blockquote className="quote">“{QUOTE}”</blockquote>
          <div className="tb-act">
            <button className="icon-btn menu-btn" onClick={() => setNav(!nav)} aria-label="Menu" aria-expanded={nav}>☰</button>
            <button className="icon-btn" onClick={() => setShowSet(true)} aria-label="Pengaturan tampilan">⚙</button>
          </div>
        </div>

        <div className="layout">
          <aside className={`side ${nav ? 'open' : ''}`}>
            {owner && data && <DailyReport />}
            {owner && NAV.map(([ic, title, items, kind]) => (
              <Panel key={title} icon={ic} title={title} collapsible={false} className="navp">
                <nav>
                  {items.map(([name, to]) => kind === 'form'
                    ? <button key={name} className="nav-a" onClick={() => { setNav(false); openForm(to) }}>{name}</button>
                    : link(name, to))}
                </nav>
              </Panel>
            ))}
            <Panel icon="🖼️" title="Showcase" collapsible={false} className="navp">
              <nav>{SHOW.map(([n, h]) => link(n, h))}</nav>
              {!owner && <button className="btn solid sm block" onClick={() => setLogin(true)}>Masuk pemilik</button>}
            </Panel>
          </aside>
          <main>{children}</main>
        </div>
        <footer className="foot">{SITE_TITLE} · {OWNER_NAME}</footer>
      </div>

      {showSet && <Settings theme={theme} onChange={changeTheme} onClose={() => setShowSet(false)} owner={owner} onLogout={logout} />}
      {form && <EntityForm key={form.kind + (form.initial.id || 'new')} />}
      {login && <Gate scope="owner" title="Masuk pemilik" sub="Kode pribadi untuk membuka Second Brain." onClose={() => setLogin(false)} onGranted={async () => { setLogin(false); await refreshAuth() }} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  )
}

export default function Shell({ children }) {
  return (
    <AppProvider>
      <TransitionProvider>
        <Frame>{children}</Frame>
      </TransitionProvider>
    </AppProvider>
  )
}
