import React, { useState, useEffect } from 'react';
import { Building2, PlusCircle, Shield, Users, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCompanies, useUsers } from '../hooks/useFirebase';

export const Superadmin: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, loading: authLoading, logout } = useAuth();
  const { companies, loading: compLoading, add: addCompany, remove: removeCompany } = useCompanies();
  const { users, loading: usersLoading, updateStatus } = useUsers();
  const loading = authLoading || compLoading || usersLoading;
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ companyName: '', adminUsername: '', adminPassword: '' });

  useEffect(() => {
    if (!authLoading && currentUser?.role !== 'Superadmin') {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);

  const handleToggleLock = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Rejected' ? 'Active' : 'Rejected';
    if (window.confirm(`Are you sure you want to ${newStatus === 'Rejected' ? 'LOCK' : 'UNLOCK'} this user?`)) {
      try {
        await updateStatus(userId, newStatus);
      } catch (e) {
        console.error(e);
        alert('Failed to update status');
      }
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCompany(formData.companyName, formData.adminUsername, formData.adminPassword);
      setFormData({ companyName: '', adminUsername: '', adminPassword: '' });
      setShowForm(false);
      if (formData.adminUsername) {
        alert('Company and Admin user created successfully!');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to create company');
    }
  };

  const handleDeleteCompany = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to completely delete "${name}"? This action cannot be undone.`)) {
      try {
        await removeCompany(id);
      } catch (e) {
        console.error(e);
        alert('Failed to delete company');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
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
              <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">Create New Company/Mandal</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Company/Mandal Name *</label>
                  <input 
                    required type="text" 
                    className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                    value={formData.companyName}
                    onChange={e => setFormData({...formData, companyName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Admin Email (Optional)</label>
                  <input 
                    type="email" 
                    className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                    value={formData.adminUsername}
                    onChange={e => setFormData({...formData, adminUsername: e.target.value})}
                    placeholder="admin@mandal.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Admin Password</label>
                  <input 
                    type="text" 
                    className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                    value={formData.adminPassword}
                    onChange={e => setFormData({...formData, adminPassword: e.target.value})}
                    placeholder="Must be at least 6 chars"
                    required={!!formData.adminUsername}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Create Company</button>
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
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">{company.name}</h4>
                        <button
                          onClick={() => handleDeleteCompany(company.id, company.name)}
                          className="text-xs font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-500 px-3 py-1 rounded-full transition-colors border border-rose-200 hover:border-rose-600"
                        >
                          Delete Company
                        </button>
                      </div>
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
                                    className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                      u.status === 'Rejected' 
                                        ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-900/50 dark:text-emerald-400 dark:bg-emerald-900/20' 
                                        : 'border-red-200 text-red-700 bg-red-50 hover:bg-red-100 dark:border-red-900/50 dark:text-red-400 dark:bg-red-900/20'
                                    }`}
                                  >
                                    {u.status === 'Rejected' ? 'Unlock' : 'Lock'}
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
