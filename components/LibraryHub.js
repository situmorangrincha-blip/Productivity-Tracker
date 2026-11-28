'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useApp } from '@/lib/store'
import { OwnerOnly, AddBtn, Empty, Tabs } from './ui'
import PixelArt from './PixelArt'

const ST = [['reading', 'Sedang dibaca'], ['to_read', 'Mau dibaca'], ['done', 'Selesai']]
const COLORS = ['#8B6CFF', '#22C3A6', '#FF7A45', '#4C8DFF', '#E8456B']

function Body({ tab }) {
  const { data, openForm } = useApp()
  const [st, setSt] = useState('reading')
  const [pick, setPick] = useState('')
  const books = data.books.filter((b) => b.status === st)
  const hl = data.highlights.filter((h) => !pick || h.book_id === pick)
  const bookName = (id) => data.books.find((b) => b.id === id)?.title || '—'
  return (
    <section className="page">
      <div className="page-head">
        <h1>Library Vault</h1>
        {tab === 'books' ? <AddBtn onClick={() => openForm('book')}>Buku</AddBtn> : <AddBtn onClick={() => openForm('highlight', pick ? { book_id: pick } : {})}>Highlight</AddBtn>}
      </div>
      <div className="tabs tasknav">
        <Link href="/library" className={tab === 'books' ? 'on' : ''}>Buku</Link>
        <Link href="/highlights" className={tab === 'highlights' ? 'on' : ''}>Highlights</Link>
      </div>
      {tab === 'books' ? (
        <>
          <Tabs tabs={ST} value={st} onChange={setSt} />
          {books.length ? (
            <div className="grid g5">
              {books.map((b, i) => (
                <button key={b.id} className="card book" onClick={() => openForm('book', b)}>
                  <div className="cover"><PixelArt seed={b.id} color={COLORS[i % 5]} w={48} h={32} /></div>
                  <div className="cbody"><h3>{b.title}</h3><p className="muted sm">{b.author}</p><p className="stars">{'★'.repeat(b.rating || 0)}{'☆'.repeat(5 - (b.rating || 0))}</p>
                    <span className="muted sm">{data.highlights.filter((h) => h.book_id === b.id).length} highlight</span></div>
                </button>
              ))}
            </div>
          ) : <Empty>Belum ada buku di rak ini.</Empty>}
        </>
      ) : (
        <>
          <select className="field search" value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Filter buku">
            <option value="">Semua buku</option>
            {data.books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
          </select>
          {hl.length ? (
            <ul className="plain">
              {hl.map((h) => (
                <li key={h.id} className="hl">
                  <blockquote>{h.text}</blockquote>
                  <span className="muted sm">{bookName(h.book_id)}{h.page && ` · hal. ${h.page}`}</span>
                  <button className="icon-btn sm" onClick={() => openForm('highlight', h)} aria-label="Ubah">✎</button>
                </li>
              ))}
            </ul>
          ) : <Empty>{data.books.length ? 'Belum ada highlight.' : 'Tambah buku dulu, lalu simpan highlight-nya.'}</Empty>}
        </>
      )}
    </section>
  )
}
export default function LibraryHub({ tab }) { return <OwnerOnly><Body tab={tab} /></OwnerOnly> }
