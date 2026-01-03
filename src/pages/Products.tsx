import React from 'react';

const Products: React.FC = () => {
  const products = [
    {
      id: 1,
      name: 'School Progress Reporting System',
      status: 'Live & Operational',
      releaseDate: 'Wednesday, 30 December 2025',
      url: 'https://rnsambe-school-reporting-system.onrender.com',
      description: 'A modern, secure, web-based solution that helps schools manage student results accurately and efficiently—far more reliable than Excel-based systems.',
      features: [
        'Fast & Easy Data Entry (automated calculations)',
        'Instant Professional Report Cards',
        'Automatic Performance Rankings: Humanities, Languages, Sciences',
        'Smart learner progress analysis',
        'Secure online data storage & backup'
      ],
      isLive: true
    },
    {
      id: 2,
      name: 'School Grant Management System',
      status: 'In Development',
      releaseDate: 'Coming Soon',
      url: '#',
      description: 'Comprehensive system for managing school grants, funding applications, and financial accountability reporting.',
      features: [
        'Grant allocation tracking',
        'Budget integration',
        'Expenditure control & alerts',
        'Mismanagement prevention',
        'Auto-generated Official Government of Malawi Payment Vouchers',
        'Real-time balance sheet generation',
        'Accountability',
        'Transparency',
        'Compliance with government funding requirements'
      ],
      isLive: false
    },
    {
      id: 3,
      name: 'Discipline & Talent Identification Software',
      status: 'In Development',
      releaseDate: 'Coming Soon',
      url: '#',
      description: 'Advanced system for tracking student behavior, identifying talents, and supporting holistic student development.',
      features: [
        'Behavioral tracking and analysis',
        'Talent identification algorithms',
        'Student development planning',
        'Parent and teacher collaboration',
        'Performance correlation analysis'
      ],
      isLive: false
    }
  ];

  return (
    <div className="py-8 bg-dark-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-400 mb-2">Our Products</h1>
          <p className="text-lg text-white font-bold mb-4">
            Professional EdTech solutions designed for Malawi's educational institutions
          </p>
          
          <div className="bg-yellow-900 border-l-4 border-yellow-400 p-3 mb-6 text-left max-w-4xl mx-auto">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-200 font-bold">
                  <strong>⚠ Important Notice:</strong> All RN_LAB_TECH applications are paid subscription services. 
                  Schools must subscribe before accessing full features. Demo/Limited preview options may be available.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-dark-card rounded-lg shadow-lg overflow-hidden border border-dark-border">
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-bold text-green-400">{product.name}</h2>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                    product.isLive 
                      ? 'bg-green-900 text-green-200' 
                      : 'bg-yellow-900 text-yellow-200'
                  }`}>
                    {product.isLive ? '✅' : '🚧'} {product.status}
                  </div>
                </div>
                
                <p className="text-white font-bold mb-2">
                  <strong>Release Date:</strong> {product.releaseDate}
                </p>
                
                {product.isLive && (
                  <div className="mb-3">
                    <p className="text-sm text-white font-bold mb-2">Access URL:</p>
                    <button
                      onClick={() => {
                        alert('To access the product please login');
                        window.location.href = '/login';
                      }}
                      className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition duration-300 font-bold"
                    >
                      To access the product please login
                    </button>
                  </div>
                )}
                
                <p className="text-white font-bold mb-4">{product.description}</p>
                
                <div>
                  <h3 className="text-lg font-bold text-green-400 mb-2">Core Features:</h3>
                  <ul className="space-y-1">
                    {product.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <svg className="h-5 w-5 text-green-400 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-white font-bold">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="mt-4 pt-4 border-t border-dark-border">
                  <div className="flex flex-wrap gap-4">
                    <div className="text-sm text-white font-bold">
                      <strong>Placement:</strong> Products Page, Home Page (Featured), Client Login section
                    </div>
                    <div className="text-sm text-white font-bold">
                      <strong>Access Control:</strong> Subscription required for full access
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 bg-dark-card rounded-lg shadow-lg p-6 border border-dark-border">
          <h2 className="text-2xl font-bold text-green-400 mb-4">Subscription Model</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Flexible Billing</h3>
              <p className="text-white font-bold">Monthly, Termly, or Annual subscription cycles</p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Automatic Management</h3>
              <p className="text-white font-bold">Access disabled automatically if subscription expires</p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-green-400 mb-2">Full Visibility</h3>
              <p className="text-white font-bold">Subscription status visible to Developer and School Admin</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;