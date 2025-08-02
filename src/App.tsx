import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './pages/Auth/AuthContext';
import { AdminRoute } from './pages/Auth/AdminRoute';

import BlogAdminDashboard from './pages/Admin/DashboardPage';
import ContentDashboard from './pages/Admin/ContentDashboard';
import ContentPost from './pages/Admin/ContentPost';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import VerifyPage from './pages/Auth/VerifyPage';
import ContentUser from './pages/Admin/ContentUser';
import FormUser from './components/admin/users/formCreate';
import ContentCategies from './pages/Admin/ContentCategories';
import Home from './pages/client/home';

// Wrapper layout cho admin
function AdminLayout() {
  return (
    <BlogAdminDashboard>
      <Outlet />
    </BlogAdminDashboard>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify" element={<VerifyPage />} />

          {/* Admin Protected Route */}
          <Route path="/admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<ContentDashboard />} />
              <Route path="dashboard" element={<ContentDashboard />} />
              <Route path="posts" element={<ContentPost />} />
              <Route path="users" element={<ContentUser />} />
              <Route path="users/create" element={<FormUser />} />
              <Route path="categories" element={<ContentCategies />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" />} />
            </Route>
          </Route>

          {/* Home - ai cũng xem được */}
          <Route path="/" element={<Home />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;