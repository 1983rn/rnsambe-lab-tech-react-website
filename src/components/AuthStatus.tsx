import React from 'react';
import { authService } from '../utils/authService';

const AuthStatus: React.FC = () => {
  const isAuthenticated = authService.isAuthenticated();
  const session = authService.getCurrentSession();

  if (!isAuthenticated || !session) {
    return (
      <div className="bg-yellow-900 border border-yellow-700 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <span className="text-yellow-400 text-xl">⚠️</span>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-bold text-yellow-200">Not Authenticated</h3>
            <p className="text-sm text-yellow-300">Please login to access your dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-green-900 border border-green-700 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <span className="text-green-400 text-xl">✅</span>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-bold text-green-200">Authenticated</h3>
            <p className="text-sm text-green-300">
              Logged in as: {session.username} ({session.userType === 'developer' ? 'Developer' : 'School Admin'})
            </p>
            {session.schoolName && (
              <p className="text-sm text-green-300">School: {session.schoolName}</p>
            )}
            <p className="text-xs text-green-400">
              Login time: {session.loginTime ? new Date(session.loginTime).toLocaleString() : 'Unknown'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthStatus;