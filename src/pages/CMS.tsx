import React, { useState, useEffect } from 'react';
import { store } from '../lib/store';
import { Save, ExternalLink } from 'lucide-react';
import type { Company } from '../types';
import { Link } from 'react-router-dom';

export const CMS: React.FC = () => {
  const [company, setCompany] = useState<Company | null>(null);
  const [aboutUs, setAboutUs] = useState('');

  useEffect(() => {
    const user = store.getCurrentUser();
    if (user && user.companyId) {
      const comp = store.getCompanyById(user.companyId);
      if (comp) {
        setCompany(comp);
        setAboutUs(comp.aboutUsText || '');
      }
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (company) {
      store.updateCompany(company.id, { aboutUsText: aboutUs });
      alert('CMS content updated successfully!');
      window.location.reload(); 
    }
  };

  if (!company) return <div>Loading...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-6">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Content Management System</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Manage your Mandal's public-facing pages.</p>
          </div>
          <Link 
            to={`/public/${company.id}`} 
            target="_blank"
            className="flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-xl font-semibold text-sm hover:bg-primary-200 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Public Portal
          </Link>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">About Us Page Content</label>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Write about your Mandal's history, mission, and activities. This will be displayed on your public profile.</p>
            <textarea 
              rows={15}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none resize-y leading-relaxed text-slate-700 dark:text-slate-200"
              placeholder="The Brasswadicha Raja Mandal was established in..."
              value={aboutUs}
              onChange={e => setAboutUs(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-8 rounded-xl transition-colors shadow-sm"
          >
            <Save className="w-5 h-5" />
            Save Content
          </button>
        </form>
      </div>
    </div>
  );
};
