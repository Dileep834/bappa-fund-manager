import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, HandCoins, Wallet, Users, Settings, LogOut, Image as ImageIcon, Globe } from 'lucide-react';
import { store } from '../lib/store';
import type { Company, User, CompanyPermissions } from '../types';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../lib/useTheme';
import { Moon, Sun, Palette } from 'lucide-react';
import { Logo } from './Logo';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<CompanyPermissions | null>(null);
  const { t, i18n } = useTranslation();
  const { mode, toggleMode, color, setColor } = useTheme();

  useEffect(() => {
    const currentUser = store.getCurrentUser();
    setUser(currentUser);
    if (currentUser?.companyId) {
      setCompany(store.getCompanyById(currentUser.companyId) || null);
      setPermissions(store.getPermissions());
    }
  }, []);

  const handleLogout = () => {
    store.logout();
    navigate('/login');
  };

  const navItems = [
    { name: t('Dashboard'), path: '/', icon: <LayoutDashboard className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin', ...(permissions?.viewDashboard || [])] },
    { name: t('Collect'), path: '/collection', icon: <HandCoins className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin', 'Treasurer', 'Volunteer'] },
    { name: t('Expenses'), path: '/expenses', icon: <Wallet className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin', ...(permissions?.viewExpenses || [])] },
    { name: t('Users'), path: '/users', icon: <Users className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin'] },
    { name: t('CMS'), path: '/cms', icon: <Settings className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin'] },
    { name: t('Gallery'), path: '/gallery-manager', icon: <ImageIcon className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin'] },
    { name: t('Settings'), path: '/settings', icon: <Settings className="w-5 h-5 md:w-5 md:h-5" />, roles: ['Admin'] },
  ];

  const LanguageSwitcher = () => (
    <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1">
      <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
      <select 
        value={i18n.language} 
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="bg-transparent text-slate-700 dark:text-slate-200 text-sm font-semibold focus:outline-none cursor-pointer"
      >
        <option value="en">English</option>
        <option value="mr">मराठी</option>
        <option value="hi">हिंदी</option>
      </select>
    </div>
  );

  const ThemeSwitcher = () => (
    <div className="flex items-center gap-2">
      <button 
        onClick={toggleMode} 
        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
        title="Toggle Dark Mode"
      >
        {mode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>
      
      <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1">
        <Palette className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <select 
          value={color} 
          onChange={(e) => setColor(e.target.value as any)}
          className="bg-transparent text-slate-700 dark:text-slate-200 text-sm font-semibold focus:outline-none cursor-pointer"
        >
          <option value="orange">Orange</option>
          <option value="blue">Blue</option>
          <option value="emerald">Emerald</option>
          <option value="rose">Rose</option>
        </select>
      </div>
    </div>
  );

  const filteredNav = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-800 flex flex-col md:flex-row font-sans overflow-hidden">
      {/* Mobile Header */}
      <header className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 p-4 flex flex-shrink-0 items-center justify-between z-20">
        <div className="flex items-center gap-3">
          {company ? (
            <>
              {company.logoUrl ? (
                <img src={company.logoUrl} alt="Logo" className="h-8 w-8 object-contain rounded-full border border-orange-200" />
              ) : (
                <div className="bg-gradient-to-br from-orange-400 to-orange-600 h-8 w-8 rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0">
                  <span className="font-bold text-lg leading-none mt-0.5">ॐ</span>
                </div>
              )}
              <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 line-clamp-1 leading-tight">{company.name}</h1>
            </>
          ) : (
            <Logo size="sm" className="scale-90 origin-left" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <button onClick={handleLogout} className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="no-print hidden md:flex w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 flex-col flex-shrink-0 h-full overflow-y-auto">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700">
          {company ? (
            <>
              {company.logoUrl ? (
                <img src={company.logoUrl} alt="Logo" className="h-10 w-10 object-contain rounded-full border-2 border-orange-200" />
              ) : (
                <div className="bg-gradient-to-br from-orange-400 to-orange-600 h-10 w-10 rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0">
                  <span className="font-bold text-xl leading-none mt-0.5">ॐ</span>
                </div>
              )}
              <h1 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-tight">{company.name}</h1>
            </>
          ) : (
            <Logo size="sm" />
          )}
        </div>
        
        <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive 
                    ? 'bg-primary-50 text-primary-600 font-semibold' 
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800 font-medium'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{user?.username}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">{user?.role}</p>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-200 rounded-lg transition-colors text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" />
              {t('LogOut')}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="no-print md:hidden flex-shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex justify-around items-center z-20 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] overflow-x-auto">
        {filteredNav.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 p-2 flex-1 min-w-[60px] transition-colors ${
                isActive 
                  ? 'text-primary-600' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100'
              }`}
            >
              <div className={`${isActive ? 'bg-primary-100 p-1.5 rounded-full' : 'p-1.5'}`}>
                {item.icon}
              </div>
              <span className="text-[10px] font-medium whitespace-nowrap">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full max-w-full h-full overflow-hidden">
        <header className="no-print bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-8 py-4 flex-shrink-0 z-10 hidden md:flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            {filteredNav.find(i => i.path === location.pathname)?.name || 'Fund Manager'}
          </h2>
          <div className="flex gap-4">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <Outlet />
        </div>
        
        <footer className="no-print flex-shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 p-4 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} Bappa Fund Manager | Powered by <a href="https://www.linkedin.com/in/singhdileep/" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700 transition-colors">Dileep Singh</a></p>
        </footer>
      </main>
    </div>
  );
};
