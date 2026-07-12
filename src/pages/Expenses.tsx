import React, { useState, useEffect } from 'react';
import { PlusCircle, Mail, Loader2, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useExpenses, useSettings } from '../hooks/useFirebase';

export const Expenses: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  
  const { expenses, loading: loadingExpenses, add } = useExpenses(currentUser?.companyId);
  const { categories, loading: loadingSettings } = useSettings(currentUser?.companyId);
  const loading = loadingExpenses || loadingSettings;

  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    description: '',
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  useEffect(() => {
    if (!loading && categories.length > 0 && !formData.category) {
      setFormData(prev => ({ ...prev, category: categories[0] }));
    }
  }, [loading, categories, formData.category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;

    await add({
      date: new Date().toISOString(),
      category: formData.category,
      amount: Number(formData.amount),
      description: formData.description,
      companyId: currentUser?.companyId || 'default-company',
      createdBy: currentUser?.username || 'System'
    });

    setFormData({ ...formData, amount: '', description: '' });
  };

  const handleEmailReport = async () => {
    setIsExporting(true);
    setExportSuccess(false);
    
    // Filter last 3 months (90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const recentExpenses = expenses.filter(e => new Date(e.date) >= ninetyDaysAgo);

    try {
      const response = await fetch('/api/export-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses: recentExpenses })
      });

      const data = await response.json();
      if (!response.ok) {
        alert('Failed to send email: ' + data.error + '\n\nMake sure to add GMAIL_USER, GMAIL_PASS, and ADMIN_EMAIL in the .env file in the project root and restart the server.');
      } else {
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 5000);
      }
    } catch (error) {
      alert('Error connecting to server. Is the local Vite server running?');
    } finally {
      setIsExporting(false);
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden h-fit">
        <div className="bg-slate-800 p-6 text-white">
          <h2 className="text-xl font-bold">{t('RecordExpense')}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('Category')}</label>
            <select 
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('AmountRupees')} *</label>
            <input 
              required
              type="number" 
              min="1"
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none font-bold text-rose-600"
              value={formData.amount}
              onChange={e => setFormData({...formData, amount: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('PaidToDesc')} *</label>
            <input 
              required
              type="text" 
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none"
              placeholder="e.g. Flowers and lights"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 rounded-xl mt-4"
          >
            <PlusCircle className="w-5 h-5" />
            {t('SaveExpense')}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-800">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{t('RecentExpenses')}</h3>
            <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-sm font-semibold">
              ₹{expenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()} Total
            </span>
          </div>
          <button 
            onClick={handleEmailReport}
            disabled={isExporting || expenses.length === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm ${exportSuccess ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : exportSuccess ? <CheckCircle className="w-4 h-4" /> : <Mail className="w-4 h-4 text-rose-600" />}
            {isExporting ? 'Sending...' : exportSuccess ? 'Sent Successfully!' : 'Email 3-Month Report (Excel)'}
          </button>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700 flex-1 overflow-y-auto max-h-[600px]">
          {expenses.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">{t('NoExpenses')}</div>
          ) : (
            expenses.map((expense) => (
              <div key={expense.id} className="p-4 px-6 flex justify-between items-center hover:bg-slate-50 dark:bg-slate-800">
                <div className="flex gap-4 items-center">
                  <div className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 p-3 rounded-xl text-sm font-medium hidden sm:block">
                    {expense.category}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">{expense.description}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>{new Date(expense.date).toLocaleDateString()}</span>
                      {expense.createdBy && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                          <span>by {expense.createdBy}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <div className="font-bold text-rose-600 text-lg">
                  - ₹{expense.amount.toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
