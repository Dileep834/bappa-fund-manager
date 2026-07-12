import React from 'react';
import { useOutletContext } from 'react-router-dom';
import type { Company } from '../../types';

export const AboutUs: React.FC = () => {
  const company = useOutletContext<Company>();

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-4">About {company.name}</h1>
        {company.address && (
          <p className="text-slate-500 dark:text-slate-400 font-medium mb-6">{company.address}</p>
        )}

        <div className="flex justify-center gap-4">
          {company.facebookUrl && (
            <a href={company.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-50 dark:bg-slate-800 text-[#1877F2] rounded-full hover:bg-[#1877F2] hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.77 7.46H14.5v-1.9c0-.9.6-1.1 1-1.1h3V.5h-4.33C10.24.5 9.5 3.44 9.5 5.32v2.15h-3v4h3v12h5v-12h3.85l.42-4z"/></svg>
            </a>
          )}
          {company.instagramUrl && (
            <a href={company.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-50 dark:bg-slate-800 text-[#E4405F] rounded-full hover:bg-[#E4405F] hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85s.01-3.58.07-4.85c.15-3.23 1.66-4.77 4.92-4.92C8.42 2.17 8.8 2.16 12 2.16zm0-2.16C8.74 0 8.33.01 7.05.07c-4.26.19-6.78 2.71-6.97 6.98C.01 8.33 0 8.74 0 12s.01 3.67.08 4.95c.19 4.27 2.71 6.79 6.97 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.27-.19 6.79-2.71 6.98-6.98C23.99 15.67 24 15.26 24 12s-.01-3.67-.08-4.95c-.19-4.27-2.71-6.79-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm5.84-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z"/></svg>
            </a>
          )}
          {company.youtubeUrl && (
            <a href={company.youtubeUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-50 dark:bg-slate-800 text-[#FF0000] rounded-full hover:bg-[#FF0000] hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.5 6.2c-.2-1-.9-1.7-1.8-1.9C19.9 4 12 4 12 4s-7.9 0-9.7.3c-.9.2-1.6.9-1.8 1.9C.2 8.1 0 12 0 12s.2 3.9.5 5.8c.2 1 .9 1.7 1.8 1.9 1.8.3 9.7.3 9.7.3s7.9 0 9.7-.3c.9-.2 1.6-.9 1.8-1.9.3-1.9.5-5.8.5-5.8s-.2-3.9-.5-5.8zM9.5 15.5v-7l6.5 3.5-6.5 3.5z"/></svg>
            </a>
          )}
        </div>
      </div>

      <div className="prose prose-slate prose-orange max-w-none">
        {company.aboutUsText ? (
          <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-200 leading-relaxed text-lg">
            {company.aboutUsText}
          </div>
        ) : (
          <div className="text-center text-slate-400 italic py-10">
            This Mandal has not added an "About Us" section yet. Check back later!
          </div>
        )}
      </div>
    </div>
  );
};
