import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusCircle, 
  FileText, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  MapPin, 
  Sparkles,
  Calendar,
  Layers,
  AlertCircle
} from 'lucide-react';
import { issueApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';

export const ResidentDashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserIssues = async () => {
      try {
        setLoading(true);
        const data = await issueApi.getAll({ reporter_email: user?.email || 'resident@civicfix.demo' });
        setIssues(data);
      } catch (err) {
        setError(err.message || 'Failed to load your civic reports.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserIssues();
  }, [user]);

  const totalReports = issues.length;
  const openIssues = issues.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected').length;
  const resolvedIssues = issues.filter((i) => i.status === 'Resolved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* HERO WELCOME BANNER */}
      <div className="relative rounded-3xl bg-gradient-to-r from-teal-900/60 via-slate-900 to-indigo-950/60 border border-teal-500/20 p-6 sm:p-10 shadow-2xl overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Resident Grievance Portal</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-outfit tracking-tight">
            Make Your Community Better
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Report local civic problems and help your community get them resolved faster. AI will analyze and route your report directly to the responsible team.
          </p>

          <div className="pt-2">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-slate-950 font-bold text-xs sm:text-sm shadow-xl shadow-teal-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report an Issue</span>
            </Link>
          </div>
        </div>
      </div>

      {/* SUMMARY STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Card 1: Total Reports */}
        <div className="bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400">My Reports</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1 font-outfit">
              {loading ? '...' : totalReports}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Total submitted by you</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Open Issues */}
        <div className="bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400">Open Issues</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1 font-outfit">
              {loading ? '...' : openIssues}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Active / in progress</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Resolved */}
        <div className="bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400">Resolved Issues</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1 font-outfit">
              {loading ? '...' : resolvedIssues}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">Successfully resolved</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* RECENT REPORTS LIST */}
      <div className="bg-slate-900/80 p-5 sm:p-7 rounded-3xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white font-outfit">Recent Civic Reports</h3>
            <p className="text-xs text-slate-400">Track current status and municipal responses</p>
          </div>
          <Link
            to="/my-reports"
            className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs animate-pulse">
            Loading recent reports...
          </div>
        ) : issues.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs space-y-3 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
            <p>You haven't reported any civic issues yet.</p>
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Report Your First Issue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {issues.slice(0, 4).map((issue) => (
              <Link
                key={issue.id}
                to={`/issues/${issue.id}`}
                className="bg-slate-950/60 hover:bg-slate-800/80 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-teal-400">{issue.id}</span>
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={issue.severity} size="sm" showIcon={false} />
                      <StatusBadge status={issue.status} size="sm" />
                    </div>
                  </div>

                  <h4 className="font-semibold text-sm text-white group-hover:text-teal-300 transition-colors line-clamp-1">
                    {issue.title}
                  </h4>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {issue.ai_summary || issue.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1 truncate max-w-[180px]">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    {issue.location_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {new Date(issue.created_at).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default ResidentDashboard;
