import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolDB } from '../utils/schoolDatabase';

const SubscriptionManagement: React.FC = () => {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);

  // Load applications
  useEffect(() => {
    const apps = JSON.parse(localStorage.getItem('applications') || '[]');
    setApplications(apps);
  }, []);

  // Load all school subscriptions from database with current application fees
  useEffect(() => {
    const loadSubscriptions = () => {
      const allSubs: any[] = [];
      const schools = schoolDB.getAllSchools();
      const apps = JSON.parse(localStorage.getItem('applications') || '[]');
      
      console.log('Loading subscriptions for schools:', schools);
      
      schools.forEach(school => {
        if (school.subscriptions) {
          school.subscriptions.forEach(sub => {
            // Find the current application to get the latest fee
            const app = apps.find((a: any) => a.id === sub.productId);
            
            allSubs.push({
              id: sub.id,
              schoolId: school.id,
              schoolName: school.schoolName,
              schoolEmail: school.username,
              productId: sub.productId,
              status: sub.status,
              subscriptionDate: sub.subscriptionDate,
              // Use current application fee if available, otherwise fall back to stored fee
              subscriptionFee: app?.subscriptionFee ?? sub.subscriptionFee,
              // Use current application currency and billing cycle if available
              currency: app?.currency ?? sub.currency,
              billingCycle: app?.billingCycle ?? sub.billingCycle,
              // Store the original subscription data for reference
              originalSubscription: sub
            });
          });
        }
      });
      
      console.log('All subscriptions loaded with current fees:', allSubs);
      setSubscriptions(allSubs);
    };
    
    loadSubscriptions();
  }, []);

  const reloadSubscriptions = () => {
    const allSubs: any[] = [];
    const schools = schoolDB.getAllSchools();
    const apps = JSON.parse(localStorage.getItem('applications') || '[]');
    
    schools.forEach(school => {
      if (school.subscriptions) {
        school.subscriptions.forEach(sub => {
          // Find the current application to get the latest fee
          const app = apps.find((a: any) => a.id === sub.productId);
          
          allSubs.push({
            id: sub.id,
            schoolId: school.id,
            schoolName: school.schoolName,
            schoolEmail: school.username,
            productId: sub.productId,
            status: sub.status,
            subscriptionDate: sub.subscriptionDate,
            // Use current application fee if available, otherwise fall back to stored fee
            subscriptionFee: app?.subscriptionFee ?? sub.subscriptionFee,
            // Use current application currency and billing cycle if available
            currency: app?.currency ?? sub.currency,
            billingCycle: app?.billingCycle ?? sub.billingCycle,
            // Store the original subscription data for reference
            originalSubscription: sub
          });
        });
      }
    });
    
    setSubscriptions(allSubs);
    return allSubs;
  };

  const handleApprove = (subscriptionId: string, schoolEmail: string) => {
    const success = schoolDB.updateSubscriptionStatus(schoolEmail, subscriptionId, 'Approved');
    if (success) {
      reloadSubscriptions();
      alert('Subscription approved successfully!');
    }
  };

  const handleLock = (subscriptionId: string, schoolEmail: string) => {
    const success = schoolDB.updateSubscriptionStatus(schoolEmail, subscriptionId, 'Locked');
    if (success) {
      reloadSubscriptions();
      alert('Subscription locked successfully!');
    }
  };

  const handleUnlock = (subscriptionId: string, schoolEmail: string) => {
    const success = schoolDB.updateSubscriptionStatus(schoolEmail, subscriptionId, 'Approved');
    if (success) {
      reloadSubscriptions();
      alert('Subscription unlocked successfully!');
    }
  };

  const handleDelete = (subscriptionId: string, schoolEmail: string) => {
    if (window.confirm('Are you sure you want to delete this subscription?')) {
      // Find the school and remove the subscription
      const school = schoolDB.findSchoolByUsername(schoolEmail);
      
      if (school) {
        // Get updated subscriptions
        const updatedSubs = school.subscriptions ? school.subscriptions.filter(sub => sub.id !== subscriptionId) : [];
        
        if (updatedSubs.length === 0) {
          // Delete entire school if no subscriptions left
          const deleteSuccess = schoolDB.deleteSchool(schoolEmail);
          if (!deleteSuccess) {
            alert('Failed to delete school.');
            return;
          }
        } else {
          // Manually update the school subscriptions
          const allSchools = schoolDB.getAllSchools();
          const updatedSchools = allSchools.map(s => {
            if (s.username === schoolEmail) {
              return { ...s, subscriptions: updatedSubs };
            }
            return s;
          });
          localStorage.setItem('rn_lab_tech_schools_db', JSON.stringify(updatedSchools));
        }
      }
      
      // Reload subscriptions with current application fees
      reloadSubscriptions();
      
      alert('Subscription deleted successfully!');
    }
  };

  const getApplicationName = (productId: string) => {
    const app = applications.find(a => a.id === productId);
    return app ? app.name : 'Unknown Application';
  };

  const totalRevenue = subscriptions
    .filter(sub => sub.status === 'Approved')
    .reduce((total, sub) => {
      // Find the current application to get the latest fee
      const app = applications.find(a => a.id === sub.productId);
      // Use current application fee if available, otherwise fall back to stored fee
      const currentFee = app?.subscriptionFee ?? sub.subscriptionFee;
      return total + currentFee;
    }, 0);

  const pendingCount = subscriptions.filter(sub => sub.status === 'Pending').length;
  const approvedCount = subscriptions.filter(sub => sub.status === 'Approved').length;
  const lockedCount = subscriptions.filter(sub => sub.status === 'Locked').length;

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="bg-dark-card shadow border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-green-400">Subscription Management</h1>
              <p className="mt-2 text-white font-bold">🔒 Developer Access - School Subscription Control</p>
            </div>
            <button
              onClick={() => navigate('/developer-dashboard')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 font-bold"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
            <h3 className="text-lg font-bold text-white mb-2">Total Subscriptions</h3>
            <p className="text-3xl font-bold text-blue-400">{subscriptions.length}</p>
          </div>
          <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
            <h3 className="text-lg font-bold text-white mb-2">Pending Approval</h3>
            <p className="text-3xl font-bold text-yellow-400">{pendingCount}</p>
          </div>
          <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
            <h3 className="text-lg font-bold text-white mb-2">Active Subscriptions</h3>
            <p className="text-3xl font-bold text-green-400">{approvedCount}</p>
          </div>
          <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
            <h3 className="text-lg font-bold text-white mb-2">Total Revenue (MWK)</h3>
            <p className="text-3xl font-bold text-green-400">{totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        {/* Subscriptions List */}
        <div className="bg-dark-card rounded-lg shadow border border-dark-border">
          <div className="px-6 py-4 border-b border-dark-border">
            <h2 className="text-xl font-bold text-white">All School Subscriptions</h2>
          </div>
          
          {subscriptions.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-white font-bold">No subscriptions found. Schools will appear here once they subscribe to applications.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-dark-border">
                <thead className="bg-dark-bg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">School</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Application</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Fee & Billing</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-dark-card divide-y divide-dark-border">
                  {subscriptions.map((subscription) => (
                    <tr key={subscription.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-bold text-white">{subscription.schoolName}</div>
                          <div className="text-sm text-gray-300">{subscription.schoolEmail}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-white">{getApplicationName(subscription.productId)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-white">
                          {subscription.subscriptionFee.toLocaleString()} {subscription.currency}
                        </div>
                        <div className="text-sm text-gray-300">{subscription.billingCycle}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${
                          subscription.status === 'Approved' 
                            ? 'bg-green-900 text-green-200' 
                            : subscription.status === 'Pending'
                            ? 'bg-yellow-900 text-yellow-200'
                            : 'bg-red-900 text-red-200'
                        }`}>
                          {subscription.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                        {subscription.subscriptionDate}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {subscription.status === 'Pending' && (
                            <button
                              onClick={() => handleApprove(subscription.id, subscription.schoolEmail)}
                              className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                            >
                              ✅ Approve
                            </button>
                          )}
                          {subscription.status === 'Approved' && (
                            <button
                              onClick={() => handleLock(subscription.id, subscription.schoolEmail)}
                              className="bg-orange-600 text-white px-3 py-1 rounded text-xs hover:bg-orange-700"
                            >
                              🔒 Lock
                            </button>
                          )}
                          {subscription.status === 'Locked' && (
                            <button
                              onClick={() => handleUnlock(subscription.id, subscription.schoolEmail)}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                            >
                              🔓 Unlock
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(subscription.id, subscription.schoolEmail)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManagement;