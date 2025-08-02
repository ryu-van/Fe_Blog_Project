// pages/BlogAdminDashboard.tsx
import React, { useState } from 'react';
import Sidebar from '../../components/admin/layouts/sidebar';
import Header from '../../components/admin/layouts/header';
import { Outlet } from 'react-router-dom';
const BlogAdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
      <div className="flex-1 lg:ml-0">
        <Header setSidebarOpen={setSidebarOpen} />
        <Outlet/>
      </div>
    </div>
  );
};

export default BlogAdminDashboard;
