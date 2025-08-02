import React from 'react';
import {
  Home, FileText, Users, MessageSquare, BarChart3,
  Tags, Image, Settings, X, LogOut
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (value: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const menuItems = [
    { path: '/admin/dashboard', name: 'Dashboard', icon: Home },
    { path: '/admin/posts', name: 'Bài Viết', icon: FileText },
    { path: '/admin/users', name: 'Người Dùng', icon: Users },
    { path: '/admin/comments', name: 'Comments', icon: MessageSquare },
    { path: '/admin/analytics', name: 'Analytics', icon: BarChart3 },
    { path: '/admin/categories', name: 'Categories', icon: Tags },
    { path: '/admin/media', name: 'Media', icon: Image },
    { path: '/admin/settings', name: 'Settings', icon: Settings }
  ];

  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <h2 className="text-xl font-bold text-gray-800">BlogBox</h2>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded-md hover:bg-gray-100">
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
        <button className="w-full flex items-center px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
          <LogOut className="w-5 h-5 mr-3" />
          Đăng Xuất
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
