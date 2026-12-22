import { Files, History, Home, SquarePen, Sun } from 'lucide-react'
import { NavLink, Link } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/buat-surat', label: 'Create', icon: SquarePen },
  { to: '/draft', label: 'Draft', icon: Files },
  { to: '/history', label: 'History', icon: History },
]

export function Sidebar() {
  return (
    <aside className="app-sidebar fixed inset-y-0 left-0 z-30 flex w-24 flex-col items-center bg-white px-5 py-8 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.10),0px_1px_2px_-1px_rgba(0,0,0,0.10)]">
      <Link
        to="/"
        aria-label="Portal Surat Dinas"
        className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full"
      >
        <img
          src="/assets/kemenimipas-emblem.png"
          alt="Kemenimipas"
          className="size-14 object-contain"
        />
      </Link>

      <nav aria-label="Navigasi utama" className="mt-12 flex w-full flex-col items-center gap-6">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'group relative flex w-14 flex-col items-center gap-1 rounded-lg p-2 transition-colors',
                isActive
                  ? 'bg-slate-700/10 text-slate-700'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="size-6" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                <span className="text-center text-[10px] leading-3 font-semibold">{label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 -right-5 h-14 w-[2.5px] rounded-[1px] bg-slate-700"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-6">
        <div
          className="flex w-14 flex-col items-center gap-1 rounded-lg p-2 text-zinc-500"
          title="Tema terang"
        >
          <Sun className="size-6" strokeWidth={1.75} aria-hidden="true" />
          <span className="text-center text-[10px] leading-3 font-semibold">Light</span>
        </div>

        <div className="flex size-9 items-center justify-center" title="Pengguna">
          <span className="relative flex size-7 items-center justify-center rounded-full bg-slate-100 ring-1 ring-zinc-200">
            <span className="text-[10px] font-semibold text-slate-700">AD</span>
            <span className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full border border-white bg-emerald-700" />
          </span>
        </div>
      </div>
    </aside>
  )
}
