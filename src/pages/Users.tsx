import React, { useState } from 'react';
import type { UserStatus, Role } from '../types';
import { Shield, ShieldAlert, ShieldCheck, Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUsers, usePendingUsers } from '../hooks/useFirebase';

export const Users: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, loading, updateStatus, assignToCompany } = useUsers(currentUser?.companyId);
  const { pendingUsers, loading: loadingPending } = usePendingUsers();
  
  // State for assigning roles to pending users
  const [assigningUserId, setAssigningUserId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>('Volunteer');

  const handleStatusChange = async (id: string, status: UserStatus) => {
    try {
      await updateStatus(id, status);
    } catch (e) {
      console.error(e);
      alert('Failed to update status');
    }
  };

  const handleAssignToMandal = async (id: string) => {
    if (!currentUser?.companyId) return;
    try {
      await assignToCompany(id, currentUser.companyId, selectedRole);
      setAssigningUserId(null);
      alert('User successfully assigned to your Mandal!');
    } catch (e) {
      console.error(e);
      alert('Failed to assign user');
    }
  };

  if (loading || loadingPending) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending Global Users Section */}
      {currentUser?.role === 'Admin' && pendingUsers.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-orange-200 dark:border-orange-900/50 overflow-hidden mb-6">
          <div className="p-6 border-b border-orange-100 dark:border-orange-900/30 bg-orange-50 dark:bg-orange-900/20 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-orange-800 dark:text-orange-200 flex items-center gap-2">
                <UserPlus className="w-5 h-5" /> Pending Google Sign-Ins
              </h3>
              <p className="text-sm text-orange-600 dark:text-orange-400">These users have signed in with Google but have no Mandal. Claim them if they belong to your Mandal.</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {pendingUsers.map((user) => (
              <div key={user.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-orange-50/50 dark:hover:bg-slate-800 transition-colors">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
                    {(user.firstName || user.lastName) ? `${user.firstName || ''} ${user.lastName || ''} (@${user.username})` : user.username}
                  </h4>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">Pending Assignment</div>
                </div>
                
                {assigningUserId === user.id ? (
                  <div className="flex items-center gap-2">
                    <select 
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value as Role)}
                      className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-sm"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Treasurer">Treasurer</option>
                      <option value="Volunteer">Volunteer</option>
                    </select>
                    <button 
                      onClick={() => handleAssignToMandal(user.id)}
                      className="px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 font-semibold rounded-lg transition-colors text-sm"
                    >
                      Confirm
                    </button>
                    <button 
                      onClick={() => setAssigningUserId(null)}
                      className="px-3 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold rounded-lg transition-colors text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setAssigningUserId(user.id)}
                    className="px-4 py-2 bg-orange-100 text-orange-700 hover:bg-orange-200 font-semibold rounded-lg transition-colors text-sm flex items-center gap-2"
                  >
                    Add to Mandal
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mandal Members Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Mandal Members</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Manage members for your Mandal</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {users.map((user) => (
            <div key={user.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:bg-slate-800 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full shrink-0 ${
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
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">📞 {user.mobileNo}</span>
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
