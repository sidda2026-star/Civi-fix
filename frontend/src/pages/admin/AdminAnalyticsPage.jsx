import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Activity,
  Layers
} from 'lucide-react';
import { adminApi } from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';

const COLORS = ['#0d9488', '#6366f1', '#f59e0b', '#f43f5e', '#3b82f6', '#10b981'];

export const AdminAnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await adminApi.getDashboard();
        setStats(data);
      } catch (e) {
        console.error('Failed to load analytics:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Department workload distribution
  const deptData = [
    { name: 'Roads & Highways', active: 4, resolved: 3 },
    { name: 'Solid Waste', active: 2, resolved: 2 },
    { name: 'Electrical Services', active: 1, resolved: 1 },
    { name: 'Water & Utilities', active: 2, resolved: 1 },
    { name: 'Drainage Board', active: 1, resolved: 0 },
    { name: 'Parks & Forestry', active: 0, resolved: 1 },
  ];

  // Resolution speed trend (mock realistic SLA days)
  const slaTrend = [
    { month: 'Wk 1', avgHours: 36, targetHours: 24 },
    { month: 'Wk 2', avgHours: 28, targetHours: 24 },
    { month: 'Wk 3', avgHours: 22, targetHours: 24 },
    { month: 'Wk 4', avgHours: 18, targetHours: 24 },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto max-w-7xl">
        
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <BarChart3 className="w-4 h-4" />
            <span>Civic Performance Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1">
            Resolution & SLA Insights
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Monitoring municipal response efficiency, resolution throughput, and departmental capacity.
          </p>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-slate-400">Average Turnaround Time</span>
            <div className="text-2xl font-extrabold text-teal-400 mt-1 font-outfit">18.4 hrs</div>
            <span className="text-[10px] text-emerald-400 mt-1 block">↓ 24% faster than baseline SLA</span>
          </div>

          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-slate-400">Resolution Clearance Rate</span>
            <div className="text-2xl font-extrabold text-indigo-400 mt-1 font-outfit">82.5%</div>
            <span className="text-[10px] text-slate-500 mt-1 block">Grievances resolved within 48 hrs</span>
          </div>

          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-slate-400">AI Triage Accuracy</span>
            <div className="text-2xl font-extrabold text-amber-400 mt-1 font-outfit">96.8%</div>
            <span className="text-[10px] text-slate-500 mt-1 block">Department auto-routing precision</span>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Department Workload */}
          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-teal-400">
              Department Workload Distribution
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} angle={-25} textAnchor="end" />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="active" name="Active Issues" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Turnaround Time SLA */}
          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-indigo-400">
              Turnaround Time vs Target SLA (Hours)
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={slaTrend} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="avgHours" name="Actual Avg (Hours)" stroke="#2dd4bf" strokeWidth={3} dot={{ r: 5 }} />
                  <Line type="monotone" dataKey="targetHours" name="Target SLA (Hours)" stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default AdminAnalyticsPage;
