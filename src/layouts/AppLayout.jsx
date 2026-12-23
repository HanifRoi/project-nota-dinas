import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { TopNavigation } from '../components/layout/TopNavigation.jsx'

export function AppLayout() {
  const [isDark, setIsDark] = useState(() => window.localStorage.getItem('sinadi-theme') === 'dark')

  useEffect(() => {
    window.localStorage.setItem('sinadi-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  return (
    <div className="app-theme min-h-screen bg-neutral-50" data-theme={isDark ? 'dark' : 'light'}>
      <TopNavigation isDark={isDark} onToggleTheme={() => setIsDark((current) => !current)} />
      <main className="app-main min-h-screen">
        <div className="app-content mx-auto w-full max-w-[1160px] px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
