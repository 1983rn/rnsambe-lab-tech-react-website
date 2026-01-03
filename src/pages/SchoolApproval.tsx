import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolDB } from '../utils/schoolDatabase';

const SchoolApproval: React.FC = () => {
  const navigate = useNavigate();
  const [pendingSchools, setPendingSchools] = useState<any[]>([]);

  // Authentication check (simplified for now)
  useEffect(() => {
    // Add developer authentication check here if needed
  }, [navigate]);

  // Load pending schools
  useEffect(() => {
    const loadPendingSchools = () => {
      console.log('=== LOADING PENDING SCHOOLS FROM DATABASE ===');
      const schools = schoolDB.getSchoolsByStatus('Pending');
      console.log('Pending schools found:', schools);
      setPendingSchools(schools);
    };
    
    loadPendingSchools();
    
    // Refresh every 3 seconds to catch new registrations
    const interval = setInterval(loadPendingSchools, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = (username: string) => {
    console.log('=== APPROVING SCHOOL ===');
    console.log('Username to approve:', username);
    
    // Get school before approval
    const schoolBefore = schoolDB.findSchoolByUsername(username);
    console.log('School before approval:', schoolBefore);
    
    const success = schoolDB.updateSchoolStatus(username, 'Approved');
    
    // Get school after approval to verify
    const schoolAfter = schoolDB.findSchoolByUsername(username);
    console.log('School after approval:', schoolAfter);
    console.log('Status after approval:', schoolAfter?.status);
    console.log('Status type:', typeof schoolAfter?.status);
    
    if (success && schoolAfter?.status === 'Approved') {
      console.log('✅ School approved successfully:', username);
      
      // Create default subscription for the school
      const applications = JSON.parse(localStorage.getItem('applications') || '[]');
      const defaultApp = applications.find((app: any) => app.id === '1') || applications[0];
      
      if (defaultApp) {
        const subscriptionSuccess = schoolDB.addSubscription(username, {
          productId: defaultApp.id,
          status: 'Approved',
          subscriptionDate: new Date().toISOString().split('T')[0],
          subscriptionFee: defaultApp.subscriptionFee,
          currency: defaultApp.currency,
          billingCycle: defaultApp.billingCycle
        });
        
        if (subscriptionSuccess) {
          console.log('Default subscription created for:', username);
        }
      }
      
      // Refresh the list
      const schools = schoolDB.getSchoolsByStatus('Pending');
      setPendingSchools(schools);
      
      alert('School approved successfully! Default subscription created. They can now login and access applications.');
    } else {
      console.log('❌ Failed to approve school or verification failed');
      alert('Failed to approve school.');
    }
  };

  const handleReject = (username: string) => {
    if (window.confirm('Are you sure you want to reject this school registration?')) {
      const success = schoolDB.deleteSchool(username);
      if (success) {
        console.log('School rejected and removed:', username);
        
        // Refresh the list
        const schools = schoolDB.getSchoolsByStatus('Pending');
        setPendingSchools(schools);
        
        alert('School registration rejected.');
      } else {
        alert('Failed to reject school.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="bg-dark-card shadow border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-green-400">School Approval</h1>
              <p className="mt-2 text-white font-bold">🔒 Developer Access - Approve School Registrations</p>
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
        <div className="bg-dark-card rounded-lg shadow border border-dark-border">
          <div className="px-6 py-4 border-b border-dark-border">
            <h2 className="text-xl font-bold text-white">Pending School Registrations ({pendingSchools.length})</h2>
            <p className="text-sm text-gray-300 mt-1">Total registered schools: {schoolDB.getAllSchools().length}</p>
            <button 
              onClick={() => {
                console.log('=== DATABASE DEBUG INFO ===');
                console.log('Database stats:', schoolDB.getStats());
                console.log('All schools:', schoolDB.getAllSchools());
                console.log('Pending schools:', schoolDB.getSchoolsByStatus('Pending'));
                alert('Check console for database debug info');
              }}
              className="mt-2 bg-gray-600 text-white px-3 py-1 rounded text-xs hover:bg-gray-700"
            >
              Debug: Show Database Info
            </button>
          </div>
          
          {pendingSchools.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-white font-bold">No pending school registrations.</p>
            </div>
          ) : (
            <div className="divide-y divide-dark-border">
              {pendingSchools.map((school) => (
                <div key={school.username} className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-white">{school.username}</h3>
                      <p className="text-gray-300">Registration Date: {school.registrationDate}</p>
                      <p className="text-gray-300">Status: <span className="text-yellow-400">Pending Approval</span></p>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleApprove(school.username)}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-bold"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReject(school.username)}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-bold"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SchoolApproval;