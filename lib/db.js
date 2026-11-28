import postgres from 'postgres'
import { SCHEMA } from './schema'

const URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL

async function connect() {
  if (globalThis.__client) return globalThis.__client
  if (URL) {
    const sql = postgres(URL, { ssl: /localhost|127\.0\.0\.1/.test(URL) ? false : 'require', max: 1, prepare: false, idle_timeout: 20, connect_timeout: 15 })
    globalThis.__client = { q: async (t, p = []) => [...(await sql.unsafe(t, p))], exec: (t) => sql.unsafe(t) }
  } else {
    if (process.env.NODE_ENV === 'production') throw new Error('DATABASE_URL belum diisi di Environment Variables.')
    // dev lokal tanpa Postgres: PGlite (Postgres WASM) tersimpan di folder .data
    const { PGlite } = await import(/* webpackIgnore: true */ '@electric-sql/pglite')
    const { mkdirSync } = await import(/* webpackIgnore: true */ 'node:fs')
    mkdirSync('./.data', { recursive: true })
    const pg = new PGlite('./.data/pg')
    await pg.waitReady
    globalThis.__client = { q: async (t, p = []) => (await pg.query(t, p)).rows, exec: (t) => pg.exec(t) }
  }
  return globalThis.__client
}

const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)

const AREAS = [
  ['Personal Life', '🌸', '#E8456B'], ['Self Growth', '🔥', '#FF7A45'], ['Finance', '💰', '#22C3A6'],
  ['Work / Business', '💼', '#4C8DFF'], ['Health & Fitness', '💜', '#9B6BFF'],
]
const NOTEBOOKS = [['Personal Notes', '📒', '#35D6F5'], ['Fleeting Notes', '⚡', '#FF7A45'], ['Learning & Knowledge', '📚', '#9B6BFF']]

async function init(c) {
  for (const s of SCHEMA) await c.exec(s)
  if (!(await c.q('select 1 from areas limit 1')).length)
    for (const [i, a] of AREAS.entries()) await c.q('insert into areas(id,name,icon,color,score,pos) values($1,$2,$3,$4,5,$5)', [uid(), a[0], a[1], a[2], i])
  if (!(await c.q('select 1 from notebooks limit 1')).length)
    for (const n of NOTEBOOKS) await c.q('insert into notebooks(id,title,icon,color) values($1,$2,$3,$4)', [uid(), ...n])
}

export async function db() {
  const c = await connect()
  if (!globalThis.__ready) globalThis.__ready = init(c).catch((e) => { globalThis.__ready = null; throw e })
  await globalThis.__ready
  return c
}

export async function hit(key, ttl) {
  const c = await db()
  const r = await c.q(
    `insert into rate_limits(key,n,reset_at) values($1,1,now()+make_interval(secs=>$2))
     on conflict(key) do update set
       n = case when rate_limits.reset_at < now() then 1 else rate_limits.n+1 end,
       reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end
     returning n`, [key, ttl])
  return Number(r[0].n)
}
