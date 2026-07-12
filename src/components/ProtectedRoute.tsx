import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '../types';

import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles?: Role[];
  module?: 'viewDashboard' | 'viewExpenses' | 'Admin';
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, module, children }) => {
  const { currentUser: user, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Handle new users (Google Sign-In) who have 'Viewer' role or 'default-company'
  if (user.role === 'Viewer' || user.companyId === 'default-company') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 p-4 font-sans">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl max-w-md text-center border border-slate-200 dark:border-slate-700">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            ⏳
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Pending Approval</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
            Your account has been created successfully! However, you have not been assigned to a Mandal yet. Please contact your Admin to assign your role.
          </p>
          <div className="flex justify-center gap-3">
            <button onClick={() => window.location.href = '/'} className="px-6 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-lg transition-colors">
              Refresh
            </button>
            <button onClick={() => { logout(); window.location.href = '/login'; }} className="px-6 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 font-semibold rounded-lg transition-colors">
              Log Out
            </button>
          </div>
        </div>
      </div>
    );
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
      
      const allowedRoles = ['Admin', 'Treasurer'];
      if (!allowedRoles.includes(user.role)) {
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
