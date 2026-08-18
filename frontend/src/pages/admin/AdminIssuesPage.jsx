import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  FileText, 
  MapPin, 
  Calendar, 
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { issueApi } from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';

export const AdminIssuesPage = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOption, setSortOption] = useState('newest'); // newest, oldest, priority

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const data = await issueApi.getAll({
        category: categoryFilter,
        severity: severityFilter,
        status: statusFilter,
        search: searchTerm,
        sort: sortOption,
      });
      setIssues(data);
    } catch (err) {
      console.error('Failed to load admin issues:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [categoryFilter, severityFilter, statusFilter, sortOption]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchIssues();
  };

  const categories = ['All', 'Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Drainage', 'Road Damage', 'Fallen Tree', 'Other'];
  const severities = ['All', 'Critical', 'High', 'Medium', 'Low'];
  const statuses = ['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">
              All Civic Grievances
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Search, filter, inspect and manage municipal complaints database.
            </p>
          </div>

          <button
            onClick={fetchIssues}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-teal-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Table</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search title, ID, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-800 text-white text-xs px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500 pl-9"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </form>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
              {severities.map((s) => (
                <option key={s} value={s}>
                  Severity: {s}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>

          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-300">Sort by:</span>
              <button
                onClick={() => setSortOption('newest')}
                className={`px-2.5 py-1 rounded-lg ${
                  sortOption === 'newest'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Newest
              </button>
              <button
                onClick={() => setSortOption('oldest')}
                className={`px-2.5 py-1 rounded-lg ${
                  sortOption === 'oldest'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Oldest
              </button>
              <button
                onClick={() => setSortOption('priority')}
                className={`px-2.5 py-1 rounded-lg ${
                  sortOption === 'priority'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Highest Priority
              </button>
            </div>

            <div>
              <span>Found <span className="font-bold text-teal-400">{issues.length}</span> issues</span>
            </div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="bg-slate-900/80 rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
          {loading ? (
            <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
              Loading issues table...
            </div>
          ) : issues.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs space-y-2">
              <FileText className="w-8 h-8 mx-auto text-slate-600" />
              <p>No issues match the selected filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[11px]">
                  <tr>
                    <th className="px-5 py-3.5">ID</th>
                    <th className="px-5 py-3.5">Grievance</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Reported</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {issues.map((issue) => (
                    <tr key={issue.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-teal-400 whitespace-nowrap">
                        {issue.id}
                      </td>
                      <td className="px-5 py-3.5 max-w-[260px]">
                        <div className="font-semibold text-white truncate">{issue.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{issue.ai_summary || issue.description}</div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-medium text-slate-200">
                        {issue.category}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <SeverityBadge severity={issue.severity} size="sm" showIcon={false} />
                      </td>
                      <td className="px-5 py-3.5 max-w-[180px] truncate text-slate-400">
                        {issue.location_name}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 text-[11px]">
                        {new Date(issue.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <StatusBadge status={issue.status} size="sm" />
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <Link
                          to={`/admin/issues/${issue.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-semibold transition-colors"
                        >
                          <span>Manage</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default AdminIssuesPage;
