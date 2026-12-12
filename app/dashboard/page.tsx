import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { signout } from '@/app/login/actions'
import { createTask } from './actions'
import TaskBoard from './TaskBoard'

async function WorkspaceContent() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*, task_comments(*)')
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
        {/* New Task Form */}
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

        {/* Interactive Search, Filter & Kanban Board */}
        <TaskBoard tasks={tasks || []} />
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