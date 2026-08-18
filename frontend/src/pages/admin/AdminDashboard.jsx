import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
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
  FileText, 
  Clock, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  MapPin,
  TrendingUp
} from 'lucide-react';
import { adminApi, aiApi } from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';

const STATUS_COLORS = {
  'Submitted': '#3b82f6',
  'Under Review': '#a855f7',
  'Assigned': '#6366f1',
  'In Progress': '#f59e0b',
  'Resolved': '#10b981',
  'Rejected': '#f43f5e',
};

const SEVERITY_COLORS = {
  'Critical': '#f43f5e',
  'High': '#f97316',
  'Medium': '#f59e0b',
  'Low': '#10b981',
};

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // AI Situation Overview
  const [aiOverview, setAiOverview] = useState(null);
  const [generatingOverview, setGeneratingOverview] = useState(false);
  const [overviewError, setOverviewError] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateOverview = async () => {
    if (!stats) return;
    setGeneratingOverview(true);
    setOverviewError(null);
    try {
      const result = await aiApi.getDashboardOverview({
        total_reports: stats.total_reports,
        new_reports: stats.new_reports,
        in_progress: stats.in_progress,
        resolved: stats.resolved,
        high_priority_count: stats.high_priority_count,
        category_counts: stats.category_counts,
        status_counts: stats.status_counts,
      });
      setAiOverview(result);
    } catch (err) {
      setOverviewError('AI Overview generation failed. Please try again.');
    } finally {
      setGeneratingOverview(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Format Recharts data
  const categoryData = stats
    ? Object.entries(stats.category_counts || {}).map(([name, count]) => ({
        name,
        count,
      }))
    : [];

  const statusData = stats
    ? Object.entries(stats.status_counts || {}).map(([name, value]) => ({
        name,
        value,
        color: STATUS_COLORS[name] || '#94a3b8',
      }))
    : [];

  const severityData = stats
    ? Object.entries(stats.severity_counts || {}).map(([name, count]) => ({
        name,
        count,
        color: SEVERITY_COLORS[name] || '#94a3b8',
      }))
    : [];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto max-w-7xl">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Municipal Operations Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1">
              CivicFix Admin Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              AI-assisted triage, resolution management, and civic health metrics.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-teal-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Stats</span>
            </button>

            <Link
              to="/admin/priority-queue"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Priority Queue</span>
            </Link>
          </div>
        </div>

        {/* TOP STATS CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          
          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-slate-400">Total Reports</span>
            <div className="text-2xl font-extrabold text-white mt-1 font-outfit">
              {loading ? '...' : stats?.total_reports}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">All-time complaints</span>
          </div>

          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-blue-400">New Reports</span>
            <div className="text-2xl font-extrabold text-blue-400 mt-1 font-outfit">
              {loading ? '...' : stats?.new_reports}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Pending initial review</span>
          </div>

          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-amber-400">In Progress</span>
            <div className="text-2xl font-extrabold text-amber-400 mt-1 font-outfit">
              {loading ? '...' : stats?.in_progress}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Assigned or active</span>
          </div>

          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-emerald-400">Resolved</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-outfit">
              {loading ? '...' : stats?.resolved}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Completed work</span>
          </div>

          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-lg">
            <span className="text-xs font-medium text-rose-400">High / Critical</span>
            <div className="text-2xl font-extrabold text-rose-400 mt-1 font-outfit">
              {loading ? '...' : stats?.high_priority_count}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Urgent public risk</span>
          </div>

        </div>

        {/* RECHARTS VISUALIZATIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: Issues by Category */}
          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-teal-400">
                Issues by Category
              </h3>
              <span className="text-xs text-slate-500">Distribution</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#94a3b8', fontSize: 10 }} 
                    angle={-25} 
                    textAnchor="end" 
                  />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#2dd4bf' }}
                  />
                  <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Issues by Status (Pie Chart) */}
          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-indigo-400">
                Issues by Status
              </h3>
              <span className="text-xs text-slate-500">Workflow State</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} 
                  />
                  <Legend 
                    wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* ── AI SITUATION OVERVIEW ── */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 p-6 sm:p-7 rounded-3xl border border-indigo-500/30 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white font-outfit">🤖 AI Situation Overview</h3>
                  {aiOverview && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {aiOverview.is_ai_fallback ? 'Heuristic' : 'AI GENERATED'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">Real-time municipal intelligence summary based on live database statistics.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleGenerateOverview}
              disabled={generatingOverview || loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 self-start sm:self-auto"
            >
              {generatingOverview ? (
                <><TrendingUp className="w-3.5 h-3.5 animate-pulse" /><span>Generating Overview...</span></>
              ) : (
                <><Sparkles className="w-3.5 h-3.5" /><span>Generate AI Overview</span></>
              )}
            </button>
          </div>

          {overviewError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{overviewError}</span>
              <button onClick={() => setOverviewError(null)} className="ml-auto text-[10px] underline">Dismiss</button>
            </div>
          )}

          {!aiOverview && !generatingOverview && !overviewError && (
            <div className="text-center py-6 text-slate-500 text-xs">
              <Sparkles className="w-8 h-8 mx-auto mb-2 text-indigo-500/40" />
              <p>Click <span className="text-indigo-400 font-semibold">Generate AI Overview</span> to get an intelligent summary of the current civic situation from real database statistics.</p>
            </div>
          )}

          {aiOverview && (
            <div className="space-y-3 animate-fadeIn">
              <h4 className="font-bold text-white text-sm">{aiOverview.headline}</h4>
              <ul className="space-y-2">
                {aiOverview.summary_bullets?.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="text-indigo-400 mt-0.5 shrink-0">▸</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              {aiOverview.executive_takeaway && (
                <div className="bg-indigo-500/8 border border-indigo-500/25 rounded-xl p-3.5 text-xs">
                  <span className="text-indigo-300 font-bold uppercase tracking-wider text-[10px] block mb-1">Executive Takeaway</span>
                  <p className="text-slate-200 font-medium">{aiOverview.executive_takeaway}</p>
                </div>
              )}
              <p className="text-[10px] text-slate-600 text-right">
                Generated at {new Date(aiOverview.ai_generated_at).toLocaleTimeString()}
              </p>
            </div>
          )}
        </div>

        {/* RECENT ISSUES ACTION LIST */}
        <div className="bg-slate-900/80 p-6 sm:p-7 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white font-outfit">
                Recent Civic Grievances
              </h3>
              <p className="text-xs text-slate-400">Immediate action and status review</p>
            </div>
            <Link
              to="/admin/issues"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View All Issues Table</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-800/80">
            {stats?.recent_issues?.map((issue) => (
              <div
                key={issue.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/40 px-2 rounded-xl transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-400">{issue.id}</span>
                    <span className="text-xs text-slate-400">• {issue.category}</span>
                    <SeverityBadge severity={issue.severity} size="sm" showIcon={false} />
                    <StatusBadge status={issue.status} size="sm" />
                  </div>
                  <h4 className="text-xs sm:text-sm font-semibold text-white">
                    {issue.title}
                  </h4>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{issue.location_name}</span>
                  </div>
                </div>

                <Link
                  to={`/admin/issues/${issue.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors flex items-center gap-1.5 self-start sm:self-auto shrink-0"
                >
                  <span>Review & Act</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;
