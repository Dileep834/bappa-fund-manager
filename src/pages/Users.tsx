import React, { useState, useEffect } from 'react';
import { store } from '../lib/store';
import type { User, UserStatus, Role } from '../types';
import { Shield, ShieldAlert, ShieldCheck, UserPlus } from 'lucide-react';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    username: '', 
    password: '', 
    role: 'Volunteer' as Role,
    firstName: '',
    lastName: '',
    mobileNo: '',
    aadharNo: '',
    address: ''
  });

  const currentUser = store.getCurrentUser();

  const loadUsers = () => {
    if (currentUser?.companyId) {
      setUsers(store.getUsersByCompany(currentUser.companyId).reverse());
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleStatusChange = (id: string, status: UserStatus) => {
    store.updateUserStatus(id, status);
    loadUsers();
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.companyId) return;

    store.addUser({
      username: formData.username,
      passwordHash: formData.password,
      role: formData.role,
      status: 'Active',
      companyId: currentUser.companyId,
      firstName: formData.firstName,
      lastName: formData.lastName,
      mobileNo: formData.mobileNo,
      aadharNo: formData.aadharNo,
      address: formData.address,
    });

    setFormData({ username: '', password: '', role: 'Volunteer', firstName: '', lastName: '', mobileNo: '', aadharNo: '', address: '' });
    setShowForm(false);
    loadUsers();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">User Management</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Manage members for your Mandal</p>
          </div>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors"
          >
            <UserPlus className="w-5 h-5" />
            Add Member
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="p-6 border-b border-slate-200 dark:border-slate-700 bg-primary-50 space-y-4">
            <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">Create New Active Member</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Role</label>
                <select 
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as Role})}
                >
                  <option value="Volunteer">Volunteer</option>
                  <option value="Treasurer">Treasurer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Username *</label>
                <input 
                  required type="text" 
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.username}
                  onChange={e => setFormData({...formData, username: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Password *</label>
                <input 
                  required type="text" 
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">First Name</label>
                <input 
                  type="text" 
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.firstName}
                  onChange={e => setFormData({...formData, firstName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Last Name</label>
                <input 
                  type="text" 
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.lastName}
                  onChange={e => setFormData({...formData, lastName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Mobile Number</label>
                <input 
                  type="tel" 
                  placeholder="e.g. 9876543210"
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.mobileNo}
                  onChange={e => setFormData({...formData, mobileNo: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Aadhar Number (Optional)</label>
                <input 
                  type="text" 
                  placeholder="12-digit Aadhar No"
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.aadharNo}
                  onChange={e => setFormData({...formData, aadharNo: e.target.value})}
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Address</label>
                <input 
                  type="text" 
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-lg outline-none"
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Create Member</button>
            </div>
          </form>
        )}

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
