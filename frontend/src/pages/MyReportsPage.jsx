import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  MapPin, 
  Calendar, 
  Search, 
  Filter, 
  ArrowRight, 
  PlusCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { issueApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';

export const MyReportsPage = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const data = await issueApi.getAll({
          reporter_email: user?.email || 'resident@civicfix.demo',
        });
        setIssues(data);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [user]);

  const filteredIssues = issues.filter((issue) => {
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
    const matchesSearch =
      !searchTerm ||
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.location_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const statuses = ['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">
            My Civic Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track status, department progress, and resolution history for all your filed grievances.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-teal-500/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Grievance</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by ID, title, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 text-slate-200 text-xs px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 pl-9"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-teal-500 text-slate-950 shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Grid / Cards */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
          Loading your civic reports...
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="bg-slate-900/40 p-12 text-center rounded-3xl border border-dashed border-slate-800 space-y-4">
          <FileText className="w-10 h-10 text-slate-600 mx-auto" />
          <div className="text-sm font-semibold text-slate-300">No reports found</div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchTerm || statusFilter !== 'All'
              ? 'Try clearing your filters or search keywords.'
              : 'You have not submitted any civic grievance reports yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredIssues.map((issue) => (
            <Link
              key={issue.id}
              to={`/issues/${issue.id}`}
              className="bg-slate-900/80 hover:bg-slate-850 p-5 rounded-3xl border border-slate-800 hover:border-teal-500/40 transition-all shadow-lg flex flex-col justify-between group"
            >
              <div className="space-y-3">
                
                {/* Header: ID + Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-lg border border-teal-500/20">
                    {issue.id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SeverityBadge severity={issue.severity} size="sm" showIcon={false} />
                    <StatusBadge status={issue.status} size="sm" />
                  </div>
                </div>

                {/* Photo Preview if present */}
                {issue.image_path && (
                  <div className="w-full h-32 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/80">
                    <img
                      src={issue.image_path}
                      alt={issue.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}

                {/* Title & AI Summary */}
                <div>
                  <h3 className="font-bold text-sm text-white group-hover:text-teal-300 transition-colors line-clamp-1">
                    {issue.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {issue.ai_summary || issue.description}
                  </p>
                </div>

                {/* Category & Department Tag */}
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700 text-slate-300">
                    {issue.category}
                  </span>
                  {issue.ai_department && (
                    <span className="text-slate-500 truncate">
                      • {issue.ai_department}
                    </span>
                  )}
                </div>

              </div>

              {/* Footer info */}
              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 truncate max-w-[170px]">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{issue.location_name}</span>
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Calendar className="w-3 h-3" />
                  {new Date(issue.created_at).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyReportsPage;
