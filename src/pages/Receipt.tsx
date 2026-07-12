import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import type { Collection, Company } from '../types';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Printer, ArrowLeft, Mail, MessageCircle, Smartphone, FileText, Calendar, MapPin, Phone, IndianRupee, Landmark, Tag, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SmsModal } from '../components/SmsModal';
import { QRCodeSVG } from 'qrcode.react';

// Helper to convert numbers to words (Indian Rupee system)
const numberToWords = (num: number): string => {
  const a = ['','One ','Two ','Three ','Four ', 'Five ','Six ','Seven ','Eight ','Nine ','Ten ','Eleven ','Twelve ','Thirteen ','Fourteen ','Fifteen ','Sixteen ','Seventeen ','Eighteen ','Nineteen '];
  const b = ['', '', 'Twenty','Thirty','Forty','Fifty', 'Sixty','Seventy','Eighty','Ninety'];

  const numStr = num.toString();
  if (numStr.length > 9) return 'overflow';
  const n = ('000000000' + numStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (n[1] !== '00') ? (a[Number(n[1])] || b[Number(n[1][0])] + ' ' + a[Number(n[1][1])]) + 'Crore ' : '';
  str += (n[2] !== '00') ? (a[Number(n[2])] || b[Number(n[2][0])] + ' ' + a[Number(n[2][1])]) + 'Lakh ' : '';
  str += (n[3] !== '00') ? (a[Number(n[3])] || b[Number(n[3][0])] + ' ' + a[Number(n[3][1])]) + 'Thousand ' : '';
  str += (n[4] !== '0') ? (a[Number(n[4])] || b[Number(n[4][0])] + ' ' + a[Number(n[4][1])]) + 'Hundred ' : '';
  str += (n[5] !== '00') ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[Number(n[5][0])] + ' ' + a[Number(n[5][1])]) : '';
  return str.trim() ? str.trim() + ' Only' : '';
};

export const Receipt: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<Collection | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        try {
          const colDoc = await getDoc(doc(db, 'collections', id));
          if (colDoc.exists()) {
            const collectionData = { id: colDoc.id, ...colDoc.data() } as Collection;
            setData(collectionData);
            
            if (collectionData.companyId) {
              const compDoc = await getDoc(doc(db, 'companies', collectionData.companyId));
              if (compDoc.exists()) {
                setCompany({ id: compDoc.id, ...compDoc.data() } as Company);
              }
            }
          } else {
            navigate('/');
          }
        } catch (e) {
          console.error(e);
          navigate('/');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchData();
  }, [id, navigate]);

  if (loading) return <div className="p-10 text-center">{t('Loading')}...</div>;
  if (!data || !company) return <div className="p-10 text-center">Receipt not found.</div>;

  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Donation Receipt #${data.receiptNo} - ${company.name}`);
    const body = encodeURIComponent(`Dear ${data.firstName || data.name},\n\nThank you for your generous donation of ₹${data.amount.toLocaleString('en-IN')} by ${data.mode}.\n\nMay Lord Ganesha bless you!\n\nRegards,\n${company.name}`);
    const mailtoLink = `mailto:?subject=${subject}&body=${body}`;
    window.open(mailtoLink, '_self');
  };

  const handleWhatsApp = () => {
    const message = `🙏 Shri Ganeshay Namah 🙏\n\nDear ${data.firstName || data.name},\n\nThank you for your contribution.\n\nReceipt No: ${data.receiptNo}\nAmount: ₹${data.amount.toLocaleString('en-IN')}\nPayment Mode: ${data.mode}\n\nVerify Receipt:\n${window.location.origin}/verify/${data.receiptNo}\n\nRegards,\n${company.name}`;
    const targetMobile = data.whatsappNo || data.mobileNo || (data as any).phone || '';
    
    if (targetMobile) {
      window.open(`https://api.whatsapp.com/send?phone=91${targetMobile}&text=${encodeURIComponent(message)}`, '_blank');
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const handleSendSms = async (mobile: string) => {
    const message = `Dear ${data.firstName || data.name},\nThank you for your contribution.\nAmount: ₹${data.amount}\nReceipt No: ${data.receiptNo}\nVerify: ${window.location.origin}/verify/${data.receiptNo}\n\nRegards,\n${company.name}`;
    
    const response = await fetch('/api/sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile, message })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send SMS');
    }
  };

  const fullName = [data.firstName, data.middleName, data.lastName].filter(Boolean).join(' ') || data.name;
  const fullAddress = [data.roomNo, data.buildingName, data.address].filter(Boolean).join(', ');
  const amountInWords = numberToWords(data.amount);
  const verifyUrl = `${window.location.origin}/verify/${data.receiptNo}`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 px-4 font-sans text-slate-800">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap');
        .font-signature { font-family: 'Dancing Script', cursive; }
      `}</style>

      <div className="max-w-4xl mx-auto mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 no-print">
        <Link to="/collection" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium transition-colors whitespace-nowrap shrink-0">
          <ArrowLeft className="w-4 h-4" /> {t('Back')}
        </Link>
        <div className="grid grid-cols-2 gap-3 w-full sm:flex sm:flex-wrap sm:w-auto sm:justify-end">
          <button onClick={handleWhatsApp} className="flex justify-center items-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-xl hover:bg-[#128C7E] transition-colors shadow-sm font-semibold col-span-1">
            <MessageCircle className="w-4 h-4 shrink-0" /> <span className="truncate">WhatsApp</span>
          </button>
          <button onClick={() => setIsSmsModalOpen(true)} className="flex justify-center items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm font-semibold col-span-1">
            <Smartphone className="w-4 h-4 shrink-0" /> <span className="truncate">SMS</span>
          </button>
          <button onClick={handleEmail} className="flex justify-center items-center gap-2 bg-white text-slate-700 border border-slate-200 px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-colors shadow-sm font-semibold hidden sm:flex">
            <Mail className="w-4 h-4" /> {t('Email')}
          </button>
          <button onClick={handlePrint} className="flex justify-center items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-xl hover:bg-slate-800 transition-colors shadow-sm font-semibold col-span-2 sm:col-auto">
            <Printer className="w-4 h-4 shrink-0" /> <span className="truncate">{t('PrintSavePDF')}</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto bg-white rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] print-only overflow-hidden border border-slate-100">
        <div className="p-8 md:p-12 relative bg-white">
          <div className="absolute top-8 left-8 right-8 h-0.5 bg-orange-200 rounded-full"></div>
          
          <div className="flex flex-col md:flex-row justify-between items-center mt-6 mb-8 gap-6 md:gap-0">
            <div className="w-20 h-20 md:w-24 md:h-24 flex items-center justify-center shrink-0">
              {company.logoUrl ? (
                 <img src={company.logoUrl} alt="Logo" className="max-w-full max-h-full object-contain drop-shadow-md" />
              ) : (
                <div className="text-orange-500 font-bold text-5xl md:text-6xl drop-shadow-md">ॐ</div>
              )}
            </div>
            
            <div className="flex-1 text-center px-2 md:px-4 w-full">
              <div className="text-xs md:text-sm font-bold text-orange-500 tracking-widest mb-2 uppercase">|| Shri Ganeshay Namah ||</div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#1a2b4c] tracking-tight uppercase mb-3 break-words">
                {company.name}
              </h1>
              <div className="inline-block bg-[#d48227] text-white px-6 md:px-8 py-1.5 md:py-2 rounded-full font-bold tracking-widest uppercase text-xs md:text-sm shadow-md border-2 border-white outline outline-2 outline-orange-200">
                Donation Receipt
              </div>
            </div>

            <div className="hidden md:flex w-24 h-24 items-center justify-center shrink-0">
              <div className="w-20 h-20 rounded-full border-2 border-orange-200 flex flex-col items-center justify-center text-orange-500 bg-orange-50/30">
                <div className="text-2xl font-bold">ॐ</div>
                <div className="text-[8px] font-bold tracking-widest mt-1">RAJA</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 bg-slate-50/50">
              <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Receipt No.</div>
                <div className="text-lg font-black text-slate-800">#{data.receiptNo}</div>
              </div>
            </div>
            <div className="flex-1 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 bg-slate-50/50">
              <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Date</div>
                <div className="text-lg font-black text-slate-800 uppercase">
                  {new Date(data.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#f8f9fa] rounded-3xl p-6 md:p-8 border border-slate-100 mb-8">
            <div className="mb-8">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Received with thanks from</div>
              <div className="text-2xl md:text-3xl font-black text-[#1a2b4c] uppercase">{fullName}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
              <div className="flex items-start gap-4">
                <div className="bg-slate-200/60 p-2 rounded-full text-slate-600 mt-1"><MapPin className="w-5 h-5" /></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Address / Room No.</div>
                  <div className="text-sm font-bold text-slate-800 uppercase leading-snug">{fullAddress || '-'}</div>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-slate-200/60 p-2 rounded-full text-slate-600 mt-1"><Phone className="w-5 h-5" /></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Mobile Number</div>
                  <div className="text-sm font-bold text-slate-800 uppercase">{data.mobileNo || (data as any).phone || '-'}</div>
                </div>
              </div>

              <div className="flex items-start gap-4 md:col-span-2">
                <div className="bg-emerald-100 p-2 rounded-full text-emerald-600 mt-1"><IndianRupee className="w-5 h-5" /></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">The Sum of Rupees</div>
                  <div className="text-sm font-bold text-slate-800 uppercase">{amountInWords}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-slate-200/60 p-2 rounded-full text-slate-600 mt-1"><Landmark className="w-5 h-5" /></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Payment Mode</div>
                  <div className="text-sm font-bold text-slate-800 uppercase">{data.mode}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-slate-200/60 p-2 rounded-full text-slate-600 mt-1"><Tag className="w-5 h-5" /></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">For (Purpose)</div>
                  <div className="text-sm font-bold text-slate-800 uppercase">{data.receiptType || 'Donation'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="bg-[#eafaf1] rounded-2xl p-6 flex flex-col items-center justify-center min-w-[240px] border border-emerald-100/50">
              <div className="text-xs font-bold text-emerald-700 uppercase tracking-widest mb-2">Total Amount</div>
              <div className="text-4xl font-black text-[#107040]">
                ₹ {data.amount.toLocaleString('en-IN')}/-
              </div>
            </div>

            <div className="flex flex-col items-center border border-slate-200 rounded-2xl p-3 bg-white shadow-sm">
              <QRCodeSVG value={verifyUrl} size={90} level="H" className="mb-2" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Scan to Verify</span>
            </div>

            <div className="flex flex-col items-center min-w-[200px] pt-4">
              <div className="h-16 flex items-end justify-center mb-1">
                <span className="font-signature text-4xl text-blue-900 transform -rotate-6">{data.createdBy || 'Authorised'}</span>
              </div>
              <div className="w-48 border-b border-dashed border-slate-300 mb-2"></div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">Authorized Signatory</span>
              {data.createdBy && <span className="text-[10px] text-slate-400 mt-1">Generated by {data.createdBy}</span>}
            </div>
          </div>

          <div className="bg-[#f0f9f4] border border-emerald-100 rounded-xl p-3 flex items-center justify-center gap-2 text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-xs font-semibold">This is a computer generated receipt and does not require a physical signature.</span>
          </div>

          {data.status === 'voided' && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[2px] z-50 rounded-[32px]">
              <div className="border-[6px] border-red-500 text-red-500 text-6xl font-black uppercase tracking-[0.2em] px-12 py-6 transform -rotate-[15deg] opacity-80 font-sans rounded-xl shadow-2xl">
                CANCELLED
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-6 flex justify-between items-end text-slate-500 no-print-override">
        <div>
          <div className="text-xs font-bold text-slate-600 mb-1">Thank you for your generous contribution.</div>
          <div className="text-[10px] italic">Your support helps us in making our celebrations grand.</div>
        </div>
        <div className="text-right">
          <div className="text-xs mb-1">Powered by <span className="font-bold text-emerald-600">Dileep Singh</span></div>
          <div className="text-[10px]">© 2026 Bappa Fund Manager</div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .no-print-override { display: flex !important; }
          .print-only { box-shadow: none !important; border: none !important; }
        }
      `}</style>

      <SmsModal 
        isOpen={isSmsModalOpen} 
        onClose={() => setIsSmsModalOpen(false)} 
        defaultMobile={data.mobileNo || (data as any).phone || ''}
        onSend={handleSendSms}
      />
    </div>
  );
};
