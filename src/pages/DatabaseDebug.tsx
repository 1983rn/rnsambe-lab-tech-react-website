import React, { useState } from 'react';
import { schoolDB } from '../utils/schoolDatabase';
import { authService } from '../utils/authService';

const DatabaseDebug: React.FC = () => {
  const [debugOutput, setDebugOutput] = useState<string>('');

  const log = (message: string) => {
    console.log(message);
    setDebugOutput(prev => `${prev}\n${new Date().toISOString()} - ${message}`);
  };
  const handleCheckDatabase = () => {
    log('=== DATABASE DEBUG ===');
    log('Local Storage Keys: ' + Object.keys(localStorage).join(', '));
    
    // Check school database
    log('\n=== SCHOOL DATABASE ===');
    const allSchools = schoolDB.getAllSchools();
    log(`Total schools in DB: ${allSchools.length}`);
    log('All schools: ' + JSON.stringify(allSchools, null, 2));
    
    // Check pending schools
    const pendingSchools = schoolDB.getSchoolsByStatus('Pending');
    log(`\nPending schools (${pendingSchools.length}):`);
    pendingSchools.forEach((school, i) => {
      log(`${i+1}. ${school.schoolName} (${school.username}) - Registered: ${school.registrationDate}`);
    });
    
    // Check auth service
    log('\n=== AUTH SERVICE ===');
    const allCredentials = authService.getAllCredentials();
    const schoolCredentials = allCredentials.filter((c: any) => c.userType === 'school');
    log(`Total school credentials: ${schoolCredentials.length}`);
    log('School credentials: ' + JSON.stringify(schoolCredentials, null, 2));
    
    // Check for inconsistencies
    log('\n=== INCONSISTENCIES ===');
    allSchools.forEach(school => {
      const cred = schoolCredentials.find((c: any) => c.username === school.username);
      if (!cred) {
        log(`⚠️ School ${school.username} exists in schoolDB but not in auth service`);
      } else if (school.status !== cred.status) {
        log(`⚠️ Status mismatch for ${school.username}: schoolDB=${school.status}, authService=${cred.status}`);
      }
    });
    
    schoolCredentials.forEach((cred: any) => {
      const school = allSchools.find(s => s.username === cred.username);
      if (!school) {
        log(`⚠️ Credential for ${cred.username} exists in auth service but not in schoolDB`);
      }
    });
    
    log('\n=== DATABASE STATS ===');
    const stats = {
      totalSchools: schoolDB.getAllSchools().length,
      totalSubscriptions: schoolDB.getAllSchools().reduce(
        (total, school) => total + (school.subscriptions?.length || 0),
        0
      )
    };
    log(JSON.stringify(stats, null, 2));
  };

  const handleFixDatabase = () => {
    log('=== FIXING DATABASE INCONSISTENCIES ===');
    
    // 1. Sync auth service with school database
    const allSchools = schoolDB.getAllSchools();
    const allCredentials = authService.getAllCredentials();
    
    // 2. Add missing schools to auth service
    allSchools.forEach(school => {
      const exists = allCredentials.some((c: any) => c.username === school.username);
      if (!exists) {
        log(`Adding missing school to auth service: ${school.username}`);
        authService.saveCredentials({
          username: school.username,
          password: school.password,
          userType: 'school',
          schoolName: school.schoolName,
          status: school.status,
          registrationDate: school.registrationDate
        });
      }
    });
    
    // 3. Sync statuses
    allCredentials.forEach((cred: any) => {
      if (cred.userType === 'school') {
        const school = allSchools.find(s => s.username === cred.username);
        if (school && school.status !== cred.status) {
          log(`Updating status for ${cred.username}: ${cred.status} -> ${school.status}`);
          authService.updateSchoolStatus(cred.username, school.status as any);
        }
      }
    });
    
    // 4. Check for orphaned credentials
    allCredentials.forEach((cred: any) => {
      if (cred.userType === 'school') {
        const school = allSchools.find(s => s.username === cred.username);
        if (!school) {
          log(`⚠️ Orphaned credential found: ${cred.username} - consider removing`);
        }
      }
    });
    
    log('=== DATABASE FIX COMPLETE ===');
    handleCheckDatabase(); // Refresh the view
  };

  const handleClearDatabase = () => {
    if (window.confirm('Are you sure you want to clear ALL school data? This cannot be undone.')) {
      schoolDB.clearAllData();
      setDebugOutput(prev => prev + '\n✅ Database cleared successfully!');
    }
  };

  const handleRemoveOldTemplates = () => {
    const oldSchoolNames = [
      'NANJATI COMMUNITY DAY SECONDARY SCHOOL'
      // Add any other template school names here
    ];
    
    const schools = schoolDB.getAllSchools();
    const filteredSchools = schools.filter(
      school => !oldSchoolNames.some(name => 
        school.schoolName.toUpperCase().includes(name.toUpperCase())
      )
    );
    
    if (filteredSchools.length === schools.length) {
      setDebugOutput(prev => prev + '\nℹ️ No template schools found to remove.');
      return;
    }
    
    // Save the filtered list back to the database
    localStorage.setItem('rn_lab_tech_schools_db', JSON.stringify(filteredSchools));
    setDebugOutput(prev => prev + `\n✅ Removed ${schools.length - filteredSchools.length} template schools from the database.`);
  };

  const handleTestLogin = (username: string) => {
    const password = prompt(`Enter password for ${username}:`);
    if (!password) return;

    console.log('=== LOGIN TEST ===');
    const school = schoolDB.findSchoolByUsername(username);
    console.log('Testing username:', username);
    console.log('School found:', school);
    
    if (!school) {
      alert('❌ Username not found in database');
      console.error('School not found');
      return;
    }
    
    console.log('Stored password:', school.password);
    console.log('Entered password:', password);
    console.log('Passwords match:', school.password === password);
    
    if (school.password !== password) {
      alert(`❌ Password mismatch!\n\nStored: "${school.password}"\nEntered: "${password}"`);
      return;
    }
    
    console.log('School status:', school.status);
    
    if (school.status === 'Pending') {
      alert('⏳ Account is Pending approval. Please approve it first.');
      return;
    }
    
    if (school.status === 'Locked') {
      alert('🔒 Account is Locked');
      return;
    }
    
    if (school.status === 'Approved') {
      const subscriptions = school.subscriptions || [];
      alert(`✅ Login should succeed!\n\nUsername: ${school.username}\nStatus: ${school.status}\nSchool: ${school.schoolName}\nSubscriptions: ${subscriptions.length}`);
      console.log('✅ LOGIN TEST PASSED - School can login');
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Database Debug Console</h1>
      
      <div className="flex space-x-4 mb-4">
        <button 
          onClick={handleCheckDatabase}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          🔍 Check Database
        </button>
        <button 
          onClick={handleFixDatabase}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
        >
          🔄 Fix Inconsistencies
        </button>
        <button 
          onClick={handleClearDatabase}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
        >
          🗑️ Clear All Data
        </button>
        <button 
          onClick={handleRemoveOldTemplates}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded"
        >
          🧹 Remove Template Schools
        </button>
      </div>
      
      <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm overflow-auto max-h-[60vh]">
        <pre className="whitespace-pre-wrap">
          {debugOutput || 'Click "Check Database" to start debugging...'}
        </pre>
      </div>
      
      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h2 className="font-bold text-yellow-800">Debug Information:</h2>
        <p className="text-sm text-yellow-700">
          This tool helps diagnose issues with school registration and approval. 
          Use the buttons above to check the database state and fix inconsistencies.
        </p>
      </div>

      <div className="bg-dark-card rounded-lg shadow p-6 border border-dark-border mt-6">
        <h2 className="text-xl font-bold text-white mb-4">Current Database State</h2>
        <div className="space-y-2 text-white">
          <p>Total Schools: {schoolDB.getAllSchools().length}</p>
          <p>Pending Schools: {schoolDB.getSchoolsByStatus('Pending').length}</p>
          <p>Approved Schools: {schoolDB.getSchoolsByStatus('Approved').length}</p>
          <p>Locked Schools: {schoolDB.getSchoolsByStatus('Locked').length}</p>
        </div>
      </div>

      <div className="mt-6 bg-dark-card rounded-lg shadow p-6 border border-dark-border">
        <h2 className="text-xl font-bold text-white mb-4">All Schools</h2>
        {schoolDB.getAllSchools().length === 0 ? (
          <p className="text-white">No schools registered yet.</p>
        ) : (
          <div className="space-y-3">
            {schoolDB.getAllSchools().map((school) => (
              <div key={school.id} className="text-white p-4 bg-dark-bg rounded border border-dark-border">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p><strong className="text-green-400">Username:</strong> {school.username}</p>
                    <p><strong className="text-green-400">School Name:</strong> {school.schoolName}</p>
                    <p>
                      <strong className="text-green-400">Status:</strong>{' '}
                      <span className={`px-2 py-1 rounded text-xs ${
                        school.status === 'Approved' ? 'bg-green-900 text-green-200' :
                        school.status === 'Pending' ? 'bg-yellow-900 text-yellow-200' :
                        'bg-red-900 text-red-200'
                      }`}>
                        {school.status}
                      </span>
                    </p>
                    <p><strong className="text-green-400">Registered:</strong> {school.registrationDate}</p>
                    <p><strong className="text-green-400">Subscriptions:</strong> {school.subscriptions?.length || 0}</p>
                    {school.subscriptions && school.subscriptions.length > 0 && (
                      <div className="ml-4 mt-2 text-sm text-gray-300">
                        {school.subscriptions.map((sub: any, i: number) => (
                          <div key={i}>• Product: {sub.productId}, Status: {sub.status}</div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleTestLogin(school.username)}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 font-bold ml-4"
                  >
                    🧪 Test Login
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 bg-yellow-900 border border-yellow-700 rounded-lg p-4">
        <h3 className="text-yellow-200 font-bold mb-2">💡 Troubleshooting Tips:</h3>
        <ul className="text-yellow-100 text-sm space-y-1 list-disc list-inside">
          <li>School status must be "Approved" to login successfully</li>
          <li>Use "Test Login" button to verify credentials</li>
          <li>Check browser console (F12) for detailed error logs</li>
          <li>If school is "Pending", go to School Approval page to approve it</li>
        </ul>
      </div>
    </div>
  );
};

export default DatabaseDebug;