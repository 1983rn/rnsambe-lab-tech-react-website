// Test file to verify authentication system
// This file can be used to test the authentication functionality

import { authService } from '../utils/authService';

// Test functions for authentication system
export const testAuthSystem = () => {
  console.log('🧪 Testing RN_LAB_TECH Authentication System');
  
  // Test 1: Developer login
  console.log('\n1. Testing Developer Login:');
  const devResult = authService.validateLogin('juniornsambe@yahoo.com', 'blessings19831983/', 'developer');
  console.log('Developer login result:', devResult);
  
  // Test 2: Invalid developer login
  console.log('\n2. Testing Invalid Developer Login:');
  const invalidDevResult = authService.validateLogin('wrong@email.com', 'wrongpassword', 'developer');
  console.log('Invalid developer login result:', invalidDevResult);
  
  // Test 3: School first-time login
  console.log('\n3. Testing School First-time Login:');
  const schoolResult = authService.validateLogin('test@school.edu.mw', 'password123', 'school');
  console.log('School first-time login result:', schoolResult);
  
  // Test 4: School returning login with correct password
  console.log('\n4. Testing School Returning Login (Correct Password):');
  const schoolReturnResult = authService.validateLogin('test@school.edu.mw', 'password123', 'school');
  console.log('School returning login result:', schoolReturnResult);
  
  // Test 5: School returning login with wrong password
  console.log('\n5. Testing School Returning Login (Wrong Password):');
  const schoolWrongResult = authService.validateLogin('test@school.edu.mw', 'wrongpassword', 'school');
  console.log('School wrong password result:', schoolWrongResult);
  
  // Test 6: Developer email trying to access school dashboard
  console.log('\n6. Testing Developer Email on School Login:');
  const devOnSchoolResult = authService.validateLogin('juniornsambe@yahoo.com', 'anypassword', 'school');
  console.log('Developer email on school login result:', devOnSchoolResult);
  
  // Test 7: Invalid email format
  console.log('\n7. Testing Invalid Email Format:');
  const invalidEmailResult = authService.validateLogin('invalidemail', 'password', 'school');
  console.log('Invalid email format result:', invalidEmailResult);
  
  // Test 8: Session management
  console.log('\n8. Testing Session Management:');
  if (devResult.success && devResult.userData) {
    authService.createSession(devResult.userData);
    console.log('Session created for developer');
    console.log('Is authenticated:', authService.isAuthenticated());
    console.log('Current user type:', authService.getCurrentUserType());
    console.log('Current session:', authService.getCurrentSession());
    
    authService.logout();
    console.log('After logout - Is authenticated:', authService.isAuthenticated());
  }
  
  console.log('\n✅ Authentication system tests completed!');
};

// Function to clear all stored data (for testing purposes)
export const clearAllAuthData = () => {
  localStorage.removeItem('rn_lab_tech_credentials');
  localStorage.removeItem('rn_lab_tech_session');
  localStorage.removeItem('subscriptions');
  localStorage.removeItem('schoolEmail');
  localStorage.removeItem('schoolName');
  localStorage.removeItem('schoolId');
  console.log('🧹 All authentication data cleared');
};

// Function to view all stored credentials (for debugging)
export const viewStoredCredentials = () => {
  const credentials = authService.getAllCredentials();
  console.log('📋 Stored Credentials:', credentials);
  return credentials;
};

// Export for use in browser console
if (typeof window !== 'undefined') {
  (window as any).testAuthSystem = testAuthSystem;
  (window as any).clearAllAuthData = clearAllAuthData;
  (window as any).viewStoredCredentials = viewStoredCredentials;
}