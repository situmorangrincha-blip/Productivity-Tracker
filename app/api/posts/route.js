import { has, isOwner } from '@/lib/auth'
import { db } from '@/lib/db'
import { json, uid } from '@/lib/http'
export const dynamic = 'force-dynamic'
const excerpt = (b) => b.replace(/\s+/g, ' ').trim().slice(0, 150)

export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id')
  const c = await db()
  if (id) {
    if (!has('writing')) return json({ error: 'locked' }, 401)
    const p = (await c.q('select * from posts where id=$1', [id]))[0]
    return p ? json({ post: p }) : json({ error: 'Tidak ketemu.' }, 404)
  }
  const rows = await c.q('select * from posts order by created_at desc')
  return json({ open: has('writing'), owner: isOwner(), posts: rows.map(({ body, ...p }) => ({ ...p, excerpt: excerpt(body), words: body.split(/\s+/).length })) })
}
export async function POST(req) {
  if (!isOwner()) return json({ error: 'Perlu kode.' }, 401)
  const b = await req.json()
  const title = String(b.title || '').trim().slice(0, 140)
  const body = String(b.body || '').trim()
  if (!title || !body) return json({ error: 'Judul dan isi wajib diisi.' }, 400)
  const kind = b.kind === 'fiksi' ? 'fiksi' : 'opini'
  const c = await db()
  if (b.id) await c.q('update posts set title=$2,body=$3,kind=$4 where id=$1', [b.id, title, body, kind])
  else await c.q('insert into posts(id,title,body,kind) values($1,$2,$3,$4)', [uid(), title, body, kind])
  return json({ ok: true })
}
export async function DELETE(req) {
  if (!isOwner()) return json({ error: 'Perlu kode.' }, 401)
  await (await db()).q('delete from posts where id=$1', [new URL(req.url).searchParams.get('id')])
  return json({ ok: true })
}
