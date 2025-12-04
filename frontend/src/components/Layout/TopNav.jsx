import React from 'react';
import { User, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

const TopNav = () => {
  return (
    <div className="h-16 bg-[#2e7d32] shadow-md flex items-center justify-between px-8 fixed top-0 left-0 right-0 z-20">
      
      {/* Clickable Heading with Leaf Logo */}
      <Link to="/" className="text-xl font-bold text-white hover:opacity-90 cursor-pointer transition-opacity flex items-center gap-3">
        {/* White Leaf Icon */}
        <Leaf className="text-white" size={28} strokeWidth={2.5} />
        HERTZWAVE COMPLIANCE
      </Link>

      <div className="flex items-center gap-4">
         <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 backdrop-blur-sm">
            <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></div>
            Consultant Mode
         </span>
         
         <div className="flex items-center gap-2 cursor-pointer hover:bg-white/10 p-2 rounded-lg transition-colors">
            <div className="w-8 h-8 bg-white text-[#2e7d32] rounded-full flex items-center justify-center font-bold shadow-sm">A</div>
            <div className="text-sm text-white font-medium">Admin</div>
         </div>
      </div>
    </div>
  );
};

export default TopNav;