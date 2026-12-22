import { Outlet } from 'react-router-dom'
import { Sidebar } from '../components/layout/Sidebar.jsx'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <Sidebar />
      <main className="app-main min-h-screen pl-24">
        <div className="app-content mx-auto w-full max-w-[1160px] px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
