import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ListOrdered, 
  Sparkles, 
  AlertTriangle, 
  ArrowRight, 
  Clock, 
  Building2, 
  MapPin, 
  RefreshCw,
  SlidersHorizontal,
  Flame,
  CheckCircle
} from 'lucide-react';
import { adminApi } from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';

export const AdminPriorityQueue = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getPriorityQueue();
      setQueue(data);
    } catch (err) {
      setError(err.message || 'Failed to calculate priority queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Sparkles className="w-4 h-4" />
              <span>Automated Municipal Triage Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1">
              AI Priority Queue
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Dynamic triage ranking based on civic severity weights, pedestrian exposure, and pending SLA duration.
            </p>
          </div>

          <button
            onClick={fetchQueue}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-teal-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Recalculate Rankings</span>
          </button>
        </div>

        {/* AI Disclaimer Alert Card */}
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200/90">
          <Flame className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-amber-300">AI-Assisted Dispatch Ranking:</span>
            <p className="text-slate-300 leading-relaxed">
              Issues are ranked automatically by calculated hazard score. Administrators retain full authority to override priorities or reassign departments.
            </p>
          </div>
        </div>

        {/* Ranked Queue Cards */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
            Calculating optimal civic dispatch order...
          </div>
        ) : queue.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-xs bg-slate-900/60 rounded-3xl border border-slate-800">
            No open grievances in the priority queue.
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((item, index) => {
              const issue = item.issue;
              const rank = index + 1;
              const isTop = rank <= 3;

              return (
                <div
                  key={issue.id}
                  className={`p-5 sm:p-6 rounded-3xl border transition-all shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                    isTop
                      ? 'bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border-amber-500/40'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Rank Badge */}
                    <div
                      className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 font-outfit ${
                        rank === 1
                          ? 'bg-rose-500 text-white font-extrabold shadow-lg shadow-rose-500/30 ring-2 ring-rose-400'
                          : rank === 2
                          ? 'bg-orange-500 text-white font-extrabold shadow-lg shadow-orange-500/30'
                          : rank === 3
                          ? 'bg-amber-500 text-slate-950 font-extrabold shadow-lg shadow-amber-500/30'
                          : 'bg-slate-800 text-slate-400 font-bold border border-slate-700'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-wider font-semibold">Rank</span>
                      <span className="text-base leading-none font-bold">#{rank}</span>
                    </div>

                    {/* Issue Details */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-teal-400">{issue.id}</span>
                        <span className="text-xs text-slate-400">• {issue.category}</span>
                        <SeverityBadge severity={issue.severity} size="sm" showIcon={false} />
                        <StatusBadge status={issue.status} size="sm" />
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {issue.title}
                      </h3>

                      {/* AI Reasoning Pill */}
                      <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-xs text-slate-300">
                        <span className="font-bold text-amber-400 text-[10px] uppercase tracking-wider block mb-0.5">
                          AI Priority Rationale:
                        </span>
                        <p className="leading-relaxed">{item.ai_reasoning}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          <span>{issue.location_name}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{item.recommended_department}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>Pending {item.hours_pending} hours</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Score & Action button */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Hazard Score</div>
                      <div className="text-xl font-extrabold text-teal-400 font-outfit">
                        {item.priority_score}<span className="text-xs text-slate-500 font-normal">/100</span>
                      </div>
                    </div>

                    <Link
                      to={`/admin/issues/${issue.id}`}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
                    >
                      <span>Take Action</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminPriorityQueue;
