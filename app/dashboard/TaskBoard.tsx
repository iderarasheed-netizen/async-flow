'use client'

import { useState } from 'react'
import {
  updateTask,
  updateTaskStatus,
  deleteTask,
  addComment,
  deleteComment,
} from './actions'

export type TaskComment = {
  id: string
  task_id: string
  author_email: string
  body: string
  created_at: string
}

export type Task = {
  id: string
  title: string
  description: string | null
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  due_date: string | null
  created_at: string
  task_comments?: TaskComment[]
}

const COLUMNS = [
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
] as const

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  medium: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  high: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
}

function toLocalDatetimeInput(isoString: string | null) {
  if (!isoString) return ''
  const date = new Date(isoString)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function formatTimezoneDueDate(isoString: string) {
  const date = new Date(isoString)
  const isOverdue = date.getTime() < Date.now()
  const localStr = date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  })
  const utcStr = date.toLocaleString('en-GB', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  })

  return { localStr, utcStr, isOverdue }
}
export default function TaskBoard({ tasks }: { tasks: Task[] }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)

    const matchesPriority =
      priorityFilter === 'all' || task.priority === priorityFilter

    return matchesSearch && matchesPriority
  })

  return (
    <div className="space-y-6">
      {/* Search & Priority Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-4 rounded-xl">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title or notes..."
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 mr-1">Priority:</span>
          {(['all', 'high', 'medium', 'low'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setPriorityFilter(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                priorityFilter === level
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id)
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
                    {searchQuery || priorityFilter !== 'all'
                      ? 'No matching tasks'
                      : `No tasks in ${col.label}`}
                  </p>
                )}

                {colTasks.map((task) => {
                  const isEditing = editingTaskId === task.id
                  const isCommentsOpen = openCommentsId === task.id
                  const comments = [...(task.task_comments || [])].sort(
                    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                  )

                  if (isEditing) {
                    return (
                      <form
                        key={task.id}
                        action={async (formData) => {
                          await updateTask(task.id, formData)
                          setEditingTaskId(null)
                        }}
                        className="bg-slate-950 border border-indigo-500/50 rounded-lg p-4 space-y-3"
                      >
                        <input
                          name="title"
                          defaultValue={task.title}
                          required
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded text-sm focus:outline-none focus:border-indigo-500"
                        />
                        <textarea
                          name="description"
                          defaultValue={task.description || ''}
                          rows={2}
                          placeholder="Async notes..."
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs focus:outline-none focus:border-indigo-500"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            name="priority"
                            defaultValue={task.priority}
                            className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <input
                            name="due_date"
                            type="datetime-local"
                            defaultValue={toLocalDatetimeInput(task.due_date)}
                            className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingTaskId(null)}
                            className="px-2.5 py-1 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    )
                  }
                  const dueInfo = task.due_date ? formatTimezoneDueDate(task.due_date) : null

                  return (
                    <div
                      key={task.id}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium text-sm text-slate-100">{task.title}</h3>
                        <span
                          className={`text-[11px] uppercase px-2 py-0.5 rounded border shrink-0 ${
                            PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      {task.description && (
                        <p className="text-xs text-slate-400">{task.description}</p>
                      )}

                      {dueInfo && (
                        <div
                          className={`text-[11px] px-2.5 py-1.5 rounded border flex flex-wrap items-center justify-between gap-1 ${
                            dueInfo.isOverdue && task.status !== 'done'
                              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                              : 'bg-slate-900/80 border-slate-800 text-slate-400'
                          }`}
                        >
                          <span>Local: {dueInfo.localStr}</span>
                          <span>({dueInfo.utcStr} UTC)</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900 text-xs">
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

                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              setOpenCommentsId(isCommentsOpen ? null : task.id)
                            }
                            className="text-slate-300 hover:text-indigo-400 cursor-pointer"
                          >
                            Updates ({comments.length})
                          </button>
                          <button
                            onClick={() => setEditingTaskId(task.id)}
                            className="text-slate-400 hover:text-slate-200 cursor-pointer"
                          >
                            Edit
                          </button>
                          <form action={deleteTask.bind(null, task.id)}>
                            <button className="text-rose-400 hover:underline cursor-pointer">
                              Delete
                            </button>
                          </form>
                        </div>
                      </div>

                      {isCommentsOpen && (
                        <div className="pt-3 border-t border-slate-900 space-y-3">
                          {comments.length === 0 ? (
                            <p className="text-[11px] text-slate-500">
                              No async updates yet. Leave a status note below.
                            </p>
                          ) : (
                            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                              {comments.map((comment) => (
                                <div
                                  key={comment.id}
                                  className="bg-slate-900/80 border border-slate-800 rounded p-2 text-xs space-y-1"
                                >
                                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                                    <span>{comment.author_email.split('@')[0]}</span>
                                    <div className="flex items-center gap-2">
                                      <span>
                                        {new Date(comment.created_at).toLocaleTimeString([], {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })}
                                      </span>
                                      <form action={deleteComment.bind(null, comment.id)}>
                                        <button className="text-rose-400 hover:underline cursor-pointer">
                                          ×
                                        </button>
                                      </form>
                                    </div>
                                  </div>
                                  <p className="text-slate-200">{comment.body}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <form
                            action={async (formData) => {
                              await addComment(task.id, formData)
                            }}
                            className="flex gap-2"
                          >
                            <input
                              name="body"
                              required
                              placeholder="Post an async update..."
                              className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-medium cursor-pointer"
                            >
                              Post
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
