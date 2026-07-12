import React, { useState } from 'react';
import { store } from '../lib/store';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { UploadCloud, Loader2 } from 'lucide-react';

export const MigrateData: React.FC = () => {
  const [migrating, setMigrating] = useState(false);
  const [status, setStatus] = useState('');

  const handleMigrate = async () => {
    if (!window.confirm('This will upload all your local browser data (from before the Firebase update) into your Firebase cloud database. Continue?')) {
      return;
    }
    
    setMigrating(true);
    setStatus('Migrating companies...');
    
    try {
      // Migrate Companies
      const companies = store.getCompanies();
      for (const comp of companies) {
        await setDoc(doc(db, 'companies', comp.id), comp);
      }

      setStatus('Migrating users...');
      const users = store.getAllUsers();
      for (const u of users) {
        await setDoc(doc(db, 'users', u.id), u);
      }

      setStatus('Migrating collections...');
      // To get all collections we have to bypass store wrapper or use it if it exists. 
      // store.ts saves it in 'ganpati_collections'
      const collectionsStr = localStorage.getItem('ganpati_collections');
      if (collectionsStr) {
        const collections = JSON.parse(collectionsStr);
        for (const col of collections) {
          await setDoc(doc(db, 'collections', col.id), col);
        }
      }

      setStatus('Migrating expenses...');
      const expensesStr = localStorage.getItem('ganpati_expenses');
      if (expensesStr) {
        const expenses = JSON.parse(expensesStr);
        for (const exp of expenses) {
          await setDoc(doc(db, 'expenses', exp.id), exp);
        }
      }

      setStatus('Migration complete!');
      alert('Local data successfully migrated to Firebase!');
    } catch (e: any) {
      console.error(e);
      setStatus('Error: ' + e.message);
      alert('Error migrating data: ' + e.message);
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl mb-6 flex flex-col items-start gap-4">
      <div>
        <h3 className="text-lg font-bold text-blue-900">Found Local Data</h3>
        <p className="text-sm text-blue-700 mt-1">
          You have old data stored in this browser's local storage. Click the button below to migrate this data to your new Firebase Cloud Database so it is not lost.
        </p>
      </div>
      <button 
        onClick={handleMigrate}
        disabled={migrating}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition-colors disabled:opacity-50"
      >
        {migrating ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
        {migrating ? status : 'Migrate Local Data to Cloud'}
      </button>
    </div>
  );
};
