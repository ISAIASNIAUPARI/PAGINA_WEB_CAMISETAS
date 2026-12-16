'use client'

import { useState } from 'react'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    const json = await res.json().catch(() => ({}))
    if (res.ok && json.ok) {
      window.location.href = '/admin'
      return
    }
    setError(json.error || 'No se pudo entrar.')
    setBusy(false)
  }

  return (
    <main className="grid min-h-screen place-items-center bg-admin-bg px-5 [background-image:radial-gradient(700px_420px_at_50%_-10%,rgba(11,98,196,.18),transparent_70%)]">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-admin-line bg-white p-8 shadow-[0_24px_60px_-28px_rgba(6,42,82,.45)]"
      >
        <div className="mb-7 flex items-center gap-2.5">
          <span className="h-7 w-1.5 rounded-full bg-admin-highlight" aria-hidden="true" />
          <div>
            <p className="text-base font-semibold tracking-wide text-admin-ink">Webcraft</p>
            <p className="text-xs text-admin-ink/55">Panel de edición · LAMS STUDIO</p>
          </div>
        </div>
        <label className="mb-2 block text-xs font-medium text-admin-ink/70" htmlFor="pw">
          Contraseña
        </label>
        <input
          id="pw"
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-4 w-full rounded-lg border border-admin-line bg-admin-bg/50 px-3.5 py-3 text-sm text-admin-ink transition-shadow outline-none focus:border-admin-primary focus:bg-white focus:ring-4 focus:ring-admin-primary/15"
        />
        {error && (
          <p className="mb-4 rounded-lg bg-admin-danger/10 px-3 py-2 text-sm text-admin-danger" role="alert">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-lg bg-admin-primary py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-admin-primary-dark disabled:opacity-50"
        >
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
