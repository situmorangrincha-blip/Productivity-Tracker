// Skema database dari nol (Postgres). Dijalankan otomatis & idempotent saat request pertama.
export const SCHEMA = [
`create table if not exists areas(
  id text primary key, name text not null, icon text default '🌟', color text default '#F0476E',
  score int default 5, pos int default 0, created_at timestamptz default now())`,
`create table if not exists goals(
  id text primary key, area_id text references areas(id) on delete set null, title text not null,
  status text default 'not_started', due text, note text default '', created_at timestamptz default now())`,
`create table if not exists projects(
  id text primary key, area_id text references areas(id) on delete set null,
  goal_id text references goals(id) on delete set null, title text not null,
  status text default 'ongoing', due text, note text default '', created_at timestamptz default now())`,
`create table if not exists tasks(
  id text primary key, title text not null,
  project_id text references projects(id) on delete set null,
  goal_id text references goals(id) on delete set null,
  area_id text references areas(id) on delete set null,
  priority int default 2, due text, done boolean default false, done_at timestamptz,
  frog boolean default false, was_frog boolean default false,
  important boolean default false, urgent boolean default false,
  gtd text default 'next', note text default '', created_at timestamptz default now())`,
`create table if not exists notebooks(
  id text primary key, title text not null, icon text default '📓', color text default '#7C5CFF',
  created_at timestamptz default now())`,
`create table if not exists topics(
  id text primary key, title text not null, note text default '', created_at timestamptz default now())`,
`create table if not exists notes(
  id text primary key, notebook_id text references notebooks(id) on delete set null,
  topic_id text references topics(id) on delete set null, title text not null, body text default '',
  pinned boolean default false, created_at timestamptz default now(), updated_at timestamptz default now())`,
`create table if not exists resources(
  id text primary key, title text not null, url text default '', kind text default 'link',
  topic_id text references topics(id) on delete set null, note text default '', created_at timestamptz default now())`,
`create table if not exists books(
  id text primary key, title text not null, author text default '', status text default 'to_read',
  rating int default 0, created_at timestamptz default now())`,
`create table if not exists highlights(
  id text primary key, book_id text references books(id) on delete cascade, text text not null,
  page text default '', created_at timestamptz default now())`,
`create table if not exists daily(
  id text primary key, mood text default '', note text default '', top3 jsonb default '[]'::jsonb,
  created_at timestamptz default now())`,
`create table if not exists works(
  id text primary key, url text not null, title text not null, descr text default '',
  kind text default 'Web', created_at timestamptz default now())`,
`create table if not exists posts(
  id text primary key, title text not null, body text not null, kind text default 'opini',
  created_at timestamptz default now())`,
`create table if not exists access_requests(
  id text primary key, scope text not null, name text not null, email text not null, note text default '',
  status text default 'pending', created_at timestamptz default now())`,
`create table if not exists rate_limits(key text primary key, n int not null, reset_at timestamptz not null)`,
`create table if not exists settings(key text primary key, value jsonb not null)`,
]

// kolom yang boleh ditulis lewat API generik (owner only)
export const COLS = {
  areas: ['name', 'icon', 'color', 'score', 'pos'],
  goals: ['area_id', 'title', 'status', 'due', 'note'],
  projects: ['area_id', 'goal_id', 'title', 'status', 'due', 'note'],
  tasks: ['title', 'project_id', 'goal_id', 'area_id', 'priority', 'due', 'frog', 'important', 'urgent', 'gtd', 'note', 'done'],
  notebooks: ['title', 'icon', 'color'],
  topics: ['title', 'note'],
  notes: ['notebook_id', 'topic_id', 'title', 'body', 'pinned'],
  resources: ['title', 'url', 'kind', 'topic_id', 'note'],
  books: ['title', 'author', 'status', 'rating'],
  highlights: ['book_id', 'text', 'page'],
  daily: ['mood', 'note', 'top3'],
}
export const INT = new Set(['score', 'pos', 'priority', 'rating'])
export const BOOL = new Set(['frog', 'important', 'urgent', 'pinned', 'done'])
export const JSONB = new Set(['top3'])
