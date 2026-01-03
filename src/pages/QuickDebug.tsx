import React from 'react';
import { schoolDB } from '../utils/schoolDatabase';

const QuickDebug: React.FC = () => {
  const handleCheckData = () => {
    console.log('=== QUICK DEBUG - CHECKING SCHOOL DATA ===');
    
    // Get all schools
    const allSchools = schoolDB.getAllSchools();
    console.log('All schools in database:', allSchools);
    console.log('Total schools count:', allSchools.length);
    
    // Get pending schools
    const pendingSchools = schoolDB.getSchoolsByStatus('Pending');
    console.log('Pending schools:', pendingSchools);
    console.log('Pending schools count:', pendingSchools.length);
    
    // Get approved schools
    const approvedSchools = schoolDB.getSchoolsByStatus('Approved');
    console.log('Approved schools:', approvedSchools);
    console.log('Approved schools count:', approvedSchools.length);
    
    // Get database stats
    const stats = schoolDB.getStats();
    console.log('Database stats:', stats);
    
    // Check localStorage directly
    const rawData = localStorage.getItem('rn_lab_tech_schools_db');
    console.log('Raw localStorage data:', rawData);
    
    alert(`Debug Results:
Total Schools: ${allSchools.length}
Pending Schools: ${pendingSchools.length}
Approved Schools: ${approvedSchools.length}
Check console for detailed info`);
  };

  const handleClearOldTemplates = () => {
    if (window.confirm('This will clear ALL old data templates and reset to clean new structure. Continue?')) {
      // Clear all possible old localStorage keys
      const oldKeys = [
        'credentials',
        'schools',
        'schoolCredentials', 
        'subscriptions',
        'userSessions',
        'schoolSessions',
        'developerSession',
        'currentUser',
        'schoolData',
        'developerData'
      ];
      
      oldKeys.forEach(key => {
        localStorage.removeItem(key);
        console.log(`Removed old key: ${key}`);
      });
      
      // Clear the new database too
      schoolDB.clearAllData();
      
      // Clear applications and reset to defaults
      localStorage.removeItem('applications');
      localStorage.removeItem('announcements');
      
      alert('✅ All old templates and data cleared! System reset to clean state. Please refresh the page.');
      
      // Force page refresh to ensure clean state
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-green-400 mb-8">Quick Debug Tool</h1>
        
        <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border">
          <h2 className="text-xl font-bold text-white mb-4">School Database Debug</h2>
          
          <div className="space-y-4">
            <button
              onClick={handleCheckData}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-bold w-full"
            >
              🔍 Check Current Data
            </button>
            
            <button
              onClick={handleClearOldTemplates}
              className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 font-bold w-full"
            >
              🧹 Clear All Old Templates & Reset
            </button>
            
            <button
              onClick={() => {
                const success = schoolDB.deleteSchool('NANJATI COMMUNITY DAY SECONDARY SCHOOL');
                if (success) {
                  alert('NANJATI COMMUNITY DAY SECONDARY SCHOOL deleted successfully!');
                } else {
                  // Try to find by school name instead
                  const allSchools = schoolDB.getAllSchools();
                  const schoolToDelete = allSchools.find(school => 
                    school.schoolName.includes('NANJATI') || 
                    school.username.includes('NANJATI')
                  );
                  
                  if (schoolToDelete) {
                    const deleteSuccess = schoolDB.deleteSchool(schoolToDelete.username);
                    if (deleteSuccess) {
                      alert(`School "${schoolToDelete.schoolName}" (${schoolToDelete.username}) deleted successfully!`);
                    } else {
                      alert('Failed to delete school.');
                    }
                  } else {
                    alert('NANJATI school not found in database.');
                  }
                }
              }}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 font-bold w-full"
            >
              🗑️ Delete NANJATI School
            </button>
            
            <button
              onClick={() => {
                if (window.confirm('This will clear ALL school data. Are you sure?')) {
                  schoolDB.clearAllData();
                  alert('All data cleared!');
                }
              }}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 font-bold w-full"
            >
              🗑️ Clear All Data
            </button>
          </div>
          
          <div className="mt-6 p-4 bg-dark-bg rounded border border-dark-border">
            <h3 className="text-white font-bold mb-2">Instructions:</h3>
            <ul className="text-gray-300 space-y-1 text-sm">
              <li>1. Click "Check Current Data" to see what's in the database</li>
              <li>2. If no schools exist, click "Add Test School" to create one</li>
              <li>3. Go back to Developer Dashboard to see if the count updates</li>
              <li>4. Check browser console for detailed logs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickDebug;