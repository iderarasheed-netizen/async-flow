import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      <header className="max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-900">
        <span className="text-xl font-bold tracking-tight">
          Async<span className="text-indigo-500">Flow</span>
        </span>
        <div className="flex items-center gap-4 text-xs">
          <Link href="/login" className="text-slate-300 hover:text-white transition">
            Sign In
          </Link>
          <Link
            href="/login?demo=true"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition"
          >
            Launch Workspace
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-20 text-center space-y-6">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
          Distributed Team Task &amp; Timezone Tracker
        </span>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          Ship across time zones without losing context.
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
          AsyncFlow pairs Kanban task workflows with dual Local + UTC deadlines, threaded async
          updates, and PostgreSQL Row Level Security for remote engineering teams.
        </p>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/login?demo=true"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/20 transition"
          >
            ⚡ Try 1-Click Recruiter Demo
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-semibold rounded-xl transition"
          >
            Create Account
          </Link>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto px-6 py-6 border-t border-slate-900 text-center text-xs text-slate-500">
        Built with Next.js App Router, TypeScript, Tailwind CSS &amp; Supabase PostgreSQL
      </footer>
    </div>
  )
}
