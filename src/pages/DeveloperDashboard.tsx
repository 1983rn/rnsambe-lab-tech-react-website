import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolDB } from '../utils/schoolDatabase';
import { Application, School, Announcement } from '../types';
import { authService } from '../utils/authService';

const DeveloperDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'applications' | 'subscriptions' | 'analytics' | 'announcements'>('applications');
  const [showEditPricing, setShowEditPricing] = useState<string | null>(null);
  const [showAddApp, setShowAddApp] = useState(false);

  // Authentication check
  useEffect(() => {
    if (!authService.isAuthenticated() || authService.getCurrentUserType() !== 'developer') {
      navigate('/login');
      return;
    }
  }, [navigate]);

  // Logout function
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      authService.logout();
      navigate('/login');
    }
  };

  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('applications');
    if (saved) {
      return JSON.parse(saved);
    }
    const defaultApps = [
      {
        id: '1',
        name: 'School Progress Reporting System',
        description: 'Modern student results management system',
        url: 'https://rnsambe-school-reporting-system.onrender.com',
        subscriptionFee: 50000,
        currency: 'MWK',
        billingCycle: 'Termly',
        status: 'Live'
      }
    ];
    localStorage.setItem('applications', JSON.stringify(defaultApps));
    return defaultApps;
  });

  const [editData, setEditData] = useState<{fee: number, cycle: string, currency: string}>({fee: 0, cycle: '', currency: ''});
  const [newApp, setNewApp] = useState({name: '', description: '', url: '', fee: 0});
  const [schools, setSchools] = useState<School[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('announcements');
    return saved ? JSON.parse(saved) : [
      {
        id: '1',
        title: 'School Progress Reporting System v2.1 Released',
        content: 'New features include enhanced performance rankings and improved report card templates.',
        type: 'Release',
        publishDate: '2025-12-30',
        isActive: true
      }
    ];
  });
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<string | null>(null);
  const [newAnnouncement, setNewAnnouncement] = useState({title: '', content: '', type: 'Release', publishDate: ''});
  const [editAnnouncementData, setEditAnnouncementData] = useState({title: '', content: '', type: 'Release'});

  // Load schools data
  useEffect(() => {
    const loadSchools = () => {
      const allSchools = schoolDB.getAllSchools();
      const schoolsData = allSchools.map((school) => ({
        id: school.id,
        name: school.schoolName,
        email: school.username,
        subscriptionStatus: school.status,
        subscriptionPlan: (school.subscriptions && school.subscriptions.length > 0) ? 
          applications.find(app => app.id === school.subscriptions![0].productId)?.name || 'No Subscription' 
          : 'No Subscription',
        expiryDate: '2025-12-31',
        registeredUsers: 1,
        lastActivity: school.registrationDate
      }));
      setSchools(schoolsData);
    };
    loadSchools();
  }, [applications]);

  const handleClearAllSchools = () => {
    if (window.confirm('⚠️ WARNING: This will delete ALL registered schools and their data. This action cannot be undone. Are you sure?')) {
      if (window.confirm('🚨 FINAL CONFIRMATION: Delete ALL schools and reset to clean template?')) {
        schoolDB.clearAllData();
        setSchools([]);
        alert('✅ All schools cleared successfully! System reset to clean template.');
      }
    }
  };

  const handleSavePricing = (appId: string) => {
    const updatedApps = applications.map(app => 
      app.id === appId 
        ? {...app, subscriptionFee: editData.fee, billingCycle: editData.cycle as any, currency: editData.currency}
        : app
    );
    setApplications(updatedApps);
    localStorage.setItem('applications', JSON.stringify(updatedApps));
    setShowEditPricing(null);
    alert('Pricing updated successfully!');
  };

  const handleSaveNewApp = () => {
    const newApplication: Application = {
      id: Date.now().toString(),
      name: newApp.name,
      description: newApp.description,
      url: newApp.url,
      subscriptionFee: newApp.fee,
      currency: 'MWK',
      billingCycle: 'Termly',
      status: 'Development'
    };
    const updatedApps = [...applications, newApplication];
    setApplications(updatedApps);
    localStorage.setItem('applications', JSON.stringify(updatedApps));
    setNewApp({name: '', description: '', url: '', fee: 0});
    setShowAddApp(false);
    alert('Application added successfully!');
  };

  const handleCreateAnnouncement = () => {
    const announcement: Announcement = {
      id: Date.now().toString(),
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      type: newAnnouncement.type as any,
      publishDate: newAnnouncement.publishDate || new Date().toISOString().split('T')[0],
      isActive: true
    };
    const updatedAnnouncements = [...announcements, announcement];
    setAnnouncements(updatedAnnouncements);
    localStorage.setItem('announcements', JSON.stringify(updatedAnnouncements));
    setNewAnnouncement({title: '', content: '', type: 'Release', publishDate: ''});
    setShowCreateAnnouncement(false);
    alert('Announcement created successfully!');
  };

  const handleEditAnnouncement = (id: string) => {
    const updatedAnnouncements = announcements.map(ann => 
      ann.id === id 
        ? {...ann, title: editAnnouncementData.title, content: editAnnouncementData.content, type: editAnnouncementData.type as any}
        : ann
    );
    setAnnouncements(updatedAnnouncements);
    localStorage.setItem('announcements', JSON.stringify(updatedAnnouncements));
    setEditingAnnouncement(null);
    alert('Announcement updated successfully!');
  };

  const handleToggleAnnouncement = (id: string) => {
    const updatedAnnouncements = announcements.map(ann => 
      ann.id === id ? {...ann, isActive: !ann.isActive} : ann
    );
    setAnnouncements(updatedAnnouncements);
    localStorage.setItem('announcements', JSON.stringify(updatedAnnouncements));
    alert('Announcement status updated!');
  };

  const tabs = [
    { id: 'applications', name: 'Applications', icon: '📱' },
    { id: 'subscriptions', name: 'Subscriptions', icon: '💳' },
    { id: 'analytics', name: 'Analytics', icon: '📊' },
    { id: 'announcements', name: 'Announcements', icon: '📢' }
  ];

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="bg-dark-card shadow border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-green-400">Developer Dashboard</h1>
              <p className="mt-2 text-white font-bold">🔒 Secure Developer Access - System Management & Control</p>
              <p className="text-white font-bold">Logged in as: juniornsambe@yahoo.com</p>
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

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-green-400">School Management</h2>
              <div className="flex space-x-3">
                <button 
                  onClick={() => navigate('/school-approval')}
                  className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 font-bold"
                >
                  📋 School Approvals ({schoolDB.getSchoolsByStatus('Pending').length})
                </button>
                <button 
                  onClick={() => navigate('/quick-debug')}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 font-bold"
                >
                  🔍 Debug Data
                </button>
                <button 
                  onClick={() => navigate('/subscription-management')}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-bold"
                >
                  📊 Subscription Management
                </button>
                <button 
                  onClick={handleClearAllSchools}
                  className="bg-red-700 text-white px-4 py-2 rounded-lg hover:bg-red-800 font-bold"
                >
                  🗑️ Clear All Schools
                </button>
              </div>
            </div>
            
            <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
              <h3 className="text-lg font-bold text-white mb-4">All Registered Schools ({schools.length})</h3>
              {schools.length === 0 ? (
                <p className="text-white">No schools registered yet.</p>
              ) : (
                <div className="space-y-4">
                  {schools.map((school) => (
                    <div key={school.id} className="bg-dark-bg p-4 rounded border border-dark-border">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-white font-bold">{school.name}</h4>
                          <p className="text-gray-300">Username: {school.email}</p>
                          <p className="text-gray-300">Status: <span className={
                            school.subscriptionStatus === 'Approved' ? 'text-green-400' :
                            school.subscriptionStatus === 'Pending' ? 'text-yellow-400' :
                            'text-red-400'
                          }>{school.subscriptionStatus}</span></p>
                        </div>
                        <div className="flex space-x-2">
                          {school.subscriptionStatus === 'Pending' && (
                            <button
                              onClick={() => {
                                const success = schoolDB.updateSchoolStatus(school.email, 'Approved');
                                if (success) {
                                  const allSchools = schoolDB.getAllSchools();
                                  const schoolsData = allSchools.map((s) => ({
                                    id: s.id,
                                    name: s.schoolName,
                                    email: s.username,
                                    subscriptionStatus: s.status,
                                    subscriptionPlan: 'No Subscription',
                                    expiryDate: '2025-12-31',
                                    registeredUsers: 1,
                                    lastActivity: s.registrationDate
                                  }));
                                  setSchools(schoolsData);
                                  alert('School approved successfully!');
                                }
                              }}
                              className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (window.confirm('Delete this school?')) {
                                const success = schoolDB.deleteSchool(school.email);
                                if (success) {
                                  const allSchools = schoolDB.getAllSchools();
                                  const schoolsData = allSchools.map((s) => ({
                                    id: s.id,
                                    name: s.schoolName,
                                    email: s.username,
                                    subscriptionStatus: s.status,
                                    subscriptionPlan: 'No Subscription',
                                    expiryDate: '2025-12-31',
                                    registeredUsers: 1,
                                    lastActivity: s.registrationDate
                                  }));
                                  setSchools(schoolsData);
                                  alert('School deleted successfully!');
                                }
                              }
                            }}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-6">System Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <p className="text-sm font-bold text-white">Total Schools</p>
                <p className="text-2xl font-bold text-white">{schools.length}</p>
              </div>
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <p className="text-sm font-bold text-white">Pending Approvals</p>
                <p className="text-2xl font-bold text-white">{schoolDB.getSchoolsByStatus('Pending').length}</p>
              </div>
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <p className="text-sm font-bold text-white">Approved Schools</p>
                <p className="text-2xl font-bold text-white">{schoolDB.getSchoolsByStatus('Approved').length}</p>
              </div>
              <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                <p className="text-sm font-bold text-white">Applications</p>
                <p className="text-2xl font-bold text-white">{applications.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-green-400">Application Management</h2>
              <button 
                onClick={() => setShowAddApp(true)}
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-bold"
              >
                Add New Application
              </button>
            </div>
            
            {showAddApp && (
              <div className="bg-dark-card rounded-lg shadow p-6 mb-6 border border-dark-border">
                <h3 className="text-lg font-bold text-white mb-4">Add New Application</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="Application Name" 
                    value={newApp.name}
                    onChange={(e) => setNewApp({...newApp, name: e.target.value})}
                  />
                  <input 
                    className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="Description" 
                    value={newApp.description}
                    onChange={(e) => setNewApp({...newApp, description: e.target.value})}
                  />
                  <input 
                    className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="URL" 
                    value={newApp.url}
                    onChange={(e) => setNewApp({...newApp, url: e.target.value})}
                  />
                  <input 
                    className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="Subscription Fee" 
                    type="number"
                    value={newApp.fee}
                    onChange={(e) => setNewApp({...newApp, fee: Number(e.target.value)})}
                  />
                </div>
                <div className="flex space-x-3 mt-4">
                  <button onClick={handleSaveNewApp} className="bg-green-600 text-white px-4 py-2 rounded font-bold">Save</button>
                  <button onClick={() => setShowAddApp(false)} className="bg-gray-600 text-white px-4 py-2 rounded font-bold">Cancel</button>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 gap-6">
              {applications.map((app) => (
                <div key={app.id} className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">{app.name}</h3>
                      <p className="text-white font-bold">{app.description}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                      (app.url && app.url !== '#') ? 'bg-green-900 text-green-200' : 'bg-yellow-900 text-yellow-200'
                    }`}>
                      {(app.url && app.url !== '#') ? 'Live' : 'Development'}
                    </div>
                  </div>
                  
                  {showEditPricing === app.id && (
                    <div className="bg-dark-bg rounded p-4 mb-4 border border-dark-border">
                      <h4 className="text-white font-bold mb-2">Edit Pricing</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input 
                          className="bg-dark-card border border-dark-border rounded px-3 py-2 text-white" 
                          defaultValue={app.subscriptionFee} 
                          type="number"
                          onChange={(e) => setEditData({...editData, fee: Number(e.target.value) || app.subscriptionFee})}
                        />
                        <select 
                          className="bg-dark-card border border-dark-border rounded px-3 py-2 text-white"
                          defaultValue={app.billingCycle}
                          onChange={(e) => setEditData({...editData, cycle: e.target.value})}
                        >
                          <option>Monthly</option>
                          <option>Termly</option>
                          <option>Annually</option>
                        </select>
                        <input 
                          className="bg-dark-card border border-dark-border rounded px-3 py-2 text-white" 
                          defaultValue={app.currency} 
                          onChange={(e) => setEditData({...editData, currency: e.target.value})}
                        />
                      </div>
                      <div className="flex space-x-3 mt-3">
                        <button onClick={() => handleSavePricing(app.id)} className="bg-green-600 text-white px-3 py-1 rounded text-sm font-bold">Save</button>
                        <button onClick={() => setShowEditPricing(null)} className="bg-gray-600 text-white px-3 py-1 rounded text-sm font-bold">Cancel</button>
                      </div>
                    </div>
                  )}
                  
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
                      <p className="text-sm text-white font-bold">URL</p>
                      <p className="font-bold text-primary truncate">{app.url}</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button 
                      onClick={() => {
                        setEditData({fee: app.subscriptionFee, cycle: app.billingCycle, currency: app.currency});
                        setShowEditPricing(app.id);
                      }}
                      className="bg-blue-900 text-blue-200 px-3 py-1 rounded text-sm hover:bg-blue-800 font-bold"
                    >
                      Edit Pricing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === 'announcements' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-green-400">Developer Announcements</h2>
              <button 
                onClick={() => setShowCreateAnnouncement(true)}
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-bold"
              >
                Create Announcement
              </button>
            </div>
            
            {showCreateAnnouncement && (
              <div className="bg-dark-card rounded-lg shadow p-6 mb-6 border border-dark-border">
                <h3 className="text-lg font-bold text-white mb-4">Create New Announcement</h3>
                <div className="space-y-4">
                  <input 
                    className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="Title" 
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                  />
                  <textarea 
                    className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="Content" 
                    rows={3}
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                  />
                  <input 
                    className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white" 
                    placeholder="Published Date (YYYY-MM-DD)" 
                    type="date"
                    value={newAnnouncement.publishDate || ''}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, publishDate: e.target.value})}
                  />
                  <select 
                    className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white"
                    value={newAnnouncement.type}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, type: e.target.value})}
                  >
                    <option value="Release">Release</option>
                    <option value="Update">Update</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="flex space-x-3 mt-4">
                  <button onClick={handleCreateAnnouncement} className="bg-green-600 text-white px-4 py-2 rounded font-bold">Create</button>
                  <button onClick={() => setShowCreateAnnouncement(false)} className="bg-gray-600 text-white px-4 py-2 rounded font-bold">Cancel</button>
                </div>
              </div>
            )}
            
            <div className="space-y-6">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
                  {editingAnnouncement === announcement.id ? (
                    <div>
                      <input 
                        className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white mb-3" 
                        defaultValue={announcement.title}
                        onChange={(e) => setEditAnnouncementData({...editAnnouncementData, title: e.target.value})}
                      />
                      <textarea 
                        className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white mb-3" 
                        rows={3}
                        defaultValue={announcement.content}
                        onChange={(e) => setEditAnnouncementData({...editAnnouncementData, content: e.target.value})}
                      />
                      <div className="flex space-x-3">
                        <button onClick={() => handleEditAnnouncement(announcement.id)} className="bg-green-600 text-white px-3 py-1 rounded text-sm font-bold">Save</button>
                        <button onClick={() => setEditingAnnouncement(null)} className="bg-gray-600 text-white px-3 py-1 rounded text-sm font-bold">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-white">{announcement.title}</h3>
                          <p className="text-sm text-white font-bold">Published: {announcement.publishDate}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                            announcement.type === 'Release' ? 'bg-green-900 text-green-200' :
                            announcement.type === 'Update' ? 'bg-blue-900 text-blue-200' :
                            'bg-yellow-900 text-yellow-200'
                          }`}>
                            {announcement.type}
                          </span>
                          <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                            announcement.isActive ? 'bg-green-900 text-green-200' : 'bg-gray-900 text-gray-200'
                          }`}>
                            {announcement.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-white font-bold mb-4">{announcement.content}</p>
                      
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => {
                            setEditAnnouncementData({title: announcement.title, content: announcement.content, type: announcement.type});
                            setEditingAnnouncement(announcement.id);
                          }}
                          className="bg-blue-900 text-blue-200 px-3 py-1 rounded text-sm hover:bg-blue-800 font-bold"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleToggleAnnouncement(announcement.id)}
                          className="bg-gray-900 text-gray-200 px-3 py-1 rounded text-sm hover:bg-gray-800 font-bold"
                        >
                          {announcement.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeveloperDashboard;