const STATUS_GOAL = [['not_started', 'Belum mulai'], ['in_progress', 'Berjalan'], ['achieved', 'Tercapai']]
const STATUS_PROJ = [['ongoing', 'Berjalan'], ['completed', 'Selesai']]
const PRIO = [[1, 'P1 · Tinggi'], [2, 'P2 · Sedang'], [3, 'P3 · Rendah']]
const GTD = [['inbox', 'Inbox'], ['next', 'Next action'], ['waiting', 'Waiting for'], ['someday', 'Someday']]

// opts: array statis, atau { from: 'tabel', label: 'kolom', icon?: 'kolom' }
export const FORMS = {
  area: { table: 'areas', title: 'Life area', fields: [
    { k: 'name', l: 'Nama', req: 1 }, { k: 'icon', l: 'Ikon (emoji)', def: '🌟' }, { k: 'color', l: 'Warna', t: 'color', def: '#F0476E' }] },
  goal: { table: 'goals', title: 'Goal', fields: [
    { k: 'title', l: 'Goal', req: 1 }, { k: 'area_id', l: 'Life area', opts: { from: 'areas', label: 'name', icon: 'icon' } },
    { k: 'status', l: 'Status', opts: STATUS_GOAL, def: 'not_started' }, { k: 'due', l: 'Target tanggal', t: 'date' }, { k: 'note', l: 'Catatan', t: 'area' }] },
  project: { table: 'projects', title: 'Project', fields: [
    { k: 'title', l: 'Project', req: 1 }, { k: 'area_id', l: 'Life area', opts: { from: 'areas', label: 'name', icon: 'icon' } },
    { k: 'goal_id', l: 'Goal terkait', opts: { from: 'goals', label: 'title' } }, { k: 'status', l: 'Status', opts: STATUS_PROJ, def: 'ongoing' },
    { k: 'due', l: 'Tenggat', t: 'date' }, { k: 'note', l: 'Catatan', t: 'area' }] },
  task: { table: 'tasks', title: 'Task', fields: [
    { k: 'title', l: 'Task', req: 1 }, { k: 'priority', l: 'Prioritas', opts: PRIO, def: 2, num: 1 }, { k: 'due', l: 'Tenggat (kosong = fleksibel)', t: 'date' },
    { k: 'project_id', l: 'Project', opts: { from: 'projects', label: 'title' } }, { k: 'goal_id', l: 'Goal', opts: { from: 'goals', label: 'title' } },
    { k: 'area_id', l: 'Life area', opts: { from: 'areas', label: 'name', icon: 'icon' } }, { k: 'gtd', l: 'Daftar GTD', opts: GTD, def: 'next' },
    { k: 'important', l: 'Penting', t: 'bool' }, { k: 'urgent', l: 'Mendesak', t: 'bool' }, { k: 'note', l: 'Catatan', t: 'area' }] },
  notebook: { table: 'notebooks', title: 'Notebook', fields: [
    { k: 'title', l: 'Nama', req: 1 }, { k: 'icon', l: 'Ikon (emoji)', def: '📓' }, { k: 'color', l: 'Warna', t: 'color', def: '#7C5CFF' }] },
  note: { table: 'notes', title: 'Catatan', fields: [
    { k: 'title', l: 'Judul', req: 1 }, { k: 'notebook_id', l: 'Notebook', opts: { from: 'notebooks', label: 'title', icon: 'icon' } },
    { k: 'topic_id', l: 'Topik', opts: { from: 'topics', label: 'title' } }, { k: 'body', l: 'Isi', t: 'area', tall: 1 }, { k: 'pinned', l: 'Sematkan', t: 'bool' }] },
  topic: { table: 'topics', title: 'Topik', fields: [{ k: 'title', l: 'Topik', req: 1 }, { k: 'note', l: 'Deskripsi', t: 'area' }] },
  resource: { table: 'resources', title: 'Sumber', fields: [
    { k: 'title', l: 'Judul', req: 1 }, { k: 'url', l: 'Link' },
    { k: 'kind', l: 'Jenis', opts: [['link', 'Link'], ['artikel', 'Artikel'], ['video', 'Video'], ['alat', 'Alat'], ['lainnya', 'Lainnya']], def: 'link' },
    { k: 'topic_id', l: 'Topik', opts: { from: 'topics', label: 'title' } }, { k: 'note', l: 'Catatan', t: 'area' }] },
  book: { table: 'books', title: 'Buku', fields: [
    { k: 'title', l: 'Judul', req: 1 }, { k: 'author', l: 'Penulis' },
    { k: 'status', l: 'Status', opts: [['to_read', 'Mau dibaca'], ['reading', 'Sedang dibaca'], ['done', 'Selesai']], def: 'to_read' },
    { k: 'rating', l: 'Rating', opts: [[0, 'Belum'], [1, '★'], [2, '★★'], [3, '★★★'], [4, '★★★★'], [5, '★★★★★']], def: 0, num: 1 }] },
  highlight: { table: 'highlights', title: 'Highlight', fields: [
    { k: 'book_id', l: 'Buku', opts: { from: 'books', label: 'title' }, req: 1 }, { k: 'text', l: 'Kutipan / highlight', t: 'area', tall: 1, req: 1 }, { k: 'page', l: 'Halaman' }] },
}
