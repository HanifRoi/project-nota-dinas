import { Outlet } from 'react-router-dom'
import { TopNavigation } from '../components/layout/TopNavigation.jsx'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <TopNavigation />
      <main className="app-main min-h-screen">
        <div className="app-content mx-auto w-full max-w-[1160px] px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
