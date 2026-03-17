import React, { useState } from 'react';
import { Shield, User, Lock, EyeOff, Eye } from 'lucide-react';
import { User as AppUser } from '../types';

interface LoginProps {
  onLogin: (user: AppUser) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123456');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
          role: 'ADMIN',
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(payload.message ?? 'Dang nhap that bai');
        return;
      }

      if (!payload.success || !payload.userId) {
        setErrorMessage(payload.message ?? 'Dang nhap that bai');
        return;
      }

      onLogin({
        id: String(payload.userId),
        name: username,
        role: payload.role?.toLowerCase() === 'student' ? 'student' : 'admin',
      });
    } catch {
      setErrorMessage('Khong the ket noi den backend API');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Abstract background pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md z-10">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-blue-50 p-3 rounded-full mr-3">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-xl font-semibold text-slate-800">TMS - Training Management System</h1>
        </div>

        <h2 className="text-center text-lg font-medium text-slate-700 mb-6">Admin Dashboard Login</h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Username"
              required
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="block w-full pl-10 pr-10 py-2 border border-slate-300 rounded-md leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Password"
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <Eye className="h-5 w-5 text-slate-400 hover:text-slate-500" />
              ) : (
                <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-500" />
              )}
            </button>
          </div>

          {errorMessage && (
            <p className="text-sm text-red-600">{errorMessage}</p>
          )}

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1e5b9e] hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {isSubmitting ? 'Dang dang nhap...' : 'Dang nhap Admin'}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <a href="#" className="text-sm text-slate-500 hover:text-slate-700">
            Forgot Password?
          </a>
        </div>

        <div className="mt-8 text-center text-xs text-slate-400">
          <p>© 2024 TMS. All rights reserved.</p>
          <p className="mt-1">Privacy Policy | Terms of Service</p>
        </div>
      </div>
    </div>
  );
}
