import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Customer pages
import HomePage     from './pages/customer/HomePage';
import ProductsPage from './pages/customer/ProductsPage';
import ProductDetail from './pages/customer/ProductDetail';
import SchemesPage  from './pages/customer/SchemesPage';

// Admin pages
import LoginPage    from './pages/admin/LoginPage';
import Dashboard    from './pages/admin/Dashboard';
import BillingPage  from './pages/admin/BillingPage';
import InventoryPage from './pages/admin/InventoryPage';
import SchemesAdminPage from './pages/admin/SchemesAdminPage';
import LoansPage    from './pages/admin/LoansPage';
import AgentsPage   from './pages/admin/AgentsPage';
import OrdersPage   from './pages/admin/OrdersPage';
import ExpensesPage from './pages/admin/ExpensesPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';

// Common components
import Navbar       from './components/common/Navbar';
import Footer       from './components/common/Footer';
import AdminLayout  from './components/admin/AdminLayout';

// Protected route wrapper
const ProtectedRoute = ({ children, ownerOnly }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!user)   return <Navigate to="/admin/login" replace />;
  if (ownerOnly && user.role !== 'owner') return <Navigate to="/admin/dashboard" replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            {/* ── Customer Routes ── */}
            <Route path="/" element={
              <><Navbar /><HomePage /><Footer /></>
            } />
            <Route path="/products" element={
              <><Navbar /><ProductsPage /><Footer /></>
            } />
            <Route path="/products/:id" element={
              <><Navbar /><ProductDetail /><Footer /></>
            } />
            <Route path="/schemes" element={
              <><Navbar /><SchemesPage /><Footer /></>
            } />

            {/* ── Admin Routes ── */}
            <Route path="/admin/login" element={<LoginPage />} />
            <Route path="/admin/*" element={
              <ProtectedRoute>
                <AdminLayout>
                  <Routes>
                    <Route path="dashboard"  element={<Dashboard />} />
                    <Route path="billing"    element={<BillingPage />} />
                    <Route path="inventory"  element={<InventoryPage />} />
                    <Route path="schemes"    element={<SchemesAdminPage />} />
                    <Route path="loans"      element={<LoansPage />} />
                    <Route path="agents"     element={
                      <ProtectedRoute ownerOnly>
                        <AgentsPage />
                      </ProtectedRoute>
                    } />
                    <Route path="orders"     element={<OrdersPage />} />
                    <Route path="expenses"   element={
                      <ProtectedRoute ownerOnly>
                        <ExpensesPage />
                      </ProtectedRoute>
                    } />
                    <Route path="analytics"  element={
                      <ProtectedRoute ownerOnly>
                        <AnalyticsPage />
                      </ProtectedRoute>
                    } />
                    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;