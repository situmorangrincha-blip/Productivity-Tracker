import { isOwner } from '@/lib/auth'
import { loadAll, insertRow, updateRow, deleteRow } from '@/lib/crud'
import { json } from '@/lib/http'
export const dynamic = 'force-dynamic'

const guard = () => (isOwner() ? null : json({ error: 'Perlu kode.' }, 401))
const fail = (e) => json({ error: e.message || 'Gagal.' }, 500)

export async function GET() {
  const g = guard(); if (g) return g
  try { return json(await loadAll()) } catch (e) { return fail(e) }
}
export async function POST(req) {
  const g = guard(); if (g) return g
  try { const { table, row } = await req.json(); return json({ row: await insertRow(table, row || {}) }) } catch (e) { return fail(e) }
}
export async function PATCH(req) {
  const g = guard(); if (g) return g
  try { const { table, id, patch } = await req.json(); return json({ row: await updateRow(table, id, patch || {}) }) } catch (e) { return fail(e) }
}
export async function DELETE(req) {
  const g = guard(); if (g) return g
  try { const u = new URL(req.url); await deleteRow(u.searchParams.get('table'), u.searchParams.get('id')); return json({ ok: true }) } catch (e) { return fail(e) }
}
