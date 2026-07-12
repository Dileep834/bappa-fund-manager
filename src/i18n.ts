import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation dictionaries
const resources = {
  en: {
    translation: {
      "Dashboard": "Dashboard",
      "Collect": "Collect Fund",
      "Expenses": "Expenses",
      "Users": "Users",
      "CMS": "CMS",
      "Gallery": "Gallery",
      "Settings": "Settings",
      "LogOut": "Log Out",
      "Language": "Language",
      
      // Dashboard
      "TotalCollection": "Total Collection",
      "TotalExpenses": "Total Expenses",
      "CurrentBalance": "Current Balance",
      "TotalReceipts": "Total Receipts",
      "RecentCollections": "Recent Collections",
      "Cashflow": "Cashflow (Inflows)",
      "Outflows": "Outflows",
      "NotEnoughData": "Not enough data to display chart",
      "NoExpensesChart": "No expenses recorded yet. Record expenses to see chart.",
      
      // Public
      "AboutUs": "About Us",
      "PublicGallery": "Gallery",
      "Login": "Login",
      "SearchByFace": "Search by Face",
      "UploadSelfie": "Upload Selfie",
      
      // Forms
      "Save": "Save",
      "Cancel": "Cancel",
      "Submit": "Submit",
      "Name": "Name",
      "Amount": "Amount",
      "Category": "Category",
      "Date": "Date",
      "Loading": "Loading",
      "Back": "Back to form",
      "Email": "Email",
      "PrintSavePDF": "Print / Save PDF",
      
      // Devotee Form
      "DevoteeForm": "Devotee Form",
      "DevoteeFormDesc": "Record a new donation with detailed devotee tracking",
      "SearchDevotee": "Search Devotee by Mobile No.",
      "Search": "Search",
      "DevoteeInfo": "Devotee Information",
      "FirstName": "First Name *",
      "MiddleName": "Middle Name",
      "LastName": "Last Name *",
      "MobileNo": "Mobile Number *",
      "WhatsAppNo": "WhatsApp Number *",
      "SameAsMobile": "Same as Mobile",
      "RoomNo": "Room No.",
      "BuildingName": "Building Name",
      "DetailedAddress": "Detailed Address (Area/Landmark)",
      "DonationDetails": "Donation Details",
      "ReceiptType": "Receipt Type",
      "PaymentMode": "Payment Mode",
      "NotesOptional": "Notes (Optional)",
      "SaveAndGenerateReceipt": "Save & Generate Receipt",

      // Settings
      "SettingsTitle": "Company / Mandal Settings",
      "SettingsSubtitle": "Update your public details for receipts and dashboard.",
      "BasicInfo": "Basic Information",
      "CompanyName": "Company Name",
      "LogoUrl": "Logo URL (Optional)",
      "AddressOptional": "Address (Optional)",
      "SocialMediaLinks": "Social Media Links",
      "ManageCategories": "Manage Expense Categories",
      "NewCategory": "New Category Name",
      "RolePermissions": "Role Permissions",
      "RolePermissionsDesc": "Control which roles can access specific modules.",
      "ViewDashboard": "View Dashboard (Analytics)",
      "ViewRecordExpenses": "View & Record Expenses",
      "SaveAllChanges": "Save All Changes",
      "Treasurer": "Treasurer",
      "Volunteer": "Volunteer",

      // Expenses
      "ExpenseMgmt": "Expense Management",
      "ExpenseMgmtDesc": "Record and track Mandal expenses",
      "RecordExpense": "Record New Expense",
      "AmountRupees": "Amount (₹)",
      "PaidToDesc": "Paid To / Description",
      "SaveExpense": "Save Expense",
      "RecentExpenses": "Recent Expenses",
      "NoExpenses": "No expenses recorded yet."
    }
  },
  mr: {
    translation: {
      "Dashboard": "डॅशबोर्ड",
      "Collect": "निधी गोळा करा",
      "Expenses": "खर्च",
      "Users": "वापरकर्ते",
      "CMS": "माहिती व्यवस्थापन",
      "Gallery": "गॅलरी",
      "Settings": "सेटिंग्ज",
      "LogOut": "बाहेर पडा",
      "Language": "भाषा",

      // Dashboard
      "TotalCollection": "एकूण वर्गणी",
      "TotalExpenses": "एकूण खर्च",
      "CurrentBalance": "सध्याची शिल्लक",
      "TotalReceipts": "एकूण पावत्या",
      "RecentCollections": "नुकतीच जमा झालेली वर्गणी",
      "Cashflow": "निधी प्रवाह (आवक)",
      "Outflows": "जावक",
      "NotEnoughData": "चार्ट प्रदर्शित करण्यासाठी पुरेसा डेटा नाही",
      "NoExpensesChart": "अद्याप कोणताही खर्च नोंदवलेला नाही. चार्ट पाहण्यासाठी खर्चाची नोंद करा.",

      // Public
      "AboutUs": "आमच्याबद्दल",
      "PublicGallery": "गॅलरी",
      "Login": "लॉगिन",
      "SearchByFace": "चेहऱ्याने शोधा",
      "UploadSelfie": "फोटो अपलोड करा",

      // Forms
      "Save": "जतन करा",
      "Cancel": "रद्द करा",
      "Submit": "प्रस्तुत करा",
      "Name": "नाव",
      "Amount": "रक्कम",
      "Category": "श्रेणी",
      "Date": "तारीख",
      "Loading": "लोड होत आहे",
      "Back": "फॉर्मवर परत जा",
      "Email": "ईमेल",
      "PrintSavePDF": "प्रिंट / PDF सेव्ह करा",
      
      // Devotee Form
      "DevoteeForm": "भक्त फॉर्म",
      "DevoteeFormDesc": "भक्तांच्या तपशीलासह नवीन देणगी नोंदवा",
      "SearchDevotee": "मोबाईल नंबरने भक्त शोधा",
      "Search": "शोधा",
      "DevoteeInfo": "भक्ताची माहिती",
      "FirstName": "पहिले नाव *",
      "MiddleName": "मधले नाव",
      "LastName": "आडनाव *",
      "MobileNo": "मोबाईल नंबर *",
      "WhatsAppNo": "WhatsApp नंबर *",
      "SameAsMobile": "मोबाईल नंबरच",
      "RoomNo": "खोली क्र.",
      "BuildingName": "इमारतीचे नाव",
      "DetailedAddress": "सविस्तर पत्ता (परिसर/खूण)",
      "DonationDetails": "देणगीचा तपशील",
      "ReceiptType": "पावतीचा प्रकार",
      "PaymentMode": "पेमेंट पद्धत",
      "NotesOptional": "टीप (पर्यायी)",
      "SaveAndGenerateReceipt": "जतन करा आणि पावती तयार करा",

      // Settings
      "SettingsTitle": "मंडळ सेटिंग्ज",
      "SettingsSubtitle": "पावत्या आणि डॅशबोर्डसाठी तुमचे सार्वजनिक तपशील अपडेट करा.",
      "BasicInfo": "प्राथमिक माहिती",
      "CompanyName": "मंडळाचे नाव",
      "LogoUrl": "लोगो URL (पर्यायी)",
      "AddressOptional": "पत्ता (पर्यायी)",
      "SocialMediaLinks": "सोशल मीडिया लिंक्स",
      "ManageCategories": "खर्च श्रेणी व्यवस्थापित करा",
      "NewCategory": "नवीन श्रेणीचे नाव",
      "RolePermissions": "भूमिका परवानग्या",
      "RolePermissionsDesc": "विशिष्ट मॉड्यूल्समध्ये कोण प्रवेश करू शकतो ते नियंत्रित करा.",
      "ViewDashboard": "डॅशबोर्ड पहा",
      "ViewRecordExpenses": "खर्च पहा आणि नोंदवा",
      "SaveAllChanges": "सर्व बदल जतन करा",
      "Treasurer": "खजिनदार",
      "Volunteer": "स्वयंसेवक",

      // Expenses
      "ExpenseMgmt": "खर्च व्यवस्थापन",
      "ExpenseMgmtDesc": "मंडळाच्या खर्चाची नोंद ठेवा",
      "RecordExpense": "नवीन खर्च नोंदवा",
      "AmountRupees": "रक्कम (₹)",
      "PaidToDesc": "कोणाला दिले / तपशील",
      "SaveExpense": "खर्च जतन करा",
      "RecentExpenses": "अलीकडील खर्च",
      "NoExpenses": "अद्याप कोणताही खर्च नोंदवलेला नाही."
    }
  },
  hi: {
    translation: {
      "Dashboard": "डैशबोर्ड",
      "Collect": "चंदा जमा करें",
      "Expenses": "खर्च",
      "Users": "उपयोगकर्ता",
      "CMS": "सामग्री प्रबंधन",
      "Gallery": "गैलरी",
      "Settings": "सेटिंग्स",
      "LogOut": "लॉग आउट",
      "Language": "भाषा",

      // Dashboard
      "TotalCollection": "कुल चंदा",
      "TotalExpenses": "कुल खर्च",
      "CurrentBalance": "वर्तमान शेष",
      "TotalReceipts": "कुल रसीदें",
      "RecentCollections": "हाल ही में जमा",
      "Cashflow": "नकद प्रवाह (आय)",
      "Outflows": "व्यय",
      "NotEnoughData": "चार्ट प्रदर्शित करने के लिए पर्याप्त डेटा नहीं है",
      "NoExpensesChart": "अभी तक कोई खर्च दर्ज नहीं किया गया है। चार्ट देखने के लिए खर्च दर्ज करें।",

      // Public
      "AboutUs": "हमारे बारे में",
      "PublicGallery": "गैलरी",
      "Login": "लॉगिन",
      "SearchByFace": "चेहरे से खोजें",
      "UploadSelfie": "सेल्फी अपलोड करें",

      // Forms
      "Save": "सहेजें",
      "Cancel": "रद्द करें",
      "Submit": "जमा करें",
      "Name": "नाम",
      "Amount": "रकम",
      "Category": "श्रेणी",
      "Date": "तारीख",
      "Loading": "लोड हो रहा है",
      "Back": "फॉर्म पर वापस जाएं",
      "Email": "ईमेल",
      "PrintSavePDF": "प्रिंट / PDF सहेजें",
      
      // Devotee Form
      "DevoteeForm": "भक्त फॉर्म",
      "DevoteeFormDesc": "भक्तों के विवरण के साथ नया चंदा दर्ज करें",
      "SearchDevotee": "मोबाइल नंबर से भक्त खोजें",
      "Search": "खोजें",
      "DevoteeInfo": "भक्त की जानकारी",
      "FirstName": "पहला नाम *",
      "MiddleName": "मध्य नाम",
      "LastName": "अंतिम नाम *",
      "MobileNo": "मोबाइल नंबर *",
      "WhatsAppNo": "WhatsApp नंबर *",
      "SameAsMobile": "मोबाइल नंबर ही",
      "RoomNo": "कमरा नं.",
      "BuildingName": "इमारत का नाम",
      "DetailedAddress": "विस्तृत पता (इलाका/निशान)",
      "DonationDetails": "चंदा विवरण",
      "ReceiptType": "रसीद का प्रकार",
      "PaymentMode": "भुगतान का तरीका",
      "NotesOptional": "नोट्स (वैकल्पिक)",
      "SaveAndGenerateReceipt": "सहेजें और रसीद उत्पन्न करें",

      // Settings
      "SettingsTitle": "मंडल सेटिंग्स",
      "SettingsSubtitle": "रसीदों और डैशबोर्ड के लिए अपना विवरण अपडेट करें।",
      "BasicInfo": "बुनियादी जानकारी",
      "CompanyName": "मंडल का नाम",
      "LogoUrl": "लोगो URL (वैकल्पिक)",
      "AddressOptional": "पता (वैकल्पिक)",
      "SocialMediaLinks": "सोशल मीडिया लिंक",
      "ManageCategories": "खर्च श्रेणियों का प्रबंधन करें",
      "NewCategory": "नई श्रेणी का नाम",
      "RolePermissions": "भूमिका अनुमतियां",
      "RolePermissionsDesc": "नियंत्रित करें कि विशिष्ट मॉड्यूल तक कौन पहुंच सकता है।",
      "ViewDashboard": "डैशबोर्ड देखें",
      "ViewRecordExpenses": "खर्च देखें और दर्ज करें",
      "SaveAllChanges": "सभी परिवर्तन सहेजें",
      "Treasurer": "खजांची",
      "Volunteer": "स्वयंसेवक",

      // Expenses
      "ExpenseMgmt": "खर्च प्रबंधन",
      "ExpenseMgmtDesc": "मंडल के खर्च को दर्ज करें",
      "RecordExpense": "नया खर्च दर्ज करें",
      "AmountRupees": "रकम (₹)",
      "PaidToDesc": "किसे दिया / विवरण",
      "SaveExpense": "खर्च सहेजें",
      "RecentExpenses": "हाल के खर्च",
      "NoExpenses": "अभी तक कोई खर्च दर्ज नहीं किया गया है।"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
