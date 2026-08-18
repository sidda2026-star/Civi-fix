import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  ListOrdered, 
  BarChart3, 
  MapPin, 
  Settings, 
  ShieldCheck,
  Zap,
  RefreshCw
} from 'lucide-react';
import { adminApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';

export const AdminSidebar = () => {
  const { showToast } = useNotification();

  const handleReset = async () => {
    try {
      await adminApi.seedData(true);
      showToast('Database reset with 10 synthetic demo records!', 'success');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (e) {
      showToast('Error resetting data: ' + e.message, 'error');
    }
  };

  const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/issues', icon: FileText, label: 'All Issues' },
    { to: '/admin/priority-queue', icon: ListOrdered, label: 'AI Priority Queue', badge: 'AI' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/map', icon: MapPin, label: 'Civic Map' },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 min-h-[calc(100vh-4rem)] p-4">
      {/* Header */}
      <div className="px-3 py-2 mb-6">
        <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Administration Portal</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-0.5">Municipal Control & Triage</p>
      </div>

      {/* Navigation Links */}
      <nav className="space-y-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Quick Seeder Tool */}
      <div className="pt-4 border-t border-slate-800 space-y-2">
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs">
          <div className="flex items-center gap-1.5 text-teal-400 font-semibold mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Hackathon Demo Mode</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Quickly re-populate synthetic issues with GPS coordinates.
          </p>
          <button
            onClick={handleReset}
            className="w-full mt-2.5 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
          >
            <RefreshCw className="w-3 h-3 text-teal-400" />
            <span>Load Demo Data</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
