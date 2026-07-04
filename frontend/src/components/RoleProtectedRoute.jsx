import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/auth.js';

function RoleProtectedRoute({ roles }) {
  const { loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="text-sm text-slate-600">Checking your access...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <Outlet />;
}

export default RoleProtectedRoute;
