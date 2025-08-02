// AdminRoute.tsx should look something like this:
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.roleId !== 2) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};