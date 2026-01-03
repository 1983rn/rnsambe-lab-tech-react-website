import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-card text-dark-text border-t border-dark-border">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary">RN_LAB_TECH</h3>
            <p className="text-dark-muted">
              Professional EdTech solutions for Malawi's educational institutions.
              Supporting Agenda 2063's vision for quality education and STEM competencies.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary">Products</h3>
            <ul className="space-y-2 text-dark-muted">
              <li>School Progress Reporting System</li>
              <li>School Grant Management System</li>
              <li>Discipline & Talent Identification Software</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary">Contact</h3>
            <div className="text-dark-muted space-y-2">
              <p><a href="tel:+265991332952" className="hover:text-primary transition-colors">📞 Calls: +265 991 332 952</a></p>
              <p><a href="https://wa.me/265999630132" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">💬 WhatsApp: +265 999 630 132</a></p>
              <p><a href="mailto:robertnsambe@gmail.com" className="hover:text-primary transition-colors">📧 Email: robertnsambe@gmail.com</a></p>
              <p className="mt-4 text-sm">Currency: MWK | All services subscription-based</p>
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-dark-border text-center text-dark-muted">
          <p>&copy; 2025 RN_LAB_TECH. All rights reserved. Supporting Agenda 2063's education goals.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;