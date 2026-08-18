import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Sparkles, 
  Building2, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck,
  User,
  Clock,
  ExternalLink
} from 'lucide-react';
import { issueApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import Timeline from '../components/Timeline';

const customPinIcon = L.divIcon({
  className: 'custom-pin',
  html: `<div style="width: 28px; height: 28px; border-radius: 50%; background: #14b8a6; border: 3px solid #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.5);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export const IssueDetailPage = () => {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        setLoading(true);
        const data = await issueApi.getById(id);
        setIssue(data);
      } catch (err) {
        setError(err.message || 'Issue not found.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchIssue();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-slate-400 text-xs animate-pulse">
        Loading civic issue details...
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white font-outfit">Issue Not Found</h2>
        <p className="text-xs text-slate-400">{error || 'Unable to locate this complaint record.'}</p>
        <Link
          to="/my-reports"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-teal-400 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Reports</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Top Breadcrumb / Back */}
      <div className="flex items-center justify-between">
        <Link
          to="/my-reports"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-teal-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Reports</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-lg border border-teal-500/30">
            {issue.id}
          </span>
          <StatusBadge status={issue.status} size="md" />
        </div>
      </div>

      {/* Main Header Info */}
      <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-slate-800 text-slate-300 text-xs font-semibold px-3 py-1 rounded-lg border border-slate-700">
            {issue.category}
          </span>
          <SeverityBadge severity={issue.severity} size="md" />
          <span className="text-xs text-slate-400 flex items-center gap-1 ml-auto">
            <Calendar className="w-3.5 h-3.5" />
            Reported on {new Date(issue.created_at).toLocaleString()}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">
          {issue.title}
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
          {issue.description}
        </p>

        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="text-slate-200 font-medium">{issue.location_name}</span>
            {issue.landmark && <span className="text-slate-500">({issue.landmark})</span>}
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            Coordinates: {issue.latitude?.toFixed(4)}, {issue.longitude?.toFixed(4)}
          </div>
        </div>
      </div>

      {/* Media & Map Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Photo Box */}
        <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800 shadow-lg space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Grievance Photo
          </h3>
          <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
            {issue.image_path ? (
              <img
                src={issue.image_path}
                alt={issue.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs text-slate-500">No photographic evidence attached</span>
            )}
          </div>
        </div>

        {/* Location Mini Map */}
        <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Location Map
            </h3>
            <Link
              to="/map"
              className="text-[11px] text-teal-400 hover:text-teal-300 flex items-center gap-1"
            >
              <span>Explore All on Map</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-800">
            {issue.latitude && issue.longitude ? (
              <MapContainer
                center={[issue.latitude, issue.longitude]}
                zoom={15}
                scrollWheelZoom={false}
                className="w-full h-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[issue.latitude, issue.longitude]} icon={customPinIcon}>
                  <Popup>
                    <div className="text-xs font-semibold text-white">{issue.location_name}</div>
                  </Popup>
                </Marker>
              </MapContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No GPS coordinates available
              </div>
            )}
          </div>
        </div>

      </div>

      {/* AI Analysis Summary Card */}
      {issue.ai_summary && (
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950/40 p-6 sm:p-7 rounded-3xl border border-teal-500/30 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-white font-outfit">AI Triage Intelligence</span>
              <span className="text-[10px] text-slate-400 block">Automated municipal assessment</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                Operational Summary
              </span>
              <p className="text-slate-200 leading-relaxed">{issue.ai_summary}</p>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Risk & Urgency Rationale
              </span>
              <p className="text-slate-200 leading-relaxed">{issue.ai_priority_reason || 'Standard community hazard prioritization.'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
            <div className="flex items-start gap-2 text-slate-300">
              <CheckCircle className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Suggested Remediation</span>
                <span className="font-medium">{issue.ai_suggested_action}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-slate-300">
              <Building2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Department</span>
                <span className="font-semibold text-white">{issue.ai_department}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resolution Timeline */}
      <Timeline currentStatus={issue.status} updates={issue.updates || []} />

    </div>
  );
};

export default IssueDetailPage;
