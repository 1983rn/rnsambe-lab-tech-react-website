// School Database Service for RN_LAB_TECH Platform
import { Application, Subscription } from '../types';

export interface SchoolSubscription {
  id: string;
  productId: string;
  status: 'Pending' | 'Approved' | 'Locked';
  subscriptionDate: string;
  subscriptionFee: number;
  currency: string;
  billingCycle: 'Monthly' | 'Termly' | 'Annually';
  lastUpdated?: string;
  metadata?: {
    approvedBy?: string;
    approvedAt?: string;
    notes?: string;
  };
}

export interface SchoolAccount {
  id: string;
  username: string;
  password: string;
  schoolName: string;
  status: 'Pending' | 'Approved' | 'Locked';
  registrationDate: string;
  lastLogin?: string;
  approvedDate?: string;
  deletedAt?: string;  // Track when the school was marked as deleted
  subscriptions?: SchoolSubscription[];
  metadata?: {
    createdBy?: string;
    registrationIP?: string;
    userAgent?: string;
    lastUpdated?: string;
    notes?: string;
    [key: string]: any; // Allow additional metadata properties
  };
  [key: string]: any; // Allow additional properties for backward compatibility
}

class SchoolDatabase {
  private readonly DB_KEY = 'rn_lab_tech_schools_db';

  constructor() {
    // Initialize the database if it doesn't exist
    if (!localStorage.getItem(this.DB_KEY)) {
      this.initializeDB();
    }
  }

  // Initialize database with empty structure
  private initializeDB(): SchoolAccount[] {
    const emptyDB: SchoolAccount[] = [];
    
    // Add NANJATI school with approved status
    const nanjatiSchool: SchoolAccount = {
      id: 'school_nanjati_1',
      username: 'NANJATICDSS',
      password: '1994',
      schoolName: 'NANJATI COMMUNITY DAY SECONDARY SCHOOL',
      status: 'Approved',
      registrationDate: '2025-01-01',
      approvedDate: '2025-01-01',
      subscriptions: []
    };
    
    emptyDB.push(nanjatiSchool);
    
    try {
      localStorage.setItem(this.DB_KEY, JSON.stringify(emptyDB));
      console.log('School database initialized with NANJATI school');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw new Error('Failed to initialize school database. Please check browser storage permissions.');
    }
    return emptyDB;
  }

  // Get all schools from database
  getAllSchools(includeDeleted: boolean = false): SchoolAccount[] {
    const schoolsJson = localStorage.getItem(this.DB_KEY);
    const allSchools = schoolsJson ? JSON.parse(schoolsJson) : [];
    
    if (includeDeleted) {
      return allSchools;
    }
    
    // Filter out soft-deleted and locked schools
    return allSchools.filter((school: SchoolAccount) => 
      !school.deletedAt && school.status !== 'Locked'
    );
  }

  // Get only deleted/locked schools
  getDeletedSchools(): SchoolAccount[] {
    const allSchools = this.getAllSchools(true);
    return allSchools.filter(school => school.deletedAt || school.status === 'Locked');
  }

  // Save schools to database with validation
  private saveSchools(schools: SchoolAccount[]): void {
    if (!Array.isArray(schools)) {
      throw new Error('Invalid school data format');
    }

    // Create a backup before saving
    this.backupDatabase();

    try {
      // Get database statistics
      const stats = this.getStats();

      // Add metadata
      const schoolsWithMetadata = schools.map(school => ({
        ...school,
        metadata: {
          ...school.metadata,
          lastUpdated: new Date().toISOString()
        }
      }));

      localStorage.setItem(this.DB_KEY, JSON.stringify(schoolsWithMetadata));
      console.log(`Successfully saved ${schools.length} schools to database`);
    } catch (error) {
      console.error('Error saving schools to database:', error);
      throw new Error('Failed to save school data. Please try again.');
    }
  }

  // Add a new school to the database
  addSchool(schoolData: {
    username: string;
    password: string;
    schoolName: string;
    status?: 'Pending' | 'Approved' | 'Locked';
    registrationDate?: string;
    metadata?: {
      createdBy?: string;
      registrationIP?: string;
      userAgent?: string;
      lastUpdated?: string;
      notes?: string;
    };
  }): SchoolAccount {
    const schools = this.getAllSchools();
    
    // Check if username already exists
    if (schools.some(school => school.username === schoolData.username)) {
      throw new Error('Username already exists');
    }

    const newSchool: SchoolAccount = {
      id: `school_${Date.now()}`,
      username: schoolData.username,
      password: schoolData.password, // In a real app, this should be hashed
      schoolName: schoolData.schoolName,
      status: schoolData.status || 'Pending',
      registrationDate: schoolData.registrationDate || new Date().toISOString(),
      subscriptions: [],
      metadata: schoolData.metadata
    };
    
    // Ensure metadata has at least a lastUpdated timestamp
    if (!newSchool.metadata) {
      newSchool.metadata = {};
    }
    newSchool.metadata.lastUpdated = new Date().toISOString();

    schools.push(newSchool);
    this.saveSchools(schools);
    console.log('Added new school:', newSchool);
    return newSchool;
  }

  // Find school by username
  findSchoolByUsername(username: string): SchoolAccount | undefined {
    const schools = this.getAllSchools(true);
    return schools.find(school => school.username === username);
  }

  // Add or update subscription for a school by username
  addOrUpdateSubscription(username: string, subscription: SchoolSubscription): void {
    const schools = this.getAllSchools(true);
    const schoolIndex = schools.findIndex(s => s.username === username);
    if (schoolIndex === -1) {
      throw new Error(`School with username ${username} not found`);
    }
    
    const school = schools[schoolIndex];
    if (!school.subscriptions) {
      school.subscriptions = [];
    }
    
    const subIndex = school.subscriptions.findIndex(s => s.id === subscription.id);
    
    if (subIndex === -1) {
      school.subscriptions.push(subscription);
    } else {
      school.subscriptions[subIndex] = subscription;
    }
    
    this.saveSchools(schools);
  }

  // Update school status by username
  // Get database statistics
  getStats() {
    const schools = this.getAllSchools(true);
    const totalSchools = schools.length;
    const activeSchools = schools.filter(s => s.status === 'Approved' && !s.deletedAt).length;
    const pendingSchools = schools.filter(s => s.status === 'Pending').length;
    const lockedSchools = schools.filter(s => s.status === 'Locked').length;
    
    const totalSubscriptions = schools.reduce(
      (total, school) => total + (school.subscriptions?.length || 0),
      0
    );
    
    const activeSubscriptions = schools.reduce(
      (total, school) =>
        total + (school.subscriptions?.filter(
          sub => sub.status === 'Approved'  // Only check for 'Approved' status as per the type definition
        ).length || 0),
      0
    );

    return {
      totalSchools,
      activeSchools,
      pendingSchools,
      lockedSchools,
      totalSubscriptions,
      activeSubscriptions,
      averageSubscriptionsPerSchool: totalSchools > 0 ? totalSubscriptions / totalSchools : 0,
      lastUpdated: new Date().toISOString()
    };
  }

  updateSchoolStatus(username: string, status: 'Pending' | 'Approved' | 'Locked'): boolean {
    const schools = this.getAllSchools(true);
    const schoolIndex = schools.findIndex(s => s.username === username);
    
    if (schoolIndex === -1) {
      console.log('School not found for status update:', username);
      return false;
    }
    
    const school = schools[schoolIndex];
    school.status = status;
    
    if (status === 'Approved' && !school.approvedDate) {
      school.approvedDate = new Date().toISOString();
    }
    
    this.saveSchools(schools);
    return true;
  }

  // Find school by ID
  findSchoolById(id: string): SchoolAccount | null {
    const schools = this.getAllSchools();
    return schools.find(school => school.id === id) || null;
  }

  // Get schools by status
  getSchoolsByStatus(status: 'Pending' | 'Approved' | 'Locked'): SchoolAccount[] {
    const schools = this.getAllSchools();
    return schools.filter(school => school.status === status);
  }

  updateLastLogin(username: string): boolean {
    const schools = this.getAllSchools();
    const schoolIndex = schools.findIndex(school => school.username === username);
    
    if (schoolIndex === -1) {
      console.log('School not found for updating last login:', username);
      return false;
    }

    schools[schoolIndex].lastLogin = new Date().toISOString();
    this.saveSchools(schools);
    console.log(`Updated last login for school: ${username}`);
    return true;
  }

  // Add a subscription to a school
  addSubscription(username: string, subscription: Omit<SchoolSubscription, 'id'>): boolean {
    const schools = this.getAllSchools();
    const schoolIndex = schools.findIndex(school => school.username === username);
    
    if (schoolIndex === -1) {
      console.log('School not found for subscription:', username);
      return false;
    }

    const school = schools[schoolIndex];
    // Ensure subscriptions array exists
    if (!school.subscriptions) {
      school.subscriptions = [];
    }

    const newSubscription: SchoolSubscription = {
      ...subscription,
      id: Date.now().toString(),
      status: subscription.status || 'Pending' as const,
      lastUpdated: new Date().toISOString(),
      // Ensure all required fields have default values
      productId: subscription.productId || '',
      subscriptionDate: subscription.subscriptionDate || new Date().toISOString().split('T')[0],
      subscriptionFee: subscription.subscriptionFee || 0,
      currency: subscription.currency || 'MWK',
      billingCycle: subscription.billingCycle || 'Monthly',
      metadata: subscription.metadata || {}
    };
    
    school.subscriptions.push(newSubscription);
    this.saveSchools(schools);
    console.log(`Added subscription to school ${username}:`, newSubscription);
    return true;
  }

  // Get school subscriptions with latest application fees
  getSchoolSubscriptions(username: string): SchoolSubscription[] {
    const school = this.findSchoolByUsername(username);
    if (!school?.subscriptions?.length) {
      return [];
    }
    
    // Get the latest applications data to ensure we have current fees
    const applications: Application[] = JSON.parse(localStorage.getItem('applications') || '[]');
    
    return school.subscriptions.map(sub => {
      // Find the current application to get the latest fee
      const currentApp = applications.find(app => app.id === sub.productId);
      
      // Create a new subscription object with all required fields
      const subscription: SchoolSubscription = {
        ...sub,
        // Ensure all required fields have values
        id: sub.id || Date.now().toString(),
        productId: sub.productId || '',
        subscriptionDate: sub.subscriptionDate || new Date().toISOString().split('T')[0],
        subscriptionFee: currentApp?.subscriptionFee ?? sub.subscriptionFee ?? 0,
        currency: currentApp?.currency ?? sub.currency ?? 'MWK',
        billingCycle: (currentApp?.billingCycle as 'Monthly' | 'Termly' | 'Annually') ?? sub.billingCycle ?? 'Monthly',
        status: (sub.status as 'Pending' | 'Approved' | 'Locked') || 'Pending',
        lastUpdated: sub.lastUpdated || new Date().toISOString(),
        metadata: sub.metadata || {}
      };
      
      return subscription;
    });
  }

  // Get school subscriptions with safe access
  private getSafeSubscriptions(school: SchoolAccount): SchoolSubscription[] {
    return Array.isArray(school.subscriptions) ? school.subscriptions : [];
  }

  // Update subscription status
  updateSubscriptionStatus(username: string, subscriptionId: string, status: 'Pending' | 'Approved' | 'Locked'): boolean {
    const schools = this.getAllSchools();
    const schoolIndex = schools.findIndex(school => school.username === username);
    
    if (schoolIndex === -1) {
      console.log('School not found for subscription update:', username);
      return false;
    }

    const school = schools[schoolIndex];
    const subscriptions = this.getSafeSubscriptions(school);
    
    const subIndex = subscriptions.findIndex(sub => sub.id === subscriptionId);
    if (subIndex === -1) {
      console.log('Subscription not found:', subscriptionId);
      return false;
    }

    // Create a new subscriptions array with the updated subscription
    const updatedSubscriptions = [...subscriptions];
    updatedSubscriptions[subIndex] = {
      ...updatedSubscriptions[subIndex],
      status,
      lastUpdated: new Date().toISOString()
    };

    // Update the school with the new subscriptions array
    schools[schoolIndex] = {
      ...school,
      subscriptions: updatedSubscriptions
    };

    this.saveSchools(schools);
    console.log(`Subscription ${subscriptionId} status updated to ${status} for ${username}`);
    return true;
  }

  // Delete school (soft delete)
  deleteSchool(username: string): boolean {
    const schools = this.getAllSchools(true); // Get all schools including deleted ones
    const schoolIndex = schools.findIndex(school => school.username === username);

    if (schoolIndex === -1) {
      console.log('School not found for deletion:', username);
      return false;
    }

    // Mark as deleted and lock the account
    schools[schoolIndex].status = 'Locked';
    schools[schoolIndex].deletedAt = new Date().toISOString();

    // Save the changes
    localStorage.setItem(this.DB_KEY, JSON.stringify(schools));
    console.log('School marked as deleted:', username);
    
    // Trigger storage event to update UI in other tabs
    window.dispatchEvent(new StorageEvent('storage', {
      key: this.DB_KEY,
      newValue: JSON.stringify(schools)
    }));
    
    return true;
  }

  // Get all active schools (not deleted or locked)
  getActiveSchools(): SchoolAccount[] {
    return this.getAllSchools(false);
  }

  // Update existing subscriptions when product prices change
  updateSubscriptionsForProduct(
    productId: string, 
    updates: { 
      subscriptionFee: number; 
      currency?: string; 
      billingCycle?: 'Monthly' | 'Termly' | 'Annually' 
    }
  ): boolean {
    const schools = this.getAllSchools();
    let updated = false;

    schools.forEach(school => {
      if (!school.subscriptions) {
        school.subscriptions = [];
      }
      
      school.subscriptions = school.subscriptions.map(sub => {
        if (sub.productId === productId) {
          updated = true;
          return {
            ...sub,
            subscriptionFee: updates.subscriptionFee,
            currency: updates.currency || sub.currency,
            billingCycle: updates.billingCycle || sub.billingCycle,
            lastUpdated: new Date().toISOString()
          } as SchoolSubscription;
        }
        return sub;
      });
    });

    if (updated) {
      this.saveSchools(schools);
      console.log(`Updated all subscriptions for product ${productId}`);
    }

    return updated;
  }

  // Get database statistics
  getSubscriptionMetrics(): {
    totalSchools: number;
    totalSubscriptions: number;
    activeSubscriptions: number;
    pendingSubscriptions: number;
    lockedSubscriptions: number;
  } {
    const schools = this.getAllSchools();
    let totalSubscriptions = 0;
    let activeSubscriptions = 0;
    let pendingSubscriptions = 0;
    let lockedSubscriptions = 0;

    schools.forEach(school => {
      const subscriptions = this.getSafeSubscriptions(school);
      totalSubscriptions += subscriptions.length;
      
      subscriptions.forEach(sub => {
        if (sub.status === 'Approved') activeSubscriptions++;
        else if (sub.status === 'Pending') pendingSubscriptions++;
        else if (sub.status === 'Locked') lockedSubscriptions++;
      });
    });
    
    return {
      totalSchools: schools.length,
      totalSubscriptions,
      activeSubscriptions,
      pendingSubscriptions,
      lockedSubscriptions
    };
  }

  // Clear all data (for development/testing)
  clearAllData(): boolean {
    try {
      localStorage.removeItem(this.DB_KEY);
      console.log('School database cleared');
      return true;
    } catch (error) {
      console.error('Failed to clear database:', error);
      return false;
    }
  }

  // Backup current database before any destructive operation
  private backupDatabase(): void {
    try {
      const currentData = localStorage.getItem(this.DB_KEY);
      if (currentData) {
        localStorage.setItem(`${this.DB_KEY}_backup_${Date.now()}`, currentData);
      }
    } catch (error) {
      console.error('Failed to create database backup:', error);
    }
  }

  // Export data (for backup)
  exportData(): string {
    const schools = this.getAllSchools();
    return JSON.stringify(schools, null, 2);
  }

  // Import data (for restore)
  importData(jsonData: string): boolean {
    try {
      const schools = JSON.parse(jsonData);
      if (Array.isArray(schools)) {
        this.saveSchools(schools);
        console.log('Data imported successfully:', schools.length, 'schools');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}

export const schoolDB = new SchoolDatabase();