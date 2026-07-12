import React, { useEffect, useState } from 'react';
import { Outlet, Link, useParams } from 'react-router-dom';
import type { Company } from '../types';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Home, Image as ImageIcon, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from './Logo';

export const PublicLayout: React.FC = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const { t, i18n } = useTranslation();

  const LanguageSwitcher = () => (
    <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1 ml-4">
      <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
      <select 
        value={i18n.language} 
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="bg-transparent text-slate-700 dark:text-slate-200 text-sm font-semibold focus:outline-none cursor-pointer"
      >
        <option value="en">EN</option>
        <option value="mr">MR</option>
        <option value="hi">HI</option>
      </select>
    </div>
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (companyId) {
        try {
          const compDoc = await getDoc(doc(db, 'companies', companyId));
          if (compDoc.exists()) {
            setCompany({ id: compDoc.id, ...compDoc.data() } as Company);
          }
        } catch (error) {
          console.error("Error fetching company data:", error);
        } finally {
          setLoading(false);
        }
      }
    };
    
    fetchCompanyData();
  }, [companyId]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-800">Loading...</div>;
  }

  if (!company) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-800">Company not found.</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-800 flex flex-col font-sans">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              {company.logoUrl ? (
                <>
                  <img src={company.logoUrl} alt="Logo" className="h-10 w-10 object-contain rounded-full border-2 border-orange-200" />
                  <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{company.name}</h1>
                </>
              ) : (
                <Logo size="sm" />
              )}
            </div>
            <nav className="flex items-center gap-4">
              <Link to={`/public/${companyId}`} className="text-slate-600 dark:text-slate-300 hover:text-primary-600 flex items-center gap-1 font-medium text-sm hidden sm:flex">
                <Home className="w-4 h-4" /> {t('AboutUs')}
              </Link>
              <Link to={`/public/${companyId}/gallery`} className="text-slate-600 dark:text-slate-300 hover:text-primary-600 flex items-center gap-1 font-medium text-sm hidden sm:flex">
                <ImageIcon className="w-4 h-4" /> {t('PublicGallery')}
              </Link>
              <LanguageSwitcher />
              <Link to="/login" className="bg-primary-100 text-primary-700 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-primary-200 transition-colors">
                {t('Login')}
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8">
        <Outlet context={company} />
      </main>

      <footer className="mt-auto border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>© {new Date().getFullYear()} {company.name}</p>
        <p className="mt-1">
          Powered by <a href="https://www.linkedin.com/in/singhdileep/" target="_blank" rel="noopener noreferrer" className="text-primary-600 font-semibold hover:underline">Dileep Singh</a>
        </p>
      </footer>
    </div>
  );
};
