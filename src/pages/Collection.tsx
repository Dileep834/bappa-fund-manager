import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PaymentMode, Collection } from '../types';
import { Save, Search, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useSettings, useCollections } from '../hooks/useFirebase';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export const CollectionForm: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { receiptTypes, loading: loadingSettings } = useSettings(currentUser?.companyId);
  const { collections, add: addCollection } = useCollections(currentUser?.companyId);
  
  const [searchMobile, setSearchMobile] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    mobileNo: '',
    whatsappNo: '',
    roomNo: '',
    buildingName: '',
    address: '',
    
    receiptType: '',
    amount: '',
    mode: 'Cash' as PaymentMode,
    notes: '',
  });

  useEffect(() => {
    if (!loadingSettings && receiptTypes.length > 0 && !formData.receiptType) {
      setFormData(prev => ({ ...prev, receiptType: receiptTypes[0] }));
    }
  }, [loadingSettings, receiptTypes, formData.receiptType]);

  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchMobile) return;
    setSearching(true);
    
    const q = query(
      collection(db, 'collections'), 
      where('mobileNo', '==', searchMobile),
      limit(1) // we just need the most recent details
    );
    
    try {
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const existing = querySnapshot.docs[0].data() as Collection;
        setFormData(prev => ({
          ...prev,
          firstName: existing.firstName || '',
          middleName: existing.middleName || '',
          lastName: existing.lastName || '',
          mobileNo: existing.mobileNo || '',
          whatsappNo: existing.whatsappNo || '',
          roomNo: existing.roomNo || '',
          buildingName: existing.buildingName || '',
          address: existing.address || '',
        }));
        if (existing.whatsappNo === existing.mobileNo) {
          setSameAsMobile(true);
        }
      } else {
        alert("No devotee found with this mobile number.");
      }
    } catch (e) {
      console.error(e);
      alert("Error searching database.");
    } finally {
      setSearching(false);
    }
  };

  const handleMobileChange = (val: string) => {
    setFormData(prev => ({
      ...prev,
      mobileNo: val,
      whatsappNo: sameAsMobile ? val : prev.whatsappNo
    }));
  };

  const handleSameAsMobileChange = (checked: boolean) => {
    setSameAsMobile(checked);
    if (checked) {
      setFormData(prev => ({ ...prev, whatsappNo: prev.mobileNo }));
    }
  };

  const [, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.amount) return;

    setSubmitting(true);
    try {
      const newCollection = await addCollection({
        receiptNo: collections.length + 1,
        date: new Date().toISOString(),
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        mobileNo: formData.mobileNo,
        whatsappNo: formData.whatsappNo,
        roomNo: formData.roomNo,
        buildingName: formData.buildingName,
        address: formData.address,
        
        receiptType: formData.receiptType,
        amount: Number(formData.amount),
        mode: formData.mode,
        notes: formData.notes,
        status: 'active',
        
        companyId: currentUser?.companyId || 'default-company',
        createdBy: currentUser?.username || 'System'
      });

      navigate(`/receipt/${newCollection.id}`);
    } catch (e) {
      console.error(e);
      alert("Error saving collection.");
      setSubmitting(false);
    }
  };

  if (loadingSettings) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="bg-primary-500 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">{t('DevoteeForm')}</h2>
          <p className="text-primary-100 mt-1">{t('DevoteeFormDesc')}</p>
        </div>
      </div>
      
      <div className="bg-slate-50 dark:bg-slate-800 p-6 border-b border-slate-200 dark:border-slate-700 flex gap-4 items-end">
        <div className="flex-1">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">{t('SearchDevotee')}</label>
          <input 
            type="tel"
            className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
            placeholder=""
            value={searchMobile}
            onChange={e => setSearchMobile(e.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 transition-colors flex items-center gap-2 font-medium disabled:opacity-50"
        >
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {t('Search')}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        
        {/* Devotee Details */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4">{t('DevoteeInfo')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('FirstName')}</label>
              <input required type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('MiddleName')}</label>
              <input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                value={formData.middleName} onChange={e => setFormData({...formData, middleName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('LastName')}</label>
              <input required type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('MobileNo')}</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-500">
                  +91
                </span>
                <input required type="tel" className="flex-1 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-r-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                  value={formData.mobileNo} onChange={e => handleMobileChange(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                {t('WhatsAppNo')}
                <span className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded cursor-pointer" onClick={() => handleSameAsMobileChange(!sameAsMobile)}>
                  <input type="checkbox" checked={sameAsMobile} onChange={e => handleSameAsMobileChange(e.target.checked)} className="mr-1" />
                  {t('SameAsMobile')}
                </span>
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-500">
                  +91
                </span>
                <input required type="tel" disabled={sameAsMobile} className={`flex-1 p-3 border border-slate-200 dark:border-slate-700 rounded-r-xl focus:ring-2 focus:ring-primary-500 outline-none ${sameAsMobile ? 'bg-slate-200 dark:bg-slate-700' : 'bg-slate-50 dark:bg-slate-800'}`}
                  value={formData.whatsappNo} onChange={e => setFormData({...formData, whatsappNo: e.target.value})} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('RoomNo')}</label>
              <input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                value={formData.roomNo} onChange={e => setFormData({...formData, roomNo: e.target.value})} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('BuildingName')}</label>
              <input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                value={formData.buildingName} onChange={e => setFormData({...formData, buildingName: e.target.value})} />
            </div>

            <div className="space-y-2 md:col-span-3">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('DetailedAddress')}</label>
              <textarea className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none resize-none" rows={2}
                value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
          </div>
        </div>

        {/* Donation Details */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4">{t('DonationDetails')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('ReceiptType')}</label>
              <select className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.receiptType} onChange={e => setFormData({...formData, receiptType: e.target.value})}>
                {receiptTypes.map(rt => <option key={rt} value={rt}>{rt}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('PaymentMode')}</label>
              <select className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.mode} onChange={e => setFormData({...formData, mode: e.target.value as PaymentMode})}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank">Bank Transfer</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('AmountRupees')}</label>
              <input required type="number" min="1" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-xl font-bold text-emerald-600" 
                value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>

            <div className="space-y-2 md:col-span-3">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">{t('NotesOptional')}</label>
              <input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" 
                value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
            </div>
          </div>
        </div>

        <button type="submit" className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 rounded-xl transition-colors text-lg mt-4 shadow-sm">
          <Save className="w-5 h-5" />
          {t('SaveAndGenerateReceipt')}
        </button>
      </form>
    </div>
  );
};
