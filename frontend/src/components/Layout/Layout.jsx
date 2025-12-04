import React from 'react';
import TopNav from './TopNav';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans">
      <TopNav />
      <Sidebar />
      {/* ml-64 to push content right, pt-24 for top nav spacing */}
      <div className="ml-64 pt-24 px-10 max-w-7xl mx-auto">
        {children}
      </div>
    </div>
  );
};

export default Layout;