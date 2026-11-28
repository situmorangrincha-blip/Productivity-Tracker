# Second Brain — Rincha

Next.js + Postgres. Dashboard pribadi (Areas, Goals, Projects, Tasks/eat-that-frog, GTD, Eisenhower, PARA,
Notes, Library, Wheel of Life, Weekly overview) + Karya & Tulisan (publik, gated).

## Deploy
1. Push folder ini ke GitHub, import ke Vercel.
2. Vercel > Storage / Marketplace > tambah **Neon** (atau Supabase) Postgres, connect ke project.
   `DATABASE_URL` / `POSTGRES_URL` terisi otomatis. Tabel dibuat sendiri saat request pertama (tidak perlu SQL manual).
3. Settings > Environment Variables: `OWNER_CODE`, `GUEST_CODE_WORKS`, `GUEST_CODE_WRITING`, `SESSION_SECRET`,
   `OWNER_EMAIL`, `RESEND_API_KEY` (lihat `.env.example`).
4. Redeploy.

## Dev lokal
`npm i && npm run dev` — tanpa DATABASE_URL otomatis pakai PGlite (Postgres lokal di folder .data).

Nama, tagline, kutipan: `lib/config.js`. Skema database: `lib/schema.js`.
