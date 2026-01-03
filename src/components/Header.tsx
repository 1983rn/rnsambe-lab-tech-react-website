import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../utils/authService';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();
  const currentUserType = authService.getCurrentUserType();
  
  const isActive = (path: string) => location.pathname === path;
  
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      authService.logout();
      navigate('/login');
    }
  };
  
  return (
    <header className="bg-dark-card shadow-lg border-b border-dark-border fixed top-0 left-0 right-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-12">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <img 
                src="/logo.png" 
                alt="RN_LAB_TECH Solutions" 
                className="h-8 w-auto mr-2"
              />
              <div className="bg-purple-600 px-3 py-1 rounded">
                <h1 className="text-lg font-bold text-white">RN_LAB_TECH SOLUTIONS</h1>
              </div>
            </Link>
          </div>
          
          <div className="flex items-center space-x-6">
            <Link 
              to="/" 
              className={`px-3 py-2 rounded-md text-sm font-bold transition-colors ${
                isActive('/') 
                  ? 'bg-primary text-white' 
                  : 'text-dark-text hover:text-primary'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/products" 
              className={`px-3 py-2 rounded-md text-sm font-bold transition-colors ${
                isActive('/products') 
                  ? 'bg-primary text-white' 
                  : 'text-dark-text hover:text-primary'
              }`}
            >
              Products
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {currentUserType === 'developer' && (
                  <Link 
                    to="/developer-dashboard" 
                    className={`px-3 py-2 rounded-md text-sm font-bold transition-colors ${
                      isActive('/developer-dashboard') 
                        ? 'bg-primary text-white' 
                        : 'text-dark-text hover:text-primary'
                    }`}
                  >
                    Developer Dashboard
                  </Link>
                )}
                {currentUserType === 'school' && (
                  <Link 
                    to="/customer-dashboard" 
                    className={`px-3 py-2 rounded-md text-sm font-bold transition-colors ${
                      isActive('/customer-dashboard') 
                        ? 'bg-primary text-white' 
                        : 'text-dark-text hover:text-primary'
                    }`}
                  >
                    School Dashboard
                  </Link>
                )}
              </div>
            ) : (
              <Link 
                to="/login" 
                className={`px-3 py-2 rounded-md text-sm font-bold transition-colors ${
                  isActive('/login') 
                    ? 'bg-primary text-white' 
                    : 'bg-primary text-white hover:bg-blue-700'
                }`}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;