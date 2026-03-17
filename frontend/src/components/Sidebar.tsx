import React from 'react';
import { Home, BookOpen, Users, ClipboardList, BarChart2, LogOut, Settings } from 'lucide-react';
import { Tab } from '../types';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'courses', label: 'Quản lý khóa học', icon: BookOpen },
    { id: 'students', label: 'Quản lý học viên', icon: Users },
    { id: 'registrations', label: 'Quản lý đăng ký khóa học', icon: ClipboardList },
    { id: 'analytics', label: 'Thống kê', icon: BarChart2 },
  ];

  return (
    <div className="w-64 bg-[#1a2332] text-slate-300 flex flex-col h-full border-r border-slate-800">
      <div className="p-6 flex items-center space-x-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <BookOpen className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-wide">TMS Admin</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-[#2a364a] text-blue-400 border-l-4 border-blue-500'
                  : 'hover:bg-[#2a364a] hover:text-white border-l-4 border-transparent'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors hover:bg-[#2a364a] hover:text-white text-slate-400">
          <Settings className="w-5 h-5" />
          <span className="font-medium">Cài đặt</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors hover:bg-red-900/30 hover:text-red-400 text-slate-400"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}
