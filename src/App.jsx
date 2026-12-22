import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { CreateNotaDinasPage } from './pages/CreateNotaDinasPage.jsx'
import { DraftPage } from './pages/DraftPage.jsx'
import { HistoryPage } from './pages/HistoryPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="buat-surat" element={<CreateNotaDinasPage />} />
          <Route path="draft" element={<DraftPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
