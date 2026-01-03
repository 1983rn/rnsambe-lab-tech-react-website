import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Products from './pages/Products';
import DatabaseDebug from './pages/DatabaseDebug';
import QuickDebug from './pages/QuickDebug';
import SchoolRegister from './pages/SchoolRegister';
import DevLogin from './pages/DevLogin';
import SchoolApproval from './pages/SchoolApproval';
import SubscriptionManagement from './pages/SubscriptionManagement';
import DeveloperDashboard from './pages/DeveloperDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Login from './pages/Login';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark-bg pt-12">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/login" element={<Login />} />
            <Route path="/debug-db" element={<DatabaseDebug />} />
            <Route path="/quick-debug" element={<QuickDebug />} />
            <Route path="/register" element={<SchoolRegister />} />
            <Route path="/dev-access-portal" element={<DevLogin />} />
            <Route 
              path="/developer-dashboard" 
              element={
                <ProtectedRoute requiredUserType="developer">
                  <DeveloperDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/school-approval" 
              element={
                <ProtectedRoute requiredUserType="developer">
                  <SchoolApproval />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/subscription-management" 
              element={
                <ProtectedRoute requiredUserType="developer">
                  <SubscriptionManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/customer-dashboard" 
              element={
                <ProtectedRoute requiredUserType="school">
                  <CustomerDashboard />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;