import React, { useState, useEffect } from 'react';
import { Save, Plus, X, Image as ImageIcon, ExternalLink, Loader2 } from 'lucide-react';
import type { Company } from '../types';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export const GalleryManager: React.FC = () => {
  const [company, setCompany] = useState<Company | null>(null);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState('');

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
            setGalleryUrls(comp.galleryUrls || []);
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

  const handleSave = async () => {
    if (company) {
      setSaving(true);
      try {
        await updateDoc(doc(db, 'companies', company.id), { galleryUrls });
        alert('Gallery updated successfully!');
      } catch (e) {
        console.error(e);
        alert('Failed to update gallery');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleAddUrl = () => {
    if (newUrl.trim() && !galleryUrls.includes(newUrl.trim())) {
      setGalleryUrls([...galleryUrls, newUrl.trim()]);
      setNewUrl('');
    }
  };

  const handleRemoveUrl = (url: string) => {
    setGalleryUrls(galleryUrls.filter(u => u !== url));
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!company) return <div>Company not found.</div>;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-6">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Gallery Manager</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Manage public photo albums using Image URLs.</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Gallery'}
            </button>
            <Link 
              to={`/public/${company.id}/gallery`} 
              target="_blank"
              className="flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-xl font-semibold text-sm hover:bg-primary-200 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              View Public
            </Link>
          </div>
        </div>

        <div className="p-6">
          <div className="bg-primary-50 border border-primary-200 p-4 rounded-xl mb-6">
            <p className="text-sm text-primary-800 font-medium">
              <strong>Storage Note:</strong> To keep this MVP fast and lightweight, we do not host actual image files. Please upload your photos to a public service (like Imgur, Google Drive, or Facebook) and paste the direct Image URLs below.
            </p>
          </div>

          <div className="flex gap-2 mb-8">
            <input 
              type="url" 
              placeholder="https://example.com/photo.jpg"
              className="flex-1 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
              value={newUrl}
              onChange={e => setNewUrl(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
            />
            <button 
              type="button"
              onClick={handleAddUrl}
              className="bg-slate-800 text-white px-6 rounded-xl hover:bg-slate-900 transition-colors flex items-center gap-2 font-semibold"
            >
              <Plus className="w-5 h-5" />
              Add Photo
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {galleryUrls.map((url, index) => (
              <div key={index} className="relative group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-800">
                <img 
                  src={url} 
                  alt={`Gallery item ${index}`} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/400?text=Invalid+Image+URL';
                  }}
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={() => handleRemoveUrl(url)}
                    className="bg-rose-500 text-white p-2 rounded-full hover:bg-rose-600 shadow-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
            
            {galleryUrls.length === 0 && (
              <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
                <p>No photos added yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
