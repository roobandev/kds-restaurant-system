import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'

import LoginPage from './pages/LoginPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import WaiterOrderPage from './pages/WaiterOrderPage'
import KitchenDisplayPage from './pages/KitchenDisplayPage'

import AdminLayout from './pages/admin/AdminLayout'
import DashboardHome from './pages/admin/DashboardHome'
import TablesPage from './pages/admin/TablesPage'
import CategoriesPage from './pages/admin/CategoriesPage'
import MenuItemsPage from './pages/admin/MenuItemsPage'
import CaptainsPage from './pages/admin/CaptainsPage'
import OrderHistoryPage from './pages/admin/OrderHistoryPage'
import AnalyticsPage from './pages/admin/AnalyticsPage'

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />
  if (user.role === 'KITCHEN') return <Navigate to="/kitchen" replace />
  return <Navigate to="/order" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/" element={<HomeRedirect />} />

          <Route
            path="/order"
            element={
              <ProtectedRoute roles={['CAPTAIN', 'ADMIN']}>
                <WaiterOrderPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/kitchen"
            element={
              <ProtectedRoute roles={['KITCHEN', 'ADMIN']}>
                <KitchenDisplayPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="tables" element={<TablesPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="menu-items" element={<MenuItemsPage />} />
            <Route path="captains" element={<CaptainsPage />} />
            <Route path="orders" element={<OrderHistoryPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
