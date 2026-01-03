import React from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../utils/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredUserType?: 'developer' | 'school';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredUserType }) => {
  const session = authService.getCurrentSession();
  
  // Check if user has a valid session
  if (!session?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // For schools, check the new schoolDB directly
  if (session.userType === 'school') {
    const schoolDBData = localStorage.getItem('rn_lab_tech_schools_db');
    if (!schoolDBData) {
      return <Navigate to="/login" replace />;
    }
    
    const schools = JSON.parse(schoolDBData);
    const school = schools.find((s: any) => s.username === session.username);
    
    if (!school || school.status !== 'Approved') {
      return <Navigate to="/login" replace />;
    }
  }

  // Check if user has the required user type
  if (requiredUserType && session.userType !== requiredUserType) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;