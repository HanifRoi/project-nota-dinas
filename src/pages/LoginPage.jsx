import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'

export function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signIn(email.trim(), password)
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : String(signInError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-7 flex items-center gap-3">
          <img
            src="/assets/sinadi-seal.png"
            alt=""
            className="size-12 object-contain"
          />
          <div>
            <p className="text-xl leading-6 font-bold tracking-tight text-[#06213e]">
              Si<span className="text-[#f1be61]">Nadi.</span>
            </p>
            <p className="mt-1 text-xs text-zinc-600">Sistem Informasi Nota Dinas</p>
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-gray-950">Masuk</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Masuk menggunakan akun uji yang sudah dibuat di Supabase.
        </p>

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-800">
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-lg border border-zinc-300 px-3 py-2.5 outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-800/15"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-800">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded-lg border border-zinc-300 px-3 py-2.5 outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-800/15"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-lg bg-sky-950 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-900 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? 'Memeriksa akun…' : 'Masuk'}
          </button>
        </form>
      </section>
    </main>
  )
}
