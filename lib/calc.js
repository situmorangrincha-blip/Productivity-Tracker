import { daysTo } from './dates'

export const tasksOfProject = (d, p) => d.tasks.filter((t) => t.project_id === p.id)
export const tasksOfGoal = (d, g) => {
  const pids = new Set(d.projects.filter((p) => p.goal_id === g.id).map((p) => p.id))
  return d.tasks.filter((t) => t.goal_id === g.id || pids.has(t.project_id))
}
const pct = (ts) => (ts.length ? Math.round((100 * ts.filter((t) => t.done).length) / ts.length) : 0)

export const projectStats = (d, p) => {
  const ts = tasksOfProject(d, p)
  const done = ts.filter((t) => t.done).length
  return { total: ts.length, done, left: ts.length - done, pct: pct(ts), days: daysTo(p.due) }
}
export const goalProgress = (d, g) => (g.status === 'achieved' ? 100 : pct(tasksOfGoal(d, g)))
export const areaStats = (d, a) => {
  const goals = d.goals.filter((g) => g.area_id === a.id)
  const active = goals.filter((g) => g.status !== 'achieved')
  const progress = goals.length ? Math.round(goals.reduce((s, g) => s + goalProgress(d, g), 0) / goals.length) : 0
  return { progress, goals: active.length, projects: d.projects.filter((p) => p.area_id === a.id && p.status !== 'completed').length }
}
export const dueText = (days) => (days == null ? null : days < 0 ? `Telat ${-days} hari` : days === 0 ? 'Hari ini' : `${days} hari lagi`)
export const quadrant = (t) => (t.important && t.urgent ? 1 : t.important ? 2 : t.urgent ? 3 : 4)
