import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { store } from '../lib/store';
import type { Role } from '../types';

interface ProtectedRouteProps {
  allowedRoles?: Role[];
  module?: 'viewDashboard' | 'viewExpenses' | 'Admin';
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, module, children }) => {
  const user = store.getCurrentUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role === 'Superadmin' && !location.pathname.startsWith('/superadmin')) {
    return <Navigate to="/superadmin" replace />;
  }

  // Dynamic Module Check
  if (module) {
    if (module === 'Admin' && user.role !== 'Admin') {
      return <Navigate to="/collection" replace />;
    }
    
    if (module === 'viewDashboard' || module === 'viewExpenses') {
      if (user.role === 'Admin') return <>{children ? children : <Outlet />}</>;
      
      const permissions = store.getPermissions();
      if (!permissions[module].includes(user.role)) {
        return <Navigate to="/collection" replace />;
      }
    }
  } 
  // Static Role Check
  else if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'Volunteer') return <Navigate to="/collection" replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children ? children : <Outlet />}</>;
};
