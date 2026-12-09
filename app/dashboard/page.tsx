import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { signout } from '@/app/login/actions'
import { createTask, updateTaskStatus, deleteTask } from './actions'

const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
]

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  medium: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  high: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
}

async function WorkspaceContent() {
    await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <>
      <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AsyncFlow Workspace</h1>
          <p className="text-sm text-slate-400">Signed in as {user.email}</p>
        </div>
        <form action={signout}>
          <button className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer">
            Sign out
          </button>
        </form>
      </header>

      <main className="max-w-7xl mx-auto mt-8 space-y-8">
        <form
          action={createTask}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1">Task Title *</label>
            <input
              name="title"
              required
              placeholder="e.g., Ship API rate limiter"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Priority</label>
            <select
              name="priority"
              defaultValue="medium"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Due Date (Local)</label>
            <input
              name="due_date"
              type="datetime-local"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition cursor-pointer"
          >
            + Add Task
          </button>

          <div className="md:col-span-5">
            <input
              name="description"
              placeholder="Optional async notes or context for teammates..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map((col) => {
            const colTasks = (tasks || []).filter((t) => t.status === col.id)
            return (
              <section
                key={col.id}
                className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-slate-200">{col.label}</h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-6 border border-dashed border-slate-800 rounded-lg">
                      No tasks in {col.label}
                    </p>
                  )}

                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium text-sm text-slate-100">{task.title}</h3>
                        <span
                          className={`text-[11px] uppercase px-2 py-0.5 rounded border ${
                            PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      {task.description && (
                        <p className="text-xs text-slate-400">{task.description}</p>
                      )}

                      {task.due_date && (
                        <p className="text-[11px] text-slate-500">
                          UTC: {new Date(task.due_date).toUTCString().slice(0, 22)}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-xs">
                        <div className="flex gap-2">
                          {COLUMNS.filter((c) => c.id !== task.status).map((target) => (
                            <form
                              key={target.id}
                              action={updateTaskStatus.bind(null, task.id, target.id)}
                            >
                              <button className="text-indigo-400 hover:underline cursor-pointer">
                                → {target.label}
                              </button>
                            </form>
                          ))}
                        </div>

                        <form action={deleteTask.bind(null, task.id)}>
                          <button className="text-rose-400 hover:underline cursor-pointer">
                            Delete
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </main>
    </>
  )
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8">
      <Suspense fallback={<div className="max-w-7xl mx-auto text-slate-400">Loading workspace...</div>}>
        <WorkspaceContent />
      </Suspense>
    </div>
  )
}
