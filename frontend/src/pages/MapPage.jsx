import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Layers, 
  Filter, 
  Sparkles, 
  RefreshCw,
  Search
} from 'lucide-react';
import { issueApi } from '../services/api';
import CivicMap from '../components/CivicMap';
import { useAuth } from '../context/AuthContext';

export const MapPage = () => {
  const { isAdmin } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const data = await issueApi.getAll();
      setIssues(data);
    } catch (err) {
      setError(err.message || 'Failed to load map points.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400">
            <MapPin className="w-4 h-4" />
            <span>Geospatial Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit mt-1">
            Civic Issue Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time geospatial distribution of community complaints across municipal wards.
          </p>
        </div>

        <button
          onClick={fetchIssues}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Map</span>
        </button>
      </div>

      {/* Map Component */}
      <div className="bg-slate-900/80 p-4 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl">
        <CivicMap
          issues={issues}
          height="calc(100vh - 18rem)"
          zoom={13}
          showFilters={true}
          isAdmin={isAdmin}
        />
      </div>

    </div>
  );
};

export default MapPage;
