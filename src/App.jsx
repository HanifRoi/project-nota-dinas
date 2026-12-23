import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { useAuth } from './hooks/useAuth.js'
import { AppLayout } from './layouts/AppLayout.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { CreateNotaDinasPage } from './pages/CreateNotaDinasPage.jsx'
import { DraftPage } from './pages/DraftPage.jsx'
import { HistoryPage } from './pages/HistoryPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'

function ConfigurationRequired() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-10">
      <section className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-950">Hubungkan Supabase</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-700">
          Buat file <code className="rounded bg-zinc-100 px-1">.env</code> di folder utama project
          berdasarkan <code className="rounded bg-zinc-100 px-1">.env.example</code>, lalu isi URL
          project dan publishable key dari Supabase. Setelah itu jalankan ulang server Vite.
        </p>
        <p className="mt-4 text-sm leading-6 text-zinc-700">
          Gunakan hanya publishable key. Jangan pernah masukkan <code>service_role</code> atau
          secret key ke aplikasi browser.
        </p>
      </section>
    </main>
  )
}

function LoadingScreen({ message }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5">
      <p className="text-sm text-zinc-600">{message}</p>
    </main>
  )
}

function AuthenticatedRoutes() {
  const { user, loading, error, configured } = useAuth()

  if (!configured) return <ConfigurationRequired />
  if (loading) return <LoadingScreen message="Memeriksa sesi akun…" />
  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-5">
        <p role="alert" className="max-w-xl rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Gagal memeriksa sesi Supabase: {error}
        </p>
      </main>
    )
  }

  return user ? (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="buat-surat" element={<CreateNotaDinasPage />} />
        <Route path="draft" element={<DraftPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  ) : (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthenticatedRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
