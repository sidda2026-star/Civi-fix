import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { 
  Filter, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Layers, 
  Sparkles,
  Info
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import SeverityBadge from './SeverityBadge';

// Severity color palette for map pins
const getSeverityColor = (severity) => {
  switch (severity) {
    case 'Critical':
      return '#f43f5e'; // rose-500
    case 'High':
      return '#f97316'; // orange-500
    case 'Medium':
      return '#f59e0b'; // amber-500
    case 'Low':
      return '#10b981'; // emerald-500
    default:
      return '#14b8a6'; // teal-500
  }
};

const createMarkerIcon = (severity, category) => {
  const color = getSeverityColor(severity);
  const isCritical = severity === 'Critical';

  return L.divIcon({
    className: 'civic-map-marker',
    html: `
      <div style="
        position: relative;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        ${
          isCritical
            ? `<div style="
                position: absolute;
                width: 44px;
                height: 44px;
                border-radius: 50%;
                background: ${color};
                opacity: 0.3;
                animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
              "></div>`
            : ''
        }
        <div style="
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: ${color};
          border: 2px solid #ffffff;
          box-shadow: 0 4px 10px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: bold;
          font-size: 11px;
        ">
          ${category ? category[0].toUpperCase() : '•'}
        </div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
};

export const CivicMap = ({ 
  issues = [], 
  height = '600px', 
  center = [12.9716, 77.5946], 
  zoom = 13,
  showFilters = true,
  isAdmin = false
}) => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchCat = categoryFilter === 'All' || issue.category === categoryFilter;
      const matchSev = severityFilter === 'All' || issue.severity === severityFilter;
      const matchStat = statusFilter === 'All' || issue.status === statusFilter;
      return matchCat && matchSev && matchStat;
    });
  }, [issues, categoryFilter, severityFilter, statusFilter]);

  const categories = ['All', 'Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Drainage', 'Road Damage', 'Fallen Tree', 'Other'];
  const severities = ['All', 'Critical', 'High', 'Medium', 'Low'];
  const statuses = ['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'];

  return (
    <div className="flex flex-col h-full w-full space-y-3">
      {/* Map Control Filters Bar */}
      {showFilters && (
        <div className="bg-slate-900/90 backdrop-blur-md p-3.5 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Filter className="w-4 h-4 text-teal-400" />
            <span>Map Filters:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-800 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>

            {/* Severity */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-slate-800 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-500"
            >
              {severities.map((s) => (
                <option key={s} value={s}>
                  Severity: {s}
                </option>
              ))}
            </select>

            {/* Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-800 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-500"
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <span>Showing</span>
            <span className="font-bold text-teal-400">{filteredIssues.length}</span>
            <span>of {issues.length} pins</span>
          </div>
        </div>
      )}

      {/* Main Map Container */}
      <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 shadow-xl" style={{ height }}>
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredIssues.map((issue) => {
            if (!issue.latitude || !issue.longitude) return null;
            const icon = createMarkerIcon(issue.severity, issue.category);

            return (
              <Marker
                key={issue.id}
                position={[issue.latitude, issue.longitude]}
                icon={icon}
              >
                <Popup>
                  <div className="p-1 max-w-[260px] text-slate-100">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5 mb-2">
                      <span className="font-mono font-bold text-teal-400 text-xs">{issue.id}</span>
                      <span className="text-[10px] text-slate-400">{issue.category}</span>
                    </div>

                    {issue.image_path && (
                      <div className="w-full h-24 mb-2 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                        <img
                          src={issue.image_path}
                          alt={issue.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <h4 className="font-semibold text-xs text-white mb-2 line-clamp-2">
                      {issue.title}
                    </h4>

                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      <StatusBadge status={issue.status} size="sm" />
                      <SeverityBadge severity={issue.severity} size="sm" />
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-3">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="truncate">{issue.location_name}</span>
                    </div>

                    <Link
                      to={isAdmin ? `/admin/issues/${issue.id}` : `/issues/${issue.id}`}
                      className="w-full py-1.5 px-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Floating Map Legend */}
        <div className="absolute bottom-4 right-4 z-[400] bg-slate-950/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-800 shadow-xl text-xs space-y-1.5 hidden sm:block">
          <div className="font-semibold text-slate-200 text-[11px] uppercase tracking-wider mb-1">
            Severity Legend
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span className="text-slate-300 text-[11px]">Critical</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            <span className="text-slate-300 text-[11px]">High</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span className="text-slate-300 text-[11px]">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-slate-300 text-[11px]">Low</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CivicMap;
