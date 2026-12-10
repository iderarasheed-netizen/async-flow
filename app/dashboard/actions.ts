'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

export async function createTask(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const priority = formData.get('priority') as string
  const due_date = formData.get('due_date') as string

  const { error } = await supabase.from('tasks').insert({
    user_id: user.id,
    title,
    description: description || null,
    priority: priority || 'medium',
    due_date: due_date ? new Date(due_date).toISOString() : null,
    status: 'todo',
  })

  if (error) console.error('Supabase insert error:', error.message)
  revalidatePath('/dashboard')
}

export async function updateTask(taskId: string, formData: FormData) {
  const supabase = await createClient()
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const priority = formData.get('priority') as string
  const due_date = formData.get('due_date') as string

  const { error } = await supabase
    .from('tasks')
    .update({
      title,
      description: description || null,
      priority: priority || 'medium',
      due_date: due_date ? new Date(due_date).toISOString() : null,
    })
    .eq('id', taskId)

  if (error) console.error('Supabase edit error:', error.message)
  revalidatePath('/dashboard')
}

export async function updateTaskStatus(taskId: string, newStatus: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('tasks')
    .update({ status: newStatus })
    .eq('id', taskId)

  if (error) console.error('Supabase update error:', error.message)
  revalidatePath('/dashboard')
}

export async function deleteTask(taskId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('tasks').delete().eq('id', taskId)

  if (error) console.error('Supabase delete error:', error.message)
  revalidatePath('/dashboard')
}

export async function addComment(taskId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !user.email) return

  const body = (formData.get('body') as string)?.trim()
  if (!body) return

  const { error } = await supabase.from('task_comments').insert({
    task_id: taskId,
    user_id: user.id,
    author_email: user.email,
    body,
  })

  if (error) console.error('Supabase comment insert error:', error.message)
  revalidatePath('/dashboard')
}

export async function deleteComment(commentId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('task_comments')
    .delete()
    .eq('id', commentId)

  if (error) console.error('Supabase comment delete error:', error.message)
  revalidatePath('/dashboard')
}
