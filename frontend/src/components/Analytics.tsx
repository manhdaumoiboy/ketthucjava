import React from 'react';
import { BookOpen, Users } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function Analytics() {
  const barData = [
    { name: 'Web Development', students: 450 },
    { name: 'Data Science', students: 380 },
    { name: 'Digital Marketing', students: 310 },
    { name: 'UX/UI Design', students: 260 },
    { name: 'Project Management', students: 190 },
  ];

  const pieData = [
    { name: 'Web Development', value: 450, color: '#1d4ed8' },
    { name: 'Data Science', value: 380, color: '#0d9488' },
    { name: 'Digital Marketing', value: 310, color: '#6ee7b7' },
    { name: 'UX/UI Design', value: 260, color: '#94a3b8' },
    { name: 'Project Management', value: 190, color: '#93c5fd' },
  ];

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-full">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Statistics and Analytics Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1e5b9e] rounded-xl p-6 text-white shadow-md relative overflow-hidden flex items-center justify-between">
          <div>
            <h3 className="text-white/80 text-sm font-medium mb-1">Tổng số khóa học</h3>
            <div className="text-5xl font-bold tracking-tight">84</div>
          </div>
          <div className="opacity-50">
            <BookOpen className="w-16 h-16" />
          </div>
        </div>

        <div className="bg-[#148287] rounded-xl p-6 text-white shadow-md relative overflow-hidden flex items-center justify-between">
          <div>
            <h3 className="text-white/80 text-sm font-medium mb-1">Tổng số học viên</h3>
            <div className="text-5xl font-bold tracking-tight">3,245</div>
          </div>
          <div className="opacity-50">
            <Users className="w-16 h-16" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Số lượng học viên theo khóa học</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" />
                <YAxis dataKey="name" type="category" width={120} stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="students" fill="#1d4ed8" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center text-sm text-slate-500 mt-4">Số lượng học viên</div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Top 5 khóa học có nhiều học viên nhất</h2>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}\n(${value})`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-600">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                <span className="truncate">{item.name}: {Math.round((item.value / 1590) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-500 mt-8">
        © 2024 Training Management System. All rights reserved.
      </div>
    </div>
  );
}
