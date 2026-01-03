import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolDB } from '../utils/schoolDatabase';
import { Application, Subscription } from '../types';
import { authService } from '../utils/authService';

interface SchoolAccount {
  username: string;
  schoolName: string;
  status: 'Pending' | 'Approved' | 'Locked';
  subscriptions: Subscription[];
}

const CustomerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [currentSchool, setCurrentSchool] = useState<SchoolAccount | null>(null);
  const [schoolName, setSchoolName] = useState('');
  const [activeTab, setActiveTab] = useState<'products' | 'users' | 'analytics' | 'billing'>('products');
  const [applications, setApplications] = useState<Application[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [showNameForm, setShowNameForm] = useState(false);

  // Authentication check
  useEffect(() => {
    const schoolData = sessionStorage.getItem('currentSchool');
    if (!schoolData) {
      console.log('No school session found, redirecting to login');
      navigate('/login');
      return;
    }
    
    const school = JSON.parse(schoolData);
    setCurrentSchool(school);
    setSchoolName(school.schoolName);
    console.log('School session loaded:', school);
  }, [navigate]);

  // Load applications from Developer settings
  useEffect(() => {
    const loadData = () => {
      const apps: Application[] = JSON.parse(localStorage.getItem('applications') || '[]');
      setApplications(apps);
    };
    
    const loadSubscriptions = () => {
      if (currentSchool) {
        const subs = schoolDB.getSchoolSubscriptions(currentSchool.username);
        // Convert SchoolSubscription[] to Subscription[]
        const formattedSubs: Subscription[] = subs.map(sub => ({
          ...sub,
          schoolId: currentSchool.username, // Use username as the school ID
          applicationId: sub.productId,
          startDate: sub.subscriptionDate,
          expiryDate: (sub as any).expiryDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          fee: sub.subscriptionFee || 0
        }));
        setSubscriptions(formattedSubs);
      }
    };
    
    // Load data immediately
    loadData();
    loadSubscriptions();
    
    // Listen for storage events to detect changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'applications') {
        console.log('Applications updated, reloading data...');
        loadData();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Cleanup
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentSchool]);

  // Load school name
  useEffect(() => {
    if (currentSchool) {
      setSchoolName(currentSchool.schoolName);
    }
  }, [currentSchool]);

  const handleSaveSchoolName = () => {
    if (schoolName.trim() && currentSchool) {
      setShowNameForm(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      // Use authService for consistent logout behavior
      authService.logout();
      navigate('/login');
    }
  };

  const handleSubscribe = async (appId: string) => {
    // Get current session data
    const session = authService.getCurrentSession();
    const sessionSchool = sessionStorage.getItem('currentSchool');
    
    let schoolUsername = '';
    
    if (session && session.userType === 'school') {
      schoolUsername = session.username;
    } else if (sessionSchool) {
      const schoolData = JSON.parse(sessionSchool);
      schoolUsername = schoolData.username;
    } else if (currentSchool) {
      schoolUsername = currentSchool.username;
    } else {
      alert('Session expired. Please login again.');
      navigate('/login');
      return;
    }
    
    // Check if school exists and is approved
    const schoolData = schoolDB.findSchoolByUsername(schoolUsername);
    if (!schoolData) {
      alert('School not found. Please contact administrator.');
      return;
    }
    
    if (schoolData.status !== 'Approved') {
      alert('Your school must be approved by the developer before you can subscribe.');
      return;
    }
    
    const app = applications.find((a: Application) => a.id === appId);
    if (!app) {
      alert('Application not found.');
      return;
    }

    // Check if already subscribed
    const existingSub = subscriptions.find(sub => 
      (sub.applicationId === appId || sub.productId === appId)
    );
    if (existingSub) {
      alert('You are already subscribed to this application.');
      return;
    }

    const newSubscription = {
      productId: appId,
      status: 'Approved' as const,
      subscriptionDate: new Date().toISOString().split('T')[0],
      subscriptionFee: app.subscriptionFee,
      currency: app.currency,
      billingCycle: app.billingCycle
    };

    const success = schoolDB.addSubscription(schoolUsername, newSubscription);
    
    if (success) {
      // Reload subscriptions
      const updatedSubs = schoolDB.getSchoolSubscriptions(schoolUsername);
      const formattedSubs: Subscription[] = updatedSubs.map(sub => ({
        ...sub,
        schoolId: schoolUsername,
        applicationId: sub.productId,
        startDate: sub.subscriptionDate,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        fee: sub.subscriptionFee || 0
      }));
      setSubscriptions(formattedSubs);
      alert('Successfully subscribed to ' + app.name + '!');
    } else {
      alert('Failed to subscribe. Please try again.');
    }
  };

  const getSubscriptionStatus = (appId: string): string | null => {
    const sub = subscriptions.find((s: Subscription) => s.applicationId === appId || s.productId === appId);
    return sub ? sub.status : null;
  };

  const tabs = [
    { id: 'products', name: 'Products', icon: '📱' },
    { id: 'users', name: 'Users', icon: '👥' },
    { id: 'analytics', name: 'Analytics', icon: '📊' },
    { id: 'billing', name: 'Billing', icon: '💳' }
  ];

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="bg-dark-card shadow border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-green-400">School Dashboard</h1>
              <p className="mt-2 text-white font-bold">👤 School Admin Access - {schoolName || 'School'}</p>
              <p className="text-white font-bold">Logged in as: {currentSchool?.username}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-300 font-bold flex items-center space-x-2"
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {showNameForm && (
        <div className="bg-yellow-900 border-b border-yellow-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center space-x-4">
              <span className="text-yellow-200 font-bold">Please enter your school name:</span>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white"
                placeholder="Enter school name"
              />
              <button
                onClick={handleSaveSchoolName}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="border-b border-dark-border mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-white hover:text-primary hover:border-dark-border'
                }`}
              >
                {tab.icon} {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">Available Applications</h2>
            <div className="grid grid-cols-1 gap-6">
              {applications.map((app: Application) => {
                const status = getSubscriptionStatus(app.id);
                return (
                  <div key={app.id} className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white">{app.name}</h3>
                        <p className="text-white font-bold">{app.description}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                        status === 'Approved' ? 'bg-green-900 text-green-200' :
                        status === 'Pending' ? 'bg-yellow-900 text-yellow-200' :
                        status === 'Locked' ? 'bg-red-900 text-red-200' :
                        'bg-gray-900 text-gray-200'
                      }`}>
                        {status || 'Not Subscribed'}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-white font-bold">Subscription Fee</p>
                        <p className="font-bold text-white">{app.subscriptionFee.toLocaleString()} {app.currency}</p>
                      </div>
                      <div>
                        <p className="text-sm text-white font-bold">Billing Cycle</p>
                        <p className="font-bold text-white">{app.billingCycle}</p>
                      </div>
                      <div>
                        <p className="text-sm text-white font-bold">Status</p>
                        <p className="font-bold text-primary">{app.status}</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      {status === 'Approved' && app.url && app.url !== '#' ? (
                        <a
                          href={app.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-bold"
                        >
                          🚀 Access Application
                        </a>
                      ) : status === 'Approved' ? (
                        <span className="bg-green-600 text-white px-4 py-2 rounded font-bold">
                          ✅ Subscribed - Application Ready
                        </span>
                      ) : status === 'Pending' ? (
                        <span className="bg-yellow-600 text-white px-4 py-2 rounded font-bold">
                          ⏳ Awaiting Developer Approval
                        </span>
                      ) : status === 'Locked' ? (
                        <span className="bg-red-600 text-white px-4 py-2 rounded font-bold">
                          🔒 Access Locked
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSubscribe(app.id)}
                          className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700 font-bold"
                        >
                          💳 Subscribe Now
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">User Management</h2>
            <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-white mb-2">School Information</h3>
                <p className="text-white font-bold">School Name: {schoolName}</p>
                <p className="text-white font-bold">Admin Username: {currentSchool?.username}</p>
                <p className="text-white font-bold">Total Users: 1 (Admin)</p>
              </div>
              <button
                onClick={() => setShowNameForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-bold"
              >
                Edit School Name
              </button>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">Usage Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <h3 className="text-lg font-bold text-white mb-2">Active Subscriptions</h3>
                <p className="text-3xl font-bold text-green-400">{subscriptions.filter(s => s.status === 'Approved').length}</p>
              </div>
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <h3 className="text-lg font-bold text-white mb-2">Pending Approvals</h3>
                <p className="text-3xl font-bold text-yellow-400">{subscriptions.filter(s => s.status === 'Pending').length}</p>
              </div>
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <h3 className="text-lg font-bold text-white mb-2">Total Applications</h3>
                <p className="text-3xl font-bold text-blue-400">{applications.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === 'billing' && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">Billing & Subscriptions</h2>
            <div className="space-y-6">
              {subscriptions.map((sub: Subscription) => {
                const app = applications.find((a: Application) => a.id === (sub.productId || sub.applicationId));
                return (
                  <div key={sub.id} className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold text-white">{app?.name || 'Unknown Application'}</h3>
                        <p className="text-white font-bold">Subscription Date: {sub.subscriptionDate}</p>
                        <p className="text-white font-bold">Fee: {(sub.subscriptionFee || sub.fee || 0).toLocaleString()} {sub.currency} ({sub.billingCycle})</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        sub.status === 'Approved' ? 'bg-green-900 text-green-200' :
                        sub.status === 'Pending' ? 'bg-yellow-900 text-yellow-200' :
                        'bg-red-900 text-red-200'
                      }`}>
                        {sub.status}
                      </span>
                    </div>
                  </div>
                );
              })}
              {subscriptions.length === 0 && (
                <div className="bg-dark-card rounded-lg shadow p-8 border border-dark-border text-center">
                  <p className="text-white font-bold">No subscriptions found. Subscribe to applications from the Products tab.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;