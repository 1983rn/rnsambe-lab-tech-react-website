import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const checkAccess = () => {
    const schoolName = localStorage.getItem('schoolName');
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    
    if (!schoolName) {
      alert('Please login first to access the system.');
      return '/login';
    }
    
    const approvedSubscription = subscriptions.find((sub: any) => 
      sub.schoolName === schoolName && sub.productId === '1' && sub.status === 'Approved'
    );
    
    if (!approvedSubscription) {
      alert('Please subscribe and get approval from the developer to access this system.');
      return '/login';
    }
    
    return 'https://rnsambe-school-reporting-system.onrender.com';
  };

  const handleAccessClick = (e: React.MouseEvent) => {
    e.preventDefault();
    window.location.href = '/login';
  };
  return (
    <div className="bg-dark-bg">
      <div className="relative" style={{backgroundImage: 'url(/background.png)', backgroundSize: 'cover', backgroundPosition: 'center'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-orange-900 mb-4 bg-gray-200 bg-opacity-80 px-4 py-2 rounded">
              RN_LAB_TECH
            </h1>
            <p className="text-2xl md:text-3xl text-orange-900 mb-6 font-bold bg-gray-200 bg-opacity-80 px-4 py-2 rounded">
              Professional EdTech Web Platform
            </p>
            <p className="text-xl text-orange-900 mb-6 max-w-3xl mx-auto font-bold bg-gray-200 bg-opacity-80 px-4 py-2 rounded">
              Modern, secure, web-based solutions for Malawi's educational institutions.
              Supporting Agenda 2063's vision for quality education and STEM competencies.
            </p>
            
            <div className="space-x-4">
              <Link
                to="/products"
                className="bg-green-600 text-black px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition duration-300"
              >
                View Products
              </Link>
              <Link
                to="/login"
                className="border-2 border-transparent bg-green-600 text-black px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition duration-300"
              >
                Client Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-yellow-900 border-l-4 border-yellow-400 p-3">
        <div className="max-w-7xl mx-auto">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-200 font-bold">
                <strong>Important Notice:</strong> All RN_LAB_TECH applications are paid subscription services.
                Schools must subscribe before accessing full features.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="py-12 bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-green-400 mb-3">Featured Product</h2>
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-900 text-green-200">
              ✅ Live & Operational
            </div>
          </div>
          
          <div className="bg-dark-card rounded-lg shadow-lg p-6 border border-dark-border mb-12">
            <div className="text-center mb-4">
              <h3 className="text-2xl font-bold text-green-400 mb-2">
                School Progress Reporting System
              </h3>
              <p className="text-white font-bold mb-3">Release Date: Wednesday, 30 December 2025</p>
              <button
                onClick={handleAccessClick}
                className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition duration-300 font-bold"
              >
                To access the product please login
              </button>
            </div>
            
            <p className="text-white font-bold mb-4 text-center max-w-3xl mx-auto">
              A modern, secure, web-based solution that helps schools manage student results 
              accurately and efficiently—far more reliable than Excel-based systems.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="bg-blue-900 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h4 className="font-bold text-white">Fast & Easy Data Entry</h4>
                <p className="text-sm text-white font-bold">Automated calculations</p>
              </div>
              
              <div className="text-center">
                <div className="bg-blue-900 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h4 className="font-bold text-white">Professional Report Cards</h4>
                <p className="text-sm text-white font-bold">Instant generation</p>
              </div>
              
              <div className="text-center">
                <div className="bg-blue-900 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h4 className="font-bold text-white">Performance Rankings</h4>
                <p className="text-sm text-white font-bold">Humanities, Languages, Sciences</p>
              </div>
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-green-400 mb-3">Upcoming Products</h2>
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-yellow-900 text-yellow-200">
              🚧 In Development
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-dark-card rounded-lg shadow-lg p-6 border border-dark-border">
              <h3 className="text-xl font-bold text-green-400 mb-2">
                School Grant Management System
              </h3>
              <p className="text-white font-bold mb-4">
                Comprehensive grant management solution for tracking funding, budgets, and compliance.
              </p>
              <div className="text-center">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-yellow-900 text-yellow-200">
                  Coming Soon
                </span>
              </div>
            </div>
            
            <div className="bg-dark-card rounded-lg shadow-lg p-6 border border-dark-border">
              <h3 className="text-xl font-bold text-green-400 mb-2">
                Discipline & Talent Identification Software
              </h3>
              <p className="text-white font-bold mb-4">
                Advanced system for tracking student behavior and identifying talents.
              </p>
              <div className="text-center">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-yellow-900 text-yellow-200">
                  Coming Soon
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="py-12 bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-green-400 mb-3">Platform Features</h2>
            <p className="text-lg text-white font-bold">Comprehensive EdTech SaaS ecosystem</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-green-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Secure & Compliant</h3>
              <p className="text-white font-bold">SSL encryption, role-based access, audit logs</p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2-2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Usage Analytics</h3>
              <p className="text-white font-bold">Real-time user tracking and engagement metrics</p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Subscription Management</h3>
              <p className="text-white font-bold">Automated billing, MWK currency support</p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Scalable Architecture</h3>
              <p className="text-white font-bold">Cloud-based, future-proof design</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;