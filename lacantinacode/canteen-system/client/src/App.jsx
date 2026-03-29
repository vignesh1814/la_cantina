import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import DashboardPage from './pages/DashboardPage';
import CanteenPage from './pages/CanteenPage';
import StallMenuPage from './pages/StallMenuPage';

import CartPage from './pages/CartPage';
import OrderStatusPage from './pages/OrderStatusPage';

import OwnerDashboard from './pages/OwnerDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMenuPage from './pages/admin/AdminMenuPage';

function App() {
  return (
    <>
      <Navbar />
      <div className="bg-slate-50 min-h-screen pb-12">
        <Routes>
          {/* Public / Generic Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route path="/" element={<DashboardPage />} />
          <Route path="/canteens/:id/stalls" element={<CanteenPage />} />
          <Route path="/stalls/:id/menu" element={<StallMenuPage />} />
          
          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'admin', 'stall_owner']} />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/orders/:id" element={<OrderStatusPage />} />
          </Route>

          {/* Stall Owner Routes */}
          <Route element={<ProtectedRoute allowedRoles={['stall_owner', 'admin']} />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/menu" element={<AdminMenuPage />} />
          </Route>
        </Routes>
      </div>
    </>
  );
}

export default App;
