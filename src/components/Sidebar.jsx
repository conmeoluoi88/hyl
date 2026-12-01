import React from 'react';
import { LayoutDashboard, Truck, Fuel, Receipt, Users } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'dashboard', label: 'Tổng quan giám đốc', icon: LayoutDashboard },
    { id: 'trips', label: 'Bảng kê chuyến (Doanh thu)', icon: Truck },
    { id: 'fuel', label: 'Quản lý chi phí xăng dầu', icon: Fuel },
    { id: 'vetc', label: 'VETC & Sửa chữa', icon: Receipt },
    { id: 'payroll', label: 'Bảng lương lái xe', icon: Users },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 dark:bg-obsidian-card border-r border-slate-800 dark:border-obsidian-border text-white flex flex-col shrink-0">
      <div className="p-5 border-b border-slate-800 dark:border-obsidian-border flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-extrabold text-white shadow-lg shadow-emerald-500/20">
          HYL
        </div>
        <div>
          <div className="font-bold tracking-wide text-sm">HYL LOGISTICS</div>
          <div className="text-[11px] text-emerald-400 font-medium">TMS Management</div>
        </div>
      </div>

      <nav className="p-3 space-y-1.5 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 dark:border-obsidian-border text-xs text-slate-400">
        <div className="flex items-center gap-2 text-emerald-400 font-medium mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Supabase Cloud Active
        </div>
        <div>MST: 0901178849</div>
      </div>
    </aside>
  );
}
