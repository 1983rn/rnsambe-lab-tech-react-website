// Authentication Service for RN_LAB_TECH Platform
import { schoolDB } from './schoolDatabase';

export interface UserCredentials {
  username: string;
  password: string;
  userType: 'developer' | 'school';
  schoolName?: string;
  registrationDate: string;
  status: 'Pending' | 'Approved' | 'Locked';
}

export interface AuthSession {
  username: string;
  userType: 'developer' | 'school';
  schoolName?: string;
  loginTime?: string;
  isAuthenticated: boolean;
  registrationDate?: string;
  status?: 'Pending' | 'Approved' | 'Locked';
}

class AuthService {
  private readonly CREDENTIALS_KEY = 'rn_lab_tech_credentials';
  private readonly SESSION_KEY = 'rn_lab_tech_session';

  // Developer credentials from environment variables
  private readonly DEVELOPER_EMAIL = process.env.REACT_APP_DEVELOPER_EMAIL || 'juniornsambe@yahoo.com';
  private readonly DEVELOPER_PASSWORD = process.env.REACT_APP_DEVELOPER_PASSWORD || 'blessings19831983/';

  constructor() {
    // Always ensure developer credentials exist in any browser
    this.ensureDeveloperCredentials();
  }

  private ensureDeveloperCredentials(): void {
    const existingCredentials = this.getAllCredentials();
    const hasDeveloper = existingCredentials.some(cred => 
      cred.username === this.DEVELOPER_EMAIL && cred.userType === 'developer'
    );
    
    if (!hasDeveloper) {
      this.saveCredentials({
        username: this.DEVELOPER_EMAIL,
        password: this.DEVELOPER_PASSWORD,
        userType: 'developer',
        registrationDate: new Date().toISOString().split('T')[0],
        status: 'Approved'
      });
      console.log('Developer credentials initialized');
    }
  }

  // ===== CREDENTIAL MANAGEMENT =====
  public getAllCredentials(): UserCredentials[] {
    const stored = localStorage.getItem(this.CREDENTIALS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  public saveCredentials(credentials: UserCredentials): void {
    const existing = this.getAllCredentials();
    const updated = existing.filter(cred => cred.username !== credentials.username);
    updated.push(credentials);
    localStorage.setItem(this.CREDENTIALS_KEY, JSON.stringify(updated));
  }

  // ===== SESSION MANAGEMENT =====
  public createSession(sessionData: Omit<AuthSession, 'isAuthenticated'>): void {
    const session: AuthSession = {
      ...sessionData,
      isAuthenticated: true,
      loginTime: sessionData.loginTime || new Date().toISOString()
    };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
  }

  getCurrentSession(): AuthSession | null {
    const stored = localStorage.getItem(this.SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  isAuthenticated(): boolean {
    const session = this.getCurrentSession();
    if (!session?.isAuthenticated) return false;
    
    // Additional check for school accounts
    if (session.userType === 'school') {
      try {
        const school = schoolDB.findSchoolByUsername(session.username);
        return school?.status === 'Approved';
      } catch (error) {
        console.error('Error checking school status:', error);
        return false;
      }
    }
    
    return true;
  }

  getCurrentUserType(): 'developer' | 'school' | null {
    const session = this.getCurrentSession();
    return session?.userType || null;
  }

  // ===== AUTHENTICATION METHODS =====
  validateLogin(username: string, password: string, userType: 'developer' | 'school'): { success: boolean; message: string; userData?: UserCredentials } {
    const credentials = this.getAllCredentials();
    const user = credentials.find(cred => 
      cred.username === username && 
      cred.password === password &&
      cred.userType === userType
    );

    if (!user) {
      return { 
        success: false, 
        message: 'Invalid username or password' 
      };
    }

    if (user.status === 'Locked') {
      return { 
        success: false, 
        message: 'Your account has been locked. Please contact support.' 
      };
    }

    if (user.status === 'Pending') {
      return { 
        success: false, 
        message: 'Your account is pending approval.' 
      };
    }

    return { 
      success: true, 
      message: 'Login successful',
      userData: user
    };
  }

  async login(username: string, password: string): Promise<{ success: boolean; message: string; userData?: UserCredentials }> {
    try {
      // Check if username and password are provided
      if (!username || !password) {
        return {
          success: false,
          message: 'Please enter both username and password.'
        };
      }

      // Check developer login first
      if (username === this.DEVELOPER_EMAIL && password === this.DEVELOPER_PASSWORD) {
        const devCredentials = this.findCredentialsByUsername(username) || {
          username: this.DEVELOPER_EMAIL,
          password: this.DEVELOPER_PASSWORD,
          userType: 'developer',
          registrationDate: new Date().toISOString().split('T')[0],
          status: 'Approved' as const
        };
        
        this.createSession({
          username: devCredentials.username,
          userType: 'developer',
          registrationDate: devCredentials.registrationDate,
          status: 'Approved'
        });

        return {
          success: true,
          message: 'Developer login successful',
          userData: devCredentials
        };
      }

      // Check school login
      const credentials = this.getAllCredentials();
      const user = credentials.find(cred => cred.username === username && cred.password === password);
      
      if (!user) {
        return { 
          success: false, 
          message: 'Invalid username or password' 
        };
      }

      if (user.status === 'Locked') {
        return { 
          success: false, 
          message: 'Your account has been locked. Please contact support.' 
        };
      }

      if (user.status === 'Pending') {
        return { 
          success: false, 
          message: 'Your account is pending approval.' 
        };
      }

      // Create and store session for school user
      this.createSession({
        username: user.username,
        userType: 'school',
        schoolName: user.schoolName,
        registrationDate: user.registrationDate,
        status: user.status
      });

      return { 
        success: true, 
        message: 'Login successful',
        userData: user
      };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: 'An error occurred during login. Please try again later.' 
      };
    }
  }

  logout(): void {
    console.log('Logging out - clearing session only');
    localStorage.removeItem(this.SESSION_KEY);
    sessionStorage.removeItem('currentSchool');
    console.log('Logout complete - session cleared');
  }

  findCredentialsByUsername(username: string): UserCredentials | null {
    const credentials = this.getAllCredentials();
    return credentials.find(cred => cred.username === username) || null;
  }

  // ===== SCHOOL MANAGEMENT =====
  updateSchoolName(username: string, schoolName: string): void {
    const credentials = this.getAllCredentials();
    const updatedCredentials = credentials.map(cred => 
      cred.username === username ? { ...cred, schoolName } : cred
    );
    localStorage.setItem(this.CREDENTIALS_KEY, JSON.stringify(updatedCredentials));

    // Update session if current user
    const session = this.getCurrentSession();
    if (session && session.username === username) {
      const updatedSession = { ...session, schoolName };
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(updatedSession));
    }
    
    // Update school name in subscription data
    const schoolKey = `subscriptions_${username}`;
    const schoolSubs = JSON.parse(localStorage.getItem(schoolKey) || '[]');
    const updatedSubs = schoolSubs.map((sub: any) => ({
      ...sub,
      schoolName: schoolName
    }));
    localStorage.setItem(schoolKey, JSON.stringify(updatedSubs));
  }

  approveSchool(username: string): void {
    try {
      // Update in auth service
      const credentials = this.getAllCredentials();
      const updatedCredentials = credentials.map(cred => 
        cred.username === username ? { 
          ...cred, 
          status: 'Approved',
          approvedDate: new Date().toISOString()
        } : cred
      );
      
      localStorage.setItem(this.CREDENTIALS_KEY, JSON.stringify(updatedCredentials));
      
      // Also update in school database
      const school = schoolDB.findSchoolByUsername(username);
      if (school) {
        // Update existing school status
        schoolDB.updateSchoolStatus(username, 'Approved');
        
        // Create default subscription for approved school
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const defaultApp = applications.find((app: any) => app.id === '1') || applications[0];
        
        const defaultSubscription = {
          id: Date.now().toString(),
          productId: '1',
          status: 'Approved' as const,
          subscriptionDate: new Date().toISOString().split('T')[0],
          subscriptionFee: defaultApp?.subscriptionFee || 50000,
          currency: defaultApp?.currency || 'MWK',
          billingCycle: (defaultApp?.billingCycle || 'Termly') as 'Monthly' | 'Termly' | 'Annually',
          metadata: {
            approvedBy: 'system',
            approvedAt: new Date().toISOString()
          }
        };
        
        // Save subscription to school in database
        schoolDB.addOrUpdateSubscription(username, defaultSubscription);
        
        // Also store in auth service for backward compatibility
        const schoolKey = `subscriptions_${username}`;
        localStorage.setItem(schoolKey, JSON.stringify([defaultSubscription]));
      } else {
        console.warn(`School with username ${username} not found in school database`);
        // Create the school in the database if it doesn't exist
        const cred = updatedCredentials.find(c => c.username === username);
        if (cred) {
          // Create a new school object with required properties
          const newSchool: any = {
            username: cred.username,
            password: cred.password,
            schoolName: cred.schoolName || 'New School',
            status: 'Approved',
            registrationDate: cred.registrationDate || new Date().toISOString().split('T')[0]
          };
          
          // Add subscriptions array if needed
          newSchool.subscriptions = [];
          
          // Add the school to the database
          schoolDB.addSchool(newSchool);
        }
      }
    } catch (error) {
      console.error('Error in approveSchool:', error);
      throw new Error('Failed to approve school');
    }
  }

  updateSchoolStatus(username: string, status: 'Approved' | 'Locked'): void {
    const credentials = this.getAllCredentials();
    const updatedCredentials = credentials.map(cred => 
      cred.username === username ? { ...cred, status } : cred
    );
    localStorage.setItem(this.CREDENTIALS_KEY, JSON.stringify(updatedCredentials));
  }

  // Get all registered schools (for developer dashboard)
  getAllSchools(): UserCredentials[] {
    return this.getAllCredentials().filter(cred => cred.userType === 'school');
  }

  // Clear all data (for development only)
  clearAllData(): void {
    if (process.env.NODE_ENV === 'production') {
      console.warn('clearAllData is disabled in production');
      return;
    }
    
    if (window.confirm('WARNING: This will clear ALL data. Are you sure?')) {
      localStorage.removeItem(this.SESSION_KEY);
      localStorage.removeItem(this.CREDENTIALS_KEY);
      sessionStorage.clear();
    }
  }
}

export const authService = new AuthService();