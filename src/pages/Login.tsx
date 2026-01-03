import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolDB } from '../utils/schoolDatabase';
import { schoolCredentialsDB } from '../utils/schoolCredentialsDB';
import { authService } from '../utils/authService';

const Login: React.FC = () => {
  const [loginType, setLoginType] = useState<'developer' | 'customer'>('customer');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [keySequence, setKeySequence] = useState('');
  const navigate = useNavigate();

  // Secret key sequence for developer access
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const newSequence = keySequence + e.key;
      if (newSequence === 'devaccess') {
        navigate('/dev-access-portal');
        setKeySequence('');
      } else if ('devaccess'.startsWith(newSequence)) {
        setKeySequence(newSequence);
      } else {
        setKeySequence('');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [keySequence, navigate]);

  // Check if user is already authenticated
  useEffect(() => {
    if (authService.isAuthenticated()) {
      const session = authService.getCurrentSession();
      if (session?.userType === 'school') {
        navigate('/customer-dashboard');
      } else if (session?.userType === 'developer') {
        navigate('/developer-dashboard');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Use the new credentials database
      const loginResult = schoolCredentialsDB.validateLogin(credentials.username, credentials.password);
      
      if (!loginResult.success) {
        alert(loginResult.message);
        setIsLoading(false);
        return;
      }

      const credential = loginResult.credential!;
      
      // Create session data
      const session = {
        username: credential.username,
        userType: 'school' as const,
        schoolName: credential.schoolName,
        loginTime: new Date().toISOString(),
        isAuthenticated: true
      };
      
      // Store session
      localStorage.setItem('rn_lab_tech_session', JSON.stringify(session));
      sessionStorage.setItem('currentSchool', JSON.stringify({
        username: credential.username,
        schoolName: credential.schoolName,
        status: credential.status
      }));
      
      navigate('/customer-dashboard');
    } catch (error) {
      alert('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col justify-center py-8 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-4 text-center text-3xl font-bold text-green-400">
          School Admin Login
        </h2>
        <p className="mt-2 text-center text-sm text-white font-bold">
          Access your School Dashboard
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-dark-card py-6 px-4 shadow sm:rounded-lg sm:px-8 border border-dark-border">
          <form className="space-y-4" onSubmit={handleLogin}>
            <div>
              <label htmlFor="username" className="block text-sm font-bold text-white">
                Username
              </label>
              <div className="mt-1">
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  className="appearance-none block w-full px-3 py-2 border border-dark-border rounded-md bg-dark-bg text-white placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-bold"
                  placeholder="school_username"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-white">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="appearance-none block w-full px-3 py-2 border border-dark-border rounded-md bg-dark-bg text-white placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center">
            <div className="text-sm text-white font-bold">
              <p className="mb-1">👤 <strong>School Access:</strong> Login with your registered credentials</p>
              <p className="text-xs text-gray-400">🔐 Your credentials are securely stored for future logins</p>
              <p className="mt-2">
                <span className="text-white">New school? </span>
                <button
                  onClick={() => navigate('/register')}
                  className="text-primary hover:text-blue-400 font-bold underline"
                >
                  Register here
                </button>
              </p>
              <button
                onClick={() => {
                  console.log('=== LOGIN PAGE DATA CHECK ===');
                  console.log('Database stats:', schoolDB.getStats());
                  console.log('All schools:', schoolDB.getAllSchools());
                  console.log('Pending schools:', schoolDB.getSchoolsByStatus('Pending'));
                  alert('Check console for all stored school data');
                }}
                className="mt-2 bg-gray-600 text-white px-3 py-1 rounded text-xs hover:bg-gray-700"
              >
                🔍 Check All Schools
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;