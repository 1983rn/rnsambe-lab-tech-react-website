import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolDB } from '../utils/schoolDatabase';
import { authService } from '../utils/authService';

const SchoolRegister: React.FC = () => {
  const [formData, setFormData] = useState({
    schoolName: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Clean up any old template data on component mount
  React.useEffect(() => {
    const cleanupOldTemplates = () => {
      try {
        const oldTemplateNames = [
          'NANJATI COMMUNITY DAY SECONDARY SCHOOL',
          'TEMPLATE SCHOOL',
          'EXAMPLE SCHOOL'
        ];
        
        const schools = schoolDB.getAllSchools();
        const hasTemplates = schools.some(school => 
          oldTemplateNames.some(name => 
            school.schoolName.toUpperCase().includes(name.toUpperCase())
          )
        );
        
        if (hasTemplates) {
          console.log('Found template schools, cleaning up...');
          const filteredSchools = schools.filter(school => 
            !oldTemplateNames.some(name => 
              school.schoolName.toUpperCase().includes(name.toUpperCase())
            )
          );
          localStorage.setItem('rn_lab_tech_schools_db', JSON.stringify(filteredSchools));
          console.log('Cleaned up template schools');
        }
      } catch (error) {
        console.error('Error cleaning up template data:', error);
      }
    };
    
    cleanupOldTemplates();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (!formData.schoolName.trim() || !formData.username.trim() || !formData.password.trim()) {
      alert('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    try {
      console.log('=== STARTING SCHOOL REGISTRATION ===');
      const username = formData.username.trim();
      const schoolName = formData.schoolName.trim();
      const registrationDate = new Date().toISOString();

      console.log('Registration data:', { username, schoolName, registrationDate });

      // Check if username already exists in auth service
      const existingUser = authService.findCredentialsByUsername(username);
      console.log('Existing user check:', existingUser);
      
      if (existingUser) {
        throw new Error('Username already exists');
      }

      // Check if school name is a template
      const oldTemplateNames = ['TEMPLATE', 'EXAMPLE'];
      if (oldTemplateNames.some(name => schoolName.toUpperCase().includes(name))) {
        throw new Error('Invalid school name. Please use your actual school name.');
      }

      // Prepare school data with metadata
      const schoolData = {
        username,
        password: formData.password, // Note: In production, ensure this is hashed
        schoolName,
        registrationDate,
        status: 'Pending' as const,
        userType: 'school' as const,
        metadata: {
          createdBy: 'self-registration',
          registrationIP: window.location.hostname,
          userAgent: navigator.userAgent
        }
      };

      console.log('Saving to auth service:', schoolData);
      // Save to auth service
      authService.saveCredentials(schoolData);
      console.log('Successfully saved to auth service');

      // Save to school database with additional metadata
      console.log('Saving to school database...');
      const newSchool = schoolDB.addSchool({
        username,
        password: formData.password, // Note: In production, ensure this is hashed
        schoolName,
        status: 'Pending',
        registrationDate,
        metadata: {
          createdBy: 'self-registration',
          registrationIP: window.location.hostname,
          userAgent: navigator.userAgent
        }
      });
      console.log('Successfully saved to school database:', newSchool);

      // Clear the form
      setFormData({
        schoolName: '',
        username: '',
        password: '',
        confirmPassword: ''
      });

      console.log('School registered with Pending status:', newSchool);
      alert('School registered successfully! Your account is PENDING developer approval. You cannot login until approved.');
      navigate('/login');
    } catch (error: any) {
      alert(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col justify-center py-8 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-4 text-center text-3xl font-bold text-green-400">
          School Registration
        </h2>
        <p className="mt-2 text-center text-sm text-white font-bold">
          Register your school for RN_LAB_TECH platform
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-dark-card py-6 px-4 shadow sm:rounded-lg sm:px-8 border border-dark-border">
          <form className="space-y-4" onSubmit={handleRegister}>
            <div>
              <label htmlFor="schoolName" className="block text-sm font-bold text-white">
                School Name
              </label>
              <div className="mt-1">
                <input
                  id="schoolName"
                  name="schoolName"
                  type="text"
                  required
                  value={formData.schoolName}
                  onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                  className="appearance-none block w-full px-3 py-2 border border-dark-border rounded-md bg-dark-bg text-white placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-bold"
                  placeholder="Enter your school name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-bold text-white">
                Username
              </label>
              <div className="mt-1">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="appearance-none block w-full px-3 py-2 border border-dark-border rounded-md bg-dark-bg text-white placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-bold"
                  placeholder="Choose a username"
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
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="appearance-none block w-full px-3 py-2 border border-dark-border rounded-md bg-dark-bg text-white placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-bold text-white">
                Confirm Password
              </label>
              <div className="mt-1">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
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
                {isLoading ? 'Registering...' : 'Register School'}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-white">
              Already registered?{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-primary hover:text-blue-400 font-bold"
              >
                Login here
              </button>
            </p>
            <button
              onClick={() => {
                console.log('=== CHECKING STORED DATA ===');
                console.log('Database stats:', schoolDB.getStats());
                console.log('All schools in database:', schoolDB.getAllSchools());
                console.log('Pending schools:', schoolDB.getSchoolsByStatus('Pending'));
                alert('Check console for database contents');
              }}
              className="mt-2 bg-gray-600 text-white px-3 py-1 rounded text-xs hover:bg-gray-700"
            >
              🔍 Check Stored Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchoolRegister;