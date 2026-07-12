import type { Collection, Expense, DashboardStats, User, UserStatus, Company, CompanyPermissions } from '../types';

const COMPANIES_KEY = 'ganpati_companies';
const COLLECTIONS_KEY = 'ganpati_collections';
const EXPENSES_KEY = 'ganpati_expenses';
const USERS_KEY = 'ganpati_users';
const CURRENT_USER_KEY = 'ganpati_current_user';
const CATEGORIES_KEY = 'ganpati_categories';
const RECEIPT_TYPES_KEY = 'ganpati_receipt_types';
const PERMISSIONS_KEY = 'ganpati_permissions';

const generateId = () => Math.random().toString(36).substring(2, 9);

// Initialize default Superadmin and seed data
const initializeData = () => {
  const users = localStorage.getItem(USERS_KEY);
  if (!users) {
    const superadmin: User = {
      id: generateId(),
      username: 'superadmin',
      passwordHash: 'super123',
      role: 'Superadmin',
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([superadmin]));
  }

  // Seed "Brasswadicha Raja" demo data
  const companiesStr = localStorage.getItem(COMPANIES_KEY);
  if (companiesStr) {
    let companies: Company[] = JSON.parse(companiesStr);
    let updated = false;
    companies = companies.map(c => {
      if (c.name.toLowerCase().includes('brasswadicha raja') && !c.address) {
        updated = true;
        return {
          ...c,
          address: 'Gaondevi Road, Near Damodar Park, Ghatkopar West, Mumbai, Maharashtra 400086',
          aboutUsText: 'Ekta Mitra Mandal, affectionately known as Brasswadicha Raja, is one of the most prominent and celebrated Ganesh Mandals in Ghatkopar, Mumbai. Renowned for its grand decorations, profound devotion, and iconic Aagman (arrival) processions.',
          facebookUrl: 'https://facebook.com/brasswadicharaja',
          instagramUrl: 'https://instagram.com/brasswadicharaja',
          youtubeUrl: 'https://youtube.com/brasswadicharaja',
          galleryUrls: [
            'https://images.unsplash.com/photo-1567113463300-102a7eb3cb26?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1600057211516-7eb1a251214c?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1598286950296-8575a74e5033?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1629813959146-5f33f6770f14?auto=format&fit=crop&q=80&w=800'
          ]
        };
      }
      return c;
    });
    if (updated) {
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
    }
  }
};
initializeData();

export const store = {
  // --- Auth ---
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  login: (username: string, passwordHash: string): { user?: User; error?: string } => {
    const users = store.getAllUsers();
    const user = users.find(u => u.username === username && u.passwordHash === passwordHash);
    
    if (!user) return { error: 'Invalid username or password' };
    if (user.status === 'Pending') return { error: 'Your account is awaiting Admin approval' };
    if (user.status === 'Rejected') return { error: 'Your account access has been rejected' };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return { user };
  },

  googleLogin: (email: string): { user?: User; error?: string } => {
    const users = store.getAllUsers();
    let user = users.find(u => u.username.toLowerCase() === email.toLowerCase());
    
    if (user) {
      if (user.status === 'Pending') return { error: 'Your account is awaiting Admin approval' };
      if (user.status === 'Rejected') return { error: 'Your account access has been rejected' };
    } else {
      const companies = store.getCompanies();
      const defaultCompany = companies.length > 0 ? companies[0].id : undefined;
      
      user = {
        id: Math.random().toString(36).substring(2, 9),
        username: email,
        passwordHash: 'oauth_managed',
        role: 'Viewer',
        status: 'Active',
        createdAt: new Date().toISOString(),
        companyId: defaultCompany,
        firstName: email.split('@')[0]
      };
      users.push(user);
      localStorage.setItem('ganpati_users', JSON.stringify(users));
    }

    localStorage.setItem('ganpati_current_user', JSON.stringify(user));
    return { user };
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  // --- Companies ---
  getCompanies: (): Company[] => {
    const data = localStorage.getItem(COMPANIES_KEY);
    return data ? JSON.parse(data) : [];
  },

  getCompanyById: (id: string): Company | undefined => {
    return store.getCompanies().find(c => c.id === id);
  },

  addCompany: (name: string): Company => {
    const companies = store.getCompanies();
    const newCompany: Company = {
      id: generateId(),
      name,
      createdAt: new Date().toISOString(),
    };
    companies.push(newCompany);
    localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
    return newCompany;
  },

  updateCompany: (id: string, updates: Partial<Company>) => {
    const companies = store.getCompanies();
    const index = companies.findIndex(c => c.id === id);
    if (index !== -1) {
      companies[index] = { ...companies[index], ...updates };
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
    }
  },

  // --- Users ---
  getAllUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getUsersByCompany: (companyId: string): User[] => {
    return store.getAllUsers().filter(u => u.companyId === companyId);
  },

  addUser: (user: Omit<User, 'id' | 'createdAt'>): User => {
    const users = store.getAllUsers();
    const newUser: User = {
      ...user,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return newUser;
  },

  updateUserStatus: (id: string, status: UserStatus) => {
    const users = store.getAllUsers();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index].status = status;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  updateUserPassword: (id: string, newPasswordHash: string) => {
    const users = store.getAllUsers();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index].passwordHash = newPasswordHash;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  // --- Scoped Data Helpers ---
  _requireCompanyId: (): string => {
    const user = store.getCurrentUser();
    if (!user || !user.companyId) throw new Error("User must belong to a company to perform this action.");
    return user.companyId;
  },

  // --- Permissions ---
  getPermissions: (): CompanyPermissions => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(PERMISSIONS_KEY);
    const all = data ? JSON.parse(data) : {};
    
    // Default permissions if none set
    return all[companyId] || {
      viewDashboard: ['Admin', 'Treasurer'],
      viewExpenses: ['Admin', 'Treasurer'],
    };
  },

  setPermissions: (permissions: CompanyPermissions) => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(PERMISSIONS_KEY);
    const all = data ? JSON.parse(data) : {};
    all[companyId] = permissions;
    localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(all));
  },

  // --- Collections ---
  getCollections: (): Collection[] => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(COLLECTIONS_KEY);
    const allCollections: Collection[] = data ? JSON.parse(data) : [];
    return allCollections.filter(c => c.companyId === companyId);
  },

  addCollection: (collection: Omit<Collection, 'id' | 'companyId' | 'receiptNo' | 'date' | 'status'>): Collection => {
    const companyId = store._requireCompanyId();
    const user = store.getCurrentUser();
    const data = localStorage.getItem(COLLECTIONS_KEY);
    const allCollections: Collection[] = data ? JSON.parse(data) : [];
    
    // Receipt no is scoped to company
    const companyCollections = allCollections.filter(c => c.companyId === companyId);
    
    const newCollection: Collection = {
      ...collection,
      id: generateId(),
      companyId,
      date: new Date().toISOString(),
      receiptNo: companyCollections.length + 101, 
      status: 'active',
      createdBy: user?.username || 'System'
    };
    allCollections.push(newCollection);
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(allCollections));
    return newCollection;
  },

  voidCollection: (id: string, reason: string) => {
    const user = store.getCurrentUser();
    if (!user) return;
    const data = localStorage.getItem(COLLECTIONS_KEY);
    const allCollections: Collection[] = data ? JSON.parse(data) : [];
    const index = allCollections.findIndex(c => c.id === id);
    if (index !== -1) {
      allCollections[index].status = 'voided';
      allCollections[index].voidReason = reason;
      allCollections[index].voidedBy = user.username;
      allCollections[index].voidedAt = new Date().toISOString();
      localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(allCollections));
    }
  },

  searchDevoteeByMobile: (mobileNo: string): Partial<Collection> | null => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(COLLECTIONS_KEY);
    const allCollections: Collection[] = data ? JSON.parse(data) : [];
    const match = allCollections.reverse().find(c => c.companyId === companyId && c.mobileNo === mobileNo);
    return match || null;
  },

  getCollectionById: (id: string): Collection | undefined => {
    return store.getCollections().find(c => c.id === id);
  },

  // --- Categories ---
  getCategories: (): string[] => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(CATEGORIES_KEY);
    const all = data ? JSON.parse(data) : {};
    return all[companyId] || ['Decoration', 'Prasad / Food', 'Idol', 'Electricity', 'Miscellaneous'];
  },

  setCategories: (categories: string[]) => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(CATEGORIES_KEY);
    const all = data ? JSON.parse(data) : {};
    all[companyId] = categories;
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(all));
  },

  // --- Receipt Types ---
  getReceiptTypes: (): string[] => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(RECEIPT_TYPES_KEY);
    const all = data ? JSON.parse(data) : {};
    return all[companyId] || ['Vargani (Donation)', 'Deungi (Gift)', 'Advertisement', 'Sponsorship'];
  },

  setReceiptTypes: (types: string[]) => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(RECEIPT_TYPES_KEY);
    const all = data ? JSON.parse(data) : {};
    all[companyId] = types;
    localStorage.setItem(RECEIPT_TYPES_KEY, JSON.stringify(all));
  },

  // --- Expenses ---
  getExpenses: (): Expense[] => {
    const companyId = store._requireCompanyId();
    const data = localStorage.getItem(EXPENSES_KEY);
    const allExpenses: Expense[] = data ? JSON.parse(data) : [];
    return allExpenses.filter(e => e.companyId === companyId);
  },

  addExpense: (expense: Omit<Expense, 'id' | 'companyId' | 'date'>): Expense => {
    const companyId = store._requireCompanyId();
    const user = store.getCurrentUser();
    const data = localStorage.getItem(EXPENSES_KEY);
    const allExpenses: Expense[] = data ? JSON.parse(data) : [];
    
    const newExpense: Expense = {
      ...expense,
      id: generateId(),
      companyId,
      date: new Date().toISOString(),
      createdBy: user?.username || 'System'
    };
    allExpenses.push(newExpense);
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(allExpenses));
    return newExpense;
  },

  // --- Stats ---
  getDashboardStats: (): DashboardStats => {
    const collections = store.getCollections().filter(c => c.status !== 'voided');
    const expenses = store.getExpenses().filter(e => e.status !== 'voided');

    const totalCollection = collections.reduce((sum, c) => sum + (c.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

    return {
      totalCollection,
      totalExpenses,
      currentBalance: totalCollection - totalExpenses,
      collectionCount: collections.length,
    };
  }
};
