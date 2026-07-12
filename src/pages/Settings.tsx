import React, { useState, useEffect } from 'react';
import { Save, Plus, X, ShieldAlert, Loader2 } from 'lucide-react';
import type { Company, CompanyPermissions, Role } from '../types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export const Settings: React.FC = () => {
  const { t } = useTranslation();
  const [company, setCompany] = useState<Company | null>(null);
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [address, setAddress] = useState('');
  
  const [facebookUrl, setFacebookUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  
  const [receiptTypes, setReceiptTypes] = useState<string[]>([]);
  const [newReceiptType, setNewReceiptType] = useState('');

  const [permissions, setPermissions] = useState<CompanyPermissions>({
    viewDashboard: ['Admin', 'Treasurer'],
    viewExpenses: ['Admin', 'Treasurer']
  });

  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (currentUser?.companyId) {
        try {
          const compDoc = await getDoc(doc(db, 'companies', currentUser.companyId));
          if (compDoc.exists()) {
            const comp = { id: compDoc.id, ...compDoc.data() } as Company;
            setCompany(comp);
            setName(comp.name);
            setLogoUrl(comp.logoUrl || '');
            setAddress(comp.address || '');
            setFacebookUrl(comp.facebookUrl || '');
            setInstagramUrl(comp.instagramUrl || '');
            setYoutubeUrl(comp.youtubeUrl || '');
            
            setCategories(comp.categories || ['Decoration', 'Prasad', 'Events', 'Logistics', 'Other']);
            setReceiptTypes(comp.receiptTypes || ['Donation', 'Aarti', 'Prasad', 'Other']);
            setPermissions(comp.permissions || {
              viewDashboard: ['Admin', 'Treasurer'],
              viewExpenses: ['Admin', 'Treasurer']
            });
          }
        } catch (error) {
          console.error("Error fetching company data:", error);
        } finally {
          setLoading(false);
        }
      }
    };
    
    fetchCompanyData();
  }, [currentUser?.companyId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (company) {
      setSaving(true);
      try {
        await updateDoc(doc(db, 'companies', company.id), {
          name, 
          logoUrl, 
          address, 
          facebookUrl, 
          instagramUrl, 
          youtubeUrl,
          categories,
          receiptTypes,
          permissions
        });
        alert('Settings updated successfully!');
      } catch (e) {
        console.error(e);
        alert('Failed to update settings');
      } finally {
        setSaving(false);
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

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setCategories(categories.filter(c => c !== cat));
  };

  const handleAddReceiptType = () => {
    if (newReceiptType.trim() && !receiptTypes.includes(newReceiptType.trim())) {
      setReceiptTypes([...receiptTypes, newReceiptType.trim()]);
      setNewReceiptType('');
    }
  };

  const handleRemoveReceiptType = (type: string) => {
    setReceiptTypes(receiptTypes.filter(t => t !== type));
  };

  const togglePermission = (module: 'viewDashboard' | 'viewExpenses', role: Role) => {
    setPermissions(prev => {
      const current = prev[module];
      if (current.includes(role)) {
        return { ...prev, [module]: current.filter(r => r !== role) };
      } else {
        return { ...prev, [module]: [...current, role] };
      }
    });
  };

  if (!company) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-6">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{t('SettingsTitle')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('SettingsSubtitle')}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Basic Details */}
        <div className="space-y-6 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-fit">
          <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-700 pb-2">{t('BasicInfo')}</h3>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">{t('CompanyName')}</label>
            <input 
              required type="text" 
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">{t('LogoUrl')}</label>
            <input 
              type="url" 
              placeholder="https://example.com/logo.png"
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              value={logoUrl}
              onChange={e => setLogoUrl(e.target.value)}
            />
            {logoUrl && (
              <div className="mt-4 p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 inline-block">
                <img src={logoUrl} alt="Logo Preview" className="h-16 object-contain" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">{t('AddressOptional')}</label>
            <textarea 
              rows={3}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none resize-none"
              value={address}
              onChange={e => setAddress(e.target.value)}
            />
          </div>

          <h4 className="font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-700 pb-2 mt-4 pt-4">{t('SocialMediaLinks')}</h4>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Facebook URL</label>
            <input 
              type="url" 
              placeholder="https://facebook.com/your-page"
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              value={facebookUrl}
              onChange={e => setFacebookUrl(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Instagram URL</label>
            <input 
              type="url" 
              placeholder="https://instagram.com/your-profile"
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              value={instagramUrl}
              onChange={e => setInstagramUrl(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">YouTube URL</label>
            <input 
              type="url" 
              placeholder="https://youtube.com/@your-channel"
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              value={youtubeUrl}
              onChange={e => setYoutubeUrl(e.target.value)}
            />
          </div>
        </div>

        {/* Right Column: Configurations */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">{t('ManageCategories')}</h3>
            
            <div className="flex gap-2 mb-4">
              <input 
                type="text" 
                placeholder={t('NewCategory')}
                className="flex-1 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
              />
              <button 
                type="button"
                onClick={handleAddCategory}
                className="bg-slate-800 text-white px-4 rounded-xl hover:bg-slate-900 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <div key={cat} className="flex items-center gap-2 bg-primary-50 text-primary-800 border border-primary-200 px-3 py-1.5 rounded-full text-sm font-medium">
                  {cat}
                  <button type="button" onClick={() => handleRemoveCategory(cat)} className="text-primary-400 hover:text-primary-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">Manage Receipt Types</h3>
            
            <div className="flex gap-2 mb-4">
              <input 
                type="text" 
                placeholder="New Receipt Type"
                className="flex-1 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                value={newReceiptType}
                onChange={e => setNewReceiptType(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddReceiptType();
                  }
                }}
              />
              <button 
                type="button"
                onClick={handleAddReceiptType}
                className="bg-slate-800 text-white px-4 rounded-xl hover:bg-slate-900 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {receiptTypes.map(type => (
                <div key={type} className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-full text-sm font-medium">
                  {type}
                  <button type="button" onClick={() => handleRemoveReceiptType(type)} className="text-emerald-400 hover:text-emerald-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <ShieldAlert className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">{t('RolePermissions')}</h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t('RolePermissionsDesc')}</p>
            
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">{t('ViewDashboard')}</h4>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.viewDashboard.includes('Treasurer')} 
                      onChange={() => togglePermission('viewDashboard', 'Treasurer')}
                      className="rounded text-primary-500" 
                    /> {t('Treasurer')}
                  </label>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.viewDashboard.includes('Volunteer')} 
                      onChange={() => togglePermission('viewDashboard', 'Volunteer')}
                      className="rounded text-primary-500" 
                    /> {t('Volunteer')}
                  </label>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">{t('ViewRecordExpenses')}</h4>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.viewExpenses.includes('Treasurer')} 
                      onChange={() => togglePermission('viewExpenses', 'Treasurer')}
                      className="rounded text-primary-500" 
                    /> {t('Treasurer')}
                  </label>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={permissions.viewExpenses.includes('Volunteer')} 
                      onChange={() => togglePermission('viewExpenses', 'Volunteer')}
                      className="rounded text-primary-500" 
                    /> {t('Volunteer')}
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={saving}
            className="flex-1 sm:flex-none w-full bg-orange-500 hover:bg-orange-600 text-white px-6 py-4 rounded-xl font-semibold shadow-lg shadow-orange-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-lg"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
