// Simple School Credentials Database
export interface SchoolCredential {
  username: string;
  password: string;
  schoolName: string;
  status: 'Pending' | 'Approved' | 'Locked';
}

class SchoolCredentialsDB {
  private readonly CREDS_KEY = 'school_credentials_db';

  constructor() {
    this.initializeCredentials();
  }

  private initializeCredentials(): void {
    const existing = localStorage.getItem(this.CREDS_KEY);
    if (!existing) {
      const defaultCredentials: SchoolCredential[] = [
        {
          username: 'NANJATICDSS',
          password: '1994',
          schoolName: 'NANJATI COMMUNITY DAY SECONDARY SCHOOL',
          status: 'Approved'
        }
      ];
      localStorage.setItem(this.CREDS_KEY, JSON.stringify(defaultCredentials));
      console.log('School credentials initialized with NANJATI school');
    } else {
      // Ensure NANJATI school exists even if database exists
      const credentials = JSON.parse(existing);
      const hasNanjati = credentials.some((cred: SchoolCredential) => cred.username === 'NANJATICDSS');
      if (!hasNanjati) {
        credentials.push({
          username: 'NANJATICDSS',
          password: '1994',
          schoolName: 'NANJATI COMMUNITY DAY SECONDARY SCHOOL',
          status: 'Approved'
        });
        localStorage.setItem(this.CREDS_KEY, JSON.stringify(credentials));
        console.log('Added NANJATI school to existing credentials');
      }
    }
  }

  getAllCredentials(): SchoolCredential[] {
    const stored = localStorage.getItem(this.CREDS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  findByUsername(username: string): SchoolCredential | null {
    const credentials = this.getAllCredentials();
    return credentials.find(cred => cred.username === username) || null;
  }

  addCredential(credential: SchoolCredential): boolean {
    const credentials = this.getAllCredentials();
    
    // Check if username exists
    if (credentials.some(cred => cred.username === credential.username)) {
      return false;
    }
    
    credentials.push(credential);
    localStorage.setItem(this.CREDS_KEY, JSON.stringify(credentials));
    return true;
  }

  updateStatus(username: string, status: 'Pending' | 'Approved' | 'Locked'): boolean {
    const credentials = this.getAllCredentials();
    const index = credentials.findIndex(cred => cred.username === username);
    
    if (index === -1) return false;
    
    credentials[index].status = status;
    localStorage.setItem(this.CREDS_KEY, JSON.stringify(credentials));
    return true;
  }

  validateLogin(username: string, password: string): { success: boolean; credential?: SchoolCredential; message: string } {
    const credential = this.findByUsername(username);
    
    if (!credential) {
      return { success: false, message: 'Username not found' };
    }
    
    if (credential.password !== password) {
      return { success: false, message: 'Incorrect password' };
    }
    
    if (credential.status !== 'Approved') {
      return { success: false, message: `Account status: ${credential.status}` };
    }
    
    return { success: true, credential, message: 'Login successful' };
  }
}

export const schoolCredentialsDB = new SchoolCredentialsDB();