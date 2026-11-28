import { isOwner } from '@/lib/auth'
import { db } from '@/lib/db'
import { json } from '@/lib/http'
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!isOwner()) return json({ settings: null })
  const r = await (await db()).q("select value from settings where key='theme'")
  return json({ settings: r[0]?.value || null })
}
export async function POST(req) {
  if (!isOwner()) return json({ error: 'Perlu kode.' }, 401)
  const b = await req.json()
  const s = { mode: ['dark', 'light', 'auto'].includes(b.mode) ? b.mode : 'dark', accent: /^#[0-9a-fA-F]{6}$/.test(b.accent) ? b.accent : '#F0476E', font: String(b.font || 'space').slice(0, 20), size: Math.min(3, Math.max(0, Number(b.size) || 1)) }
  await (await db()).q("insert into settings(key,value) values('theme',$1::jsonb) on conflict(key) do update set value=excluded.value", [JSON.stringify(s)])
  return json({ ok: true })
}
