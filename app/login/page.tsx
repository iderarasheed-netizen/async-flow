'use client'

import { Suspense, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { login, signup, demoLogin } from './actions'

function LoginFormContent() {
  const searchParams = useSearchParams()
  const isDemo = searchParams.get('demo') === 'true'
  const errorMsg = searchParams.get('error')
  const demoTriggered = useRef(false)

  useEffect(() => {
    if (isDemo && !demoTriggered.current) {
      demoTriggered.current = true
      demoLogin()
    }
  }, [isDemo])

  if (isDemo && !errorMsg) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-md text-center space-y-4">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <h1 className="text-xl font-bold text-slate-100">Launching Recruiter Demo...</h1>
        <p className="text-xs text-slate-400">
          Signing into pre-populated AsyncFlow Kanban workspace
        </p>
      </div>
    )
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">AsyncFlow</h1>
        <p className="text-xs text-slate-400 mt-1">
          Sign in or create an account to manage your remote team tasks.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {errorMsg}
        </div>
      )}

      <form action={demoLogin}>
        <button
          type="submit"
          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
        >
          ⚡ Instant 1-Click Recruiter Demo
        </button>
      </form>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-slate-800 w-full" />
        <span className="bg-slate-900 px-3 text-[11px] text-slate-500 uppercase">or</span>
        <div className="border-t border-slate-800 w-full" />
      </div>

      <form className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
          <input
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
          <input
            name="password"
            type="password"
            required
            placeholder="••••••••"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            formAction={login}
            className="py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
          >
            Log in
          </button>
          <button
            formAction={signup}
            className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition cursor-pointer"
          >
            Sign up
          </button>
        </div>
      </form>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <Suspense fallback={<div className="text-xs text-slate-400">Loading...</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  )
}
