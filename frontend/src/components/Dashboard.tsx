import React from 'react';
import { BookOpen, Users, ClipboardList } from 'lucide-react';

export default function Dashboard() {
  const stats = [
    {
      title: 'Tổng số khóa học',
      value: '128',
      change: '+5 this month',
      icon: BookOpen,
      color: 'bg-blue-500',
    },
    {
      title: 'Tổng số học viên',
      value: '4,520',
      change: '+120 this week',
      icon: Users,
      color: 'bg-emerald-500',
    },
    {
      title: 'Tổng số đăng ký khóa học',
      value: '10,895',
      change: '+340 today',
      icon: ClipboardList,
      color: 'bg-purple-500',
    },
  ];

  const activities = [
    { time: '10:30 AM', text: 'Nguyễn Văn A đã đăng ký khóa học "Lập trình Web cơ bản".' },
    { time: '09:45 AM', text: 'Trần Thị B hoàn thành khóa học "Kỹ năng giao tiếp".' },
    { time: '09:15 AM', text: 'Khóa học mới "Data Science nhập môn" đã được tạo.' },
    { time: 'Yesterday', text: 'Phạm Minh C cập nhật thông tin cá nhân.' },
    { time: 'Yesterday', text: 'Hệ thống đã sao lưu dữ liệu thành công.' },
  ];

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard Overview</h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
          Generate Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className={`${stat.color} rounded-xl p-6 text-white shadow-lg relative overflow-hidden`}>
              <div className="absolute top-0 right-0 -mr-4 -mt-4 opacity-20">
                <Icon className="w-32 h-32" />
              </div>
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <h3 className="text-white/80 text-sm font-medium mb-1">{stat.title}</h3>
                <div className="text-4xl font-bold mb-2 tracking-tight">{stat.value}</div>
                <div className="text-white/80 text-sm flex items-center">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-medium mr-2">
                    {stat.change}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
          <h2 className="text-lg font-semibold text-slate-800">Recent Activity</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {activities.map((activity, index) => (
            <div key={index} className="px-6 py-4 flex items-start hover:bg-slate-50 transition-colors">
              <div className="min-w-[100px] text-sm font-medium text-slate-500 pt-0.5">
                {activity.time}
              </div>
              <div className="flex-1 text-slate-700 text-sm">
                {activity.text}
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 text-center">
          <button className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
            View All Activity
          </button>
        </div>
      </div>
    </div>
  );
}
