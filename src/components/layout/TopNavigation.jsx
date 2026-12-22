import { Files, History, Home, SquarePen, Sun } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/buat-surat', label: 'Buat Surat', icon: SquarePen },
  { to: '/draft', label: 'Draft', icon: Files },
  { to: '/history', label: 'Riwayat', icon: History },
]

export function TopNavigation() {
  return (
    <header className="app-sidebar sticky top-0 z-30 w-full border-b border-zinc-100 bg-white shadow-[0px_1px_3px_0px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex min-h-20 max-w-[1280px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-3 sm:px-8 lg:px-10">
        <Link
          to="/"
          aria-label="Portal Surat Dinas"
          className="flex shrink-0 items-center gap-2"
        >
          <img
            src="/assets/kemenimipas-emblem.png"
            alt=""
            className="size-10 object-contain"
          />
          <span className="flex flex-col">
            <span className="text-sm leading-5 font-semibold text-sky-950">Portal Surat Dinas</span>
            <span className="text-[10px] leading-3 text-zinc-500">Rutan Kelas IIB Kebumen</span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:w-auto sm:justify-center"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-4',
                  isActive
                    ? 'bg-slate-700/10 text-slate-700'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className="size-5"
                    strokeWidth={isActive ? 2.25 : 1.75}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <div
            className="inline-flex items-center gap-2 text-zinc-500"
            title="Tema terang"
          >
            <Sun className="size-5" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden text-xs font-medium sm:inline">Light</span>
          </div>
          <div className="flex size-9 items-center justify-center" title="Pengguna">
            <span className="relative flex size-8 items-center justify-center rounded-full bg-slate-100 ring-1 ring-zinc-200">
              <span className="text-[10px] font-semibold text-slate-700">AD</span>
              <span className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full border border-white bg-emerald-700" />
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
