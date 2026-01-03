export interface School {
  id: string;
  name: string;
  email: string;
  subscriptionStatus: 'Active' | 'Expired' | 'Approved' | 'Pending' | 'Locked' | 'No Subscriptions';
  subscriptionPlan: string;
  expiryDate: string;
  registeredUsers: number;
  lastActivity: string;
  subscriptionFee?: number;
  currency?: string;
  billingCycle?: string;
  productId?: string | null;
}

export interface Application {
  id: string;
  name: string;
  description: string;
  url: string;
  subscriptionFee: number;
  currency: string;
  billingCycle: 'Monthly' | 'Termly' | 'Annually';
  status: 'Live' | 'Development' | 'Maintenance';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Teacher';
  schoolId: string;
  lastLogin: string;
  isActive: boolean;
}

export interface Subscription {
  id: string;
  schoolId: string;
  applicationId: string;  // Same as productId in SchoolSubscription
  productId?: string;     // Alias for applicationId for compatibility
  status: 'Active' | 'Expired' | 'Pending' | 'Locked' | 'Approved';
  startDate: string;
  expiryDate: string;
  fee: number;
  subscriptionFee?: number; // Alias for fee for compatibility
  currency: string;
  billingCycle: 'Monthly' | 'Termly' | 'Annually';
  subscriptionDate: string;
  lastUpdated?: string;
  metadata?: {
    approvedBy?: string;
    approvedAt?: string;
    notes?: string;
  };
}

export interface UsageStats {
  applicationId: string;
  activeUsers: number;
  totalLogins: number;
  lastActivity: string;
  engagementScore: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'Release' | 'Update' | 'Maintenance';
  publishDate: string;
  isActive: boolean;
}