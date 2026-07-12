export type PaymentMode = 'Cash' | 'UPI' | 'Bank';

export interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  address?: string;
  createdAt: string;
  aboutUsText?: string;
  galleryUrls?: string[];
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  receiptTypes?: string[];
  categories?: string[];
  permissions?: CompanyPermissions;
}

export interface Collection {
  id: string;
  companyId: string;
  
  // Devotee Details
  name?: string; // Legacy
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNo: string;
  whatsappNo: string;
  roomNo?: string;
  buildingName?: string;
  address: string;

  // Donation Details
  receiptType: string;
  amount: number;
  mode: PaymentMode;
  notes: string;
  date: string; // ISO string
  receiptNo: number;

  // Voiding Support
  status?: 'active' | 'voided';
  voidReason?: string;
  voidedBy?: string;
  voidedAt?: string;
  
  // Tracking
  createdBy?: string;
}

export interface CompanyPermissions {
  viewDashboard: Role[];
  viewExpenses: Role[];
}

export interface Expense {
  id: string;
  companyId: string;
  category: string;
  amount: number;
  description: string;
  date: string; // ISO string
  status?: 'active' | 'voided';
  createdBy?: string;
}

export interface DashboardStats {
  totalCollection: number;
  totalExpenses: number;
  currentBalance: number;
  collectionCount: number;
}

export type Role = 'Superadmin' | 'Admin' | 'Treasurer' | 'Volunteer' | 'Viewer';
export type UserStatus = 'Pending' | 'Active' | 'Rejected';

export interface User {
  id: string;
  username: string;
  passwordHash: string; // MVP only
  role: Role;
  status: UserStatus;
  companyId?: string; // Superadmins don't belong to a specific company
  createdAt: string;
  firstName?: string;
  lastName?: string;
  mobileNo?: string;
  aadharNo?: string;
  address?: string;
}

