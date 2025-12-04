import React from 'react';
import { ShieldCheck, Library } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const SidebarItem = ({ icon: Icon, label, path, active, badge }) => (
  <Link 
    to={path}
    className={`flex items-center justify-between px-6 py-4 cursor-pointer text-sm font-medium transition-colors duration-200 ${
      active 
        ? 'bg-green-50 text-[#2e7d32] border-r-4 border-[#2e7d32]' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    <div className="flex items-center gap-3">
      <Icon size={20} />
      <span>{label}</span>
    </div>
    {badge && (
      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold">
        {badge}
      </span>
    )}
  </Link>
);

const Sidebar = () => {
  const location = useLocation();

  // Helper to check active state
  const isActive = (path) => {
    if (path === '/generate-report') {
      return location.pathname.includes('/step');
    }
    return location.pathname === path;
  };

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0 z-10 pt-16 shadow-sm">
      <div className="flex-1 py-6">
        <div className="px-6 pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">
          Management
        </div>
        
        <SidebarItem 
          icon={Library} 
          label="Add Framework" 
          path="/add-framework"
          active={isActive('/add-framework')} 
        />

        <div className="mt-8 px-6 pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">
          Compliance
        </div>

        <SidebarItem 
          icon={ShieldCheck} 
          label="Generate Report" 
          path="/step/1"
          active={isActive('/generate-report')} 
          badge="PRO"
        />
      </div>
    </div>
  );
};

export default Sidebar;