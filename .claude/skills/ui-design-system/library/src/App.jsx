import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import PreviewShell from './preview/PreviewShell.jsx'
import { CategoryPage, Overview } from './preview/CategoryPage.jsx'
const ToolsSite = lazy(() => import('./templates/ToolsSite.jsx'))
const UserAdmin = lazy(() => import('./templates/UserAdmin.jsx'))
const Storefront = lazy(() => import('./templates/Storefront.jsx'))
const SuperAdmin = lazy(() => import('./templates/SuperAdmin.jsx'))

const Loading = () => <div className="flex h-screen items-center justify-center text-sm text-slate-500" role="status">Loading template…</div>

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
    <Routes>
      {/* Full-screen page templates */}
      <Route path="/templates/tools" element={<ToolsSite />} />
      <Route path="/templates/user-admin" element={<UserAdmin />} />
      <Route path="/templates/storefront" element={<Storefront />} />
      <Route path="/templates/super-admin" element={<SuperAdmin />} />

      {/* Preview library */}
      <Route element={<PreviewShell />}>
        <Route index element={<Overview />} />
        <Route path=":cat/:section?" element={<CategoryPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  )
}
