import { has, isOwner } from '@/lib/auth'
import { db } from '@/lib/db'
import { json, uid } from '@/lib/http'
export const dynamic = 'force-dynamic'

export async function GET() {
  const open = has('works')
  const rows = await (await db()).q('select id,url,title,descr as "desc",kind,created_at from works order by created_at desc')
  // url hanya dikirim kalau punya akses; gambar lewat /api/preview/[id]
  return json({ open, owner: isOwner(), works: rows.map(({ url, ...w }) => (open ? { ...w, url } : w)) })
}
export async function POST(req) {
  if (!isOwner()) return json({ error: 'Perlu kode.' }, 401)
  const b = await req.json()
  let url = String(b.url || '').trim()
  if (!/^https?:\/\//.test(url)) url = 'https://' + url
  let host
  try { host = new URL(url).hostname } catch { return json({ error: 'Link tidak valid.' }, 400) }
  const kind = host.includes('github') ? 'GitHub' : host.includes('vercel') ? 'Vercel' : 'Web'
  await (await db()).q('insert into works(id,url,title,descr,kind) values($1,$2,$3,$4,$5)', [uid(), url, String(b.title || host).slice(0, 80), String(b.desc || '').slice(0, 220), kind])
  return json({ ok: true })
}
export async function DELETE(req) {
  if (!isOwner()) return json({ error: 'Perlu kode.' }, 401)
  await (await db()).q('delete from works where id=$1', [new URL(req.url).searchParams.get('id')])
  return json({ ok: true })
}
