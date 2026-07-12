import React from 'react';
import type { UserStatus } from '../types';
import { Shield, ShieldAlert, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUsers } from '../hooks/useFirebase';

export const Users: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, loading, updateStatus } = useUsers(currentUser?.companyId);
  const handleStatusChange = async (id: string, status: UserStatus) => {
    try {
      await updateStatus(id, status);
    } catch (e) {
      console.error(e);
      alert('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">User Management</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Manage members for your Mandal</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {users.map((user) => (
            <div key={user.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:bg-slate-800">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${
                  user.role === 'Admin' ? 'bg-purple-100 text-purple-600' :
                  user.role === 'Treasurer' ? 'bg-blue-100 text-blue-600' :
                  'bg-primary-100 text-primary-600'
                }`}>
                  {user.role === 'Admin' ? <Shield className="w-6 h-6" /> :
                   user.role === 'Treasurer' ? <ShieldCheck className="w-6 h-6" /> :
                   <ShieldAlert className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
                    {(user.firstName || user.lastName) ? `${user.firstName || ''} ${user.lastName || ''} (@${user.username})` : user.username}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{user.role}</span>
                    <span>•</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      user.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                      user.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {user.status}
                    </span>
                    {user.mobileNo && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">📞 {user.mobileNo}</span>
                      </>
                    )}
                    {user.aadharNo && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">🆔 {user.aadharNo}</span>
                      </>
                    )}
                    {user.address && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">📍 {user.address}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {currentUser?.id !== user.id && (
                <div className="flex items-center gap-2">
                  {user.status !== 'Active' && (
                    <button 
                      onClick={() => handleStatusChange(user.id, 'Active')}
                      className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold rounded-lg transition-colors text-sm"
                    >
                      Approve
                    </button>
                  )}
                  {user.status !== 'Rejected' && (
                    <button 
                      onClick={() => handleStatusChange(user.id, 'Rejected')}
                      className="px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold rounded-lg transition-colors text-sm"
                    >
                      Reject
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
