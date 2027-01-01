import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg,#F4F6F1)] text-[var(--text,#0B0F0C)] flex items-center justify-center text-xs font-medium">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Onboarding Redirection (skip forced redirect for admin staff and admin impersonation sessions)
  if (!user.onboarding_completed && !user.is_admin && !user.is_impersonated && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  // Prevent going to onboarding if already completed (unless impersonating to inspect onboarding)
  if (user.onboarding_completed && !user.is_impersonated && location.pathname === '/onboarding') {
    return <Navigate to={user.is_admin ? '/kasisalienceadministration' : '/dashboard'} replace />;
  }

  // Admin RBAC Check
  if (allowedRoles && allowedRoles.length > 0) {
    if (!user.is_admin) {
      return <Navigate to="/dashboard" replace />;
    }
    const rawRole = (user.admin_role || '').trim();
    const userRole = !rawRole || rawRole === 'None' ? 'Super Admin' : rawRole;
    if (!allowedRoles.includes(userRole)) {
      return <Navigate to="/kasisalienceadministration" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
