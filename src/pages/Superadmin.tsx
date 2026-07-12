import React, { useState, useEffect } from 'react';
import { store } from '../lib/store';
import type { Company, User } from '../types';
import { Building2, PlusCircle, Shield, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Superadmin: React.FC = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ companyName: '', adminUsername: '', adminPassword: '' });

  useEffect(() => {
    // Only Superadmins can access this
    const currentUser = store.getCurrentUser();
    if (currentUser?.role !== 'Superadmin') {
      navigate('/login');
    }
    loadCompanies();
  }, [navigate]);

  const loadCompanies = () => {
    setCompanies(store.getCompanies().reverse());
    setUsers(store.getAllUsers());
  };

  const handleToggleLock = (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Rejected' ? 'Active' : 'Rejected';
    if (window.confirm(`Are you sure you want to ${newStatus === 'Rejected' ? 'LOCK' : 'UNLOCK'} this user?`)) {
      store.updateUserStatus(userId, newStatus);
      loadCompanies();
    }
  };

  const handleChangePassword = (userId: string, username: string) => {
    const newPassword = window.prompt(`Enter new password for ${username}:`);
    if (newPassword && newPassword.trim().length > 0) {
      store.updateUserPassword(userId, newPassword.trim());
      alert(`Password for ${username} updated successfully.`);
      loadCompanies();
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    // 1. Create Company
    const newCompany = store.addCompany(formData.companyName);
    
    // 2. Create Admin for this Company
    store.addUser({
      username: formData.adminUsername,
      passwordHash: formData.adminPassword,
      role: 'Admin',
      status: 'Active', // Pre-approved
      companyId: newCompany.id,
    });

    setFormData({ companyName: '', adminUsername: '', adminPassword: '' });
    setShowForm(false);
    loadCompanies();
  };

  const handleLogout = () => {
    store.logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-800 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <header className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-4">
            <div className="bg-purple-600 p-3 rounded-xl shadow-sm text-white">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Superadmin Portal</h1>
              <p className="text-slate-500 dark:text-slate-400">Manage all Mandals on the platform</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-medium rounded-lg transition-colors"
          >
            Logout
          </button>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Registered Companies (Mandals)</h2>
            <button 
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
            >
              <PlusCircle className="w-5 h-5" />
              New Company
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleCreate} className="p-6 border-b border-slate-200 dark:border-slate-700 bg-purple-50 space-y-4">
              <h3 className="font-semibold text-purple-900 mb-4">Create New Company & Admin</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Company / Mandal Name *</label>
                  <input 
                    required type="text" 
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                    value={formData.companyName}
                    onChange={e => setFormData({...formData, companyName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Admin Username *</label>
                  <input 
                    required type="text" 
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                    value={formData.adminUsername}
                    onChange={e => setFormData({...formData, adminUsername: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Admin Password *</label>
                  <input 
                    required type="text" 
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                    value={formData.adminPassword}
                    onChange={e => setFormData({...formData, adminPassword: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Create</button>
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {companies.length === 0 ? (
              <div className="p-8 text-center text-slate-500 dark:text-slate-400">No companies registered yet.</div>
            ) : (
              companies.map(company => (
                <div key={company.id} className="p-6 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-xl text-slate-500 dark:text-slate-400 mt-1">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">{company.name}</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                        ID: <code>{company.id}</code> • Joined: {new Date(company.createdAt).toLocaleDateString()}
                      </p>
                      
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3 border-b border-slate-100 dark:border-slate-700 pb-2">
                          <Users className="w-4 h-4" />
                          Members
                        </div>
                        <div className="flex flex-col gap-2">
                          {users.filter(u => u.companyId === company.id).length === 0 ? (
                            <span className="text-sm text-slate-400">No members yet.</span>
                          ) : (
                            users.filter(u => u.companyId === company.id).map(u => (
                              <div key={u.id} className={`flex items-center justify-between p-2 rounded-lg border ${u.status === 'Rejected' ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${u.status === 'Active' ? 'bg-emerald-500' : u.status === 'Pending' ? 'bg-yellow-500' : 'bg-rose-500'}`}></span>
                                  <strong className="text-slate-700 dark:text-slate-200 text-sm">{u.username}</strong>
                                  <span className="text-slate-400 text-xs">({u.role})</span>
                                  {u.status === 'Rejected' && <span className="text-xs font-bold text-rose-600 uppercase ml-2 px-1.5 py-0.5 bg-rose-100 rounded">Locked</span>}
                                </div>
                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => handleToggleLock(u.id, u.status)}
                                    className={`text-xs px-2 py-1 rounded font-semibold transition-colors ${
                                      u.status === 'Rejected' 
                                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
                                        : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                                    }`}
                                  >
                                    {u.status === 'Rejected' ? 'Unlock' : 'Lock'}
                                  </button>
                                  <button 
                                    onClick={() => handleChangePassword(u.id, u.username)}
                                    className="text-xs px-2 py-1 bg-slate-200 text-slate-700 dark:text-slate-200 hover:bg-slate-300 rounded font-semibold transition-colors"
                                  >
                                    Reset Password
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <footer className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8">
          <p>© 2026 Bappa Fund Manager</p>
          <p className="mt-1">
            Powered by <a href="https://www.linkedin.com/in/singhdileep/" target="_blank" rel="noopener noreferrer" className="text-purple-600 font-semibold hover:underline">Dileep Singh</a>
          </p>
        </footer>
      </div>
    </div>
  );
};
