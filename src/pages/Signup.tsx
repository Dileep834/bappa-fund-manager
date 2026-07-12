import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import type { Role } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCompanies } from '../hooks/useFirebase';

export const Signup: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>('Volunteer');
  const [companyId, setCompanyId] = useState('');
  const { register } = useAuth();
  const { companies, loading: loadingCompanies } = useCompanies();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      setError('Please select a Company/Mandal');
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      await register(username, password, {
        role,
        status: 'Pending',
        companyId,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Error creating account. Ensure username is a valid email.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-800 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 mb-6">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Registration Successful!</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-8">
            Your account has been created and is currently <strong className="text-primary-600">Pending Approval</strong> by your Mandal's Administrator. You will be able to log in once approved.
          </p>
          <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-800 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Join the Mandal
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
          Register for a Volunteer or Treasurer account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100 dark:border-slate-700">
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            <div className="mt-4">
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 text-slate-800 dark:text-white"
              >
                <option value="" disabled>Select Company/Mandal</option>
                {loadingCompanies ? (
                  <option disabled>Loading companies...</option>
                ) : (
                  companies.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))
                )}
              </select>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Role</label>
              <select 
                className="mt-1 block w-full px-3 py-3 border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                value={role}
                onChange={e => setRole(e.target.value as Role)}
              >
                <option value="Volunteer">Volunteer (Fund Collection Only)</option>
                <option value="Treasurer">Treasurer (Full Financial Access)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Username *</label>
              <input
                required type="text"
                className="mt-1 block w-full px-3 py-3 border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Password *</label>
              <div className="mt-1 relative">
                <input
                  required type={showPassword ? "text" : "password"}
                  className="block w-full px-3 py-3 border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-slate-800 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-colors disabled:opacity-50"
              >
                {submitting ? <span className="animate-pulse">Registering...</span> : <><UserPlus className="w-5 h-5" /> Register</>}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <footer className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>© 2026 Bappa Fund Manager</p>
          <p className="mt-1">
            Powered by <a href="https://www.linkedin.com/in/singhdileep/" target="_blank" rel="noopener noreferrer" className="text-primary-600 font-semibold hover:underline">Dileep Singh</a>
          </p>
        </footer>
      </div>
    </div>
  );
};
