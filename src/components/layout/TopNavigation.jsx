import { Link, NavLink } from 'react-router-dom'
import { LogOut, Moon, Sun } from 'lucide-react'
import { ReferenceIcon } from '../common/ReferenceIcon.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/buat-surat', label: 'Buat Surat', icon: 'create' },
  { to: '/draft', label: 'Draft', icon: 'draft' },
  { to: '/history', label: 'Riwayat', icon: 'history' },
]

export function TopNavigation({ isDark, onToggleTheme }) {
  const { user, signOut } = useAuth()
  const initials = (user?.email ?? 'AD')
    .split('@')[0]
    .split(/[._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      window.alert(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <header className="app-sidebar sticky top-0 z-30 w-full border-b border-zinc-100 bg-white shadow-[0px_1px_3px_0px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex min-h-20 max-w-[1280px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-3 sm:px-8 lg:px-10">
        <Link
          to="/"
          aria-label="SiNadi — Sistem Informasi Nota Dinas"
          className="flex shrink-0 items-center gap-2.5"
        >
          <img
            src="/assets/sinadi-seal.png"
            alt="Garuda pada lambang Kementerian Imigrasi dan Pemasyarakatan"
            className="size-10 object-contain"
          />
          <span className="flex flex-col">
            <span className="text-lg leading-5 font-bold tracking-tight">
              <span className="text-slate-900">Si</span>
              <span className="text-[#f1be61]">Nadi.</span>
            </span>
            <span className="text-[8px] leading-3 text-zinc-700">
              Sistem Informasi Nota Dinas
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:w-auto sm:justify-center"
        >
          {NAV_ITEMS.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-4',
                  isActive
                    ? 'bg-slate-700/10 text-slate-700'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800',
                ].join(' ')
              }
            >
              {() => (
                <>
                  <ReferenceIcon name={icon} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={`Tema ${isDark ? 'gelap' : 'terang'}. Klik untuk mengganti tema.`}
            title={`Beralih ke tema ${isDark ? 'terang' : 'gelap'}`}
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100"
          >
            {isDark ? (
              <Moon className="size-4" aria-hidden="true" />
            ) : (
              <Sun className="size-4" aria-hidden="true" />
            )}
            <span>{isDark ? 'Dark' : 'Light'}</span>
          </button>
          <span className="hidden max-w-36 truncate text-xs text-zinc-600 lg:inline" title={user?.email}>
            {user?.email}
          </span>
          <span
            className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700 ring-1 ring-zinc-200"
            title={user?.email}
          >
            {initials}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Keluar"
            title="Keluar"
            className="rounded-lg p-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-gray-950"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
