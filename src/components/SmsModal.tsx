import React, { useState } from 'react';
import { X, Send, Smartphone } from 'lucide-react';

interface SmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMobile: string;
  onSend: (mobile: string) => Promise<void>;
}

export const SmsModal: React.FC<SmsModalProps> = ({ isOpen, onClose, defaultMobile, onSend }) => {
  const [mobile, setMobile] = useState(defaultMobile);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('idle');
    try {
      await onSend(mobile);
      setStatus('success');
      setTimeout(() => {
        onClose();
        setStatus('idle');
      }, 2000);
    } catch (err) {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <Smartphone className="w-5 h-5 text-primary-500" />
            Send SMS Alert
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Recipient Mobile Number</label>
            <div className="flex">
              <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500">
                +91
              </span>
              <input 
                type="tel" 
                required
                className="flex-1 p-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-r-xl focus:ring-2 focus:ring-primary-500 outline-none"
                value={mobile}
                onChange={e => setMobile(e.target.value)}
              />
            </div>
          </div>

          {status === 'success' && (
            <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-200">
              SMS sent successfully!
            </div>
          )}
          {status === 'error' && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-200">
              Failed to send SMS. Please try again.
            </div>
          )}

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-70"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Sending...' : 'Send SMS'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
