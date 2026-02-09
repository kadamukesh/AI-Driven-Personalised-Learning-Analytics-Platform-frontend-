import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';

const PrivateRoute = ({ children, roles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access
  if (roles.length > 0) {
    const hasRequiredRole = roles.some(role => user.roles?.includes(role));
    if (!hasRequiredRole) {
      // Redirect to appropriate dashboard based on user role
      if (user.roles?.includes('ADMIN')) {
        return <Navigate to="/admin" replace />;
      } else if (user.roles?.includes('TEACHER')) {
        return <Navigate to="/teacher" replace />;
      } else if (user.roles?.includes('STUDENT')) {
        return <Navigate to="/student" replace />;
      }
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default PrivateRoute;
