-- ==========================================
-- AsyncFlow Database Schema & RLS Policies
-- ==========================================

-- 1. Tasks Table
create table if not exists public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  status text default 'todo' check (status in ('todo', 'in_progress', 'done')),
  priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date timestamptz,
  created_at timestamptz default now()
);

alter table public.tasks enable row level security;

drop policy if exists "Users can manage their own tasks" on public.tasks;
create policy "Users can manage their own tasks"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Task Comments Table (Async Updates)
create table if not exists public.task_comments (
  id uuid default gen_random_uuid() primary key,
  task_id uuid references public.tasks(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  author_email text not null,
  body text not null,
  created_at timestamptz default now()
);

alter table public.task_comments enable row level security;

drop policy if exists "Users can manage comments on their tasks" on public.task_comments;
create policy "Users can manage comments on their tasks"
  on public.task_comments for all
  using (
    exists (
      select 1 from public.tasks
      where tasks.id = task_comments.task_id
      and tasks.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.tasks
      where tasks.id = task_comments.task_id
      and tasks.user_id = auth.uid()
    )
  );

-- 3. Role Grants
grant usage on schema public to authenticated, anon;
grant all on table public.tasks to authenticated;
grant all on table public.task_comments to authenticated;
