import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import AccessDeniedPage from '../pages/auth/AccessDeniedPage';

export default function RoleBasedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <AccessDeniedPage allowedRoles={allowedRoles} />;
  }

  return <Outlet />;
}
