import React from 'react';
import { Search, Bell, User } from 'lucide-react';
import { User as AppUser } from '../types';

interface TopbarProps {
  user: AppUser;
}

export default function Topbar({ user }: TopbarProps) {
  return (
    <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div className="flex-1 flex items-center">
        <div className="relative w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
            placeholder="Search..."
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 text-slate-400 hover:text-slate-500 hover:bg-slate-100 rounded-full transition-colors relative">
          <Bell className="h-6 w-6" />
          <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>

        <div className="flex items-center space-x-3 border-l border-slate-200 pl-4">
          <div className="flex flex-col text-right">
            <span className="text-sm font-medium text-slate-700">{user.name}</span>
            <span className="text-xs text-slate-500">{user.role === 'admin' ? 'Administrator' : 'Student'}</span>
          </div>
          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
            <User className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  );
}
