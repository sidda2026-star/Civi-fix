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
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  FileText, 
  Wrench, 
  Send,
  User,
  Zap,
  Activity,
  Check,
  AlertCircle
} from 'lucide-react';
import { issueApi, adminApi, aiApi } from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import AdminSidebar from '../../components/AdminSidebar';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import Timeline from '../../components/Timeline';

const adminPinIcon = L.divIcon({
  className: 'admin-pin',
  html: `<div style="width: 28px; height: 28px; border-radius: 50%; background: #6366f1; border: 3px solid #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.5);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const STATUS_OPTIONS = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];
const SEVERITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];
const DEPARTMENT_OPTIONS = [
  'Road Maintenance & Highways',
  'Solid Waste Management',
  'Municipal Electrical Services',
  'Water Supply & Utilities',
  'Drainage & Sewerage Board',
  'Parks & Horticulture',
  'Public Infrastructure Division',
  'Bridges & Public Works'
];

export const AdminIssueDetailPage = () => {
  const { id } = useParams();
  const { showToast } = useNotification();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Status Action Form State
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Priority & Department State
  const [selectedSeverity, setSelectedSeverity] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [updatingPriority, setUpdatingPriority] = useState(false);

  // Internal Note State
  const [adminNoteText, setAdminNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  // Executive AI Admin Brief
  const [adminBrief, setAdminBrief] = useState(null);
  const [generatingBrief, setGeneratingBrief] = useState(false);

  // AI Priority Assessment
  const [priorityAssessment, setPriorityAssessment] = useState(null);
  const [generatingPriority, setGeneratingPriority] = useState(false);

  const fetchIssue = async () => {
    try {
      setLoading(true);
      const data = await issueApi.getById(id);
      setIssue(data);
      setNewStatus(data.status);
      setSelectedSeverity(data.severity);
      setSelectedDept(data.ai_department || 'Road Maintenance & Highways');
    } catch (err) {
      setError(err.message || 'Issue not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchIssue();
  }, [id]);

  // Handle Status Update
  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!newStatus) return;

    setUpdatingStatus(true);
    try {
      const updated = await adminApi.updateStatus(
        issue.id,
        newStatus,
        statusNote || `Status marked as ${newStatus} by administrator.`,
        'Civic Administrator'
      );
      setIssue(updated);
      setStatusNote('');
      showToast(`Status successfully updated to ${newStatus}!`, 'success');
    } catch (err) {
      showToast('Error updating status: ' + err.message, 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle Priority & Department Save
  const handleSavePriority = async () => {
    setUpdatingPriority(true);
    try {
      const updated = await adminApi.updatePriority(issue.id, {
        priority: selectedSeverity,
        severity: selectedSeverity,
        department: selectedDept,
      });
      setIssue(updated);
      showToast('Severity and assigned department updated.', 'success');
    } catch (err) {
      showToast('Error updating priority: ' + err.message, 'error');
    } finally {
      setUpdatingPriority(false);
    }
  };

  // Handle Add Admin Internal Note
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!adminNoteText.trim()) return;

    setAddingNote(true);
    try {
      await adminApi.addNote(issue.id, adminNoteText, 'Civic Administrator');
      setAdminNoteText('');
      showToast('Internal note saved to issue audit trail.', 'success');
      fetchIssue();
    } catch (err) {
      showToast('Error adding note: ' + err.message, 'error');
    } finally {
      setAddingNote(false);
    }
  };

  // Generate Executive Admin Brief with Groq AI
  const handleGenerateBrief = async () => {
    setGeneratingBrief(true);
    try {
      const res = await aiApi.getAdminBrief({
        issue_id: issue.id,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        severity: issue.severity,
        location_name: issue.location_name,
        status: issue.status,
      });
      setAdminBrief(res);
      showToast('🤖 Executive Admin Brief generated!', 'success');
    } catch (err) {
      showToast('Failed to generate admin brief: ' + err.message, 'error');
    } finally {
      setGeneratingBrief(false);
    }
  };

  // AI Priority Assessment
  const handleGetPriorityAssessment = async () => {
    setGeneratingPriority(true);
    try {
      const createdAt = new Date(issue.created_at);
      const hoursPending = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
      const res = await aiApi.getPriorityAssessment({
        issue_id: issue.id,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        severity: issue.severity,
        location_name: issue.location_name,
        hours_pending: parseFloat(hoursPending.toFixed(1)),
      });
      setPriorityAssessment(res);
      showToast('AI Priority Assessment ready.', 'success');
    } catch (err) {
      showToast('Priority assessment error: ' + err.message, 'error');
    } finally {
      setGeneratingPriority(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)]">
        <AdminSidebar />
        <main className="flex-1 p-20 text-center text-slate-400 text-xs animate-pulse">
          Loading issue inspection details...
        </main>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)]">
        <AdminSidebar />
        <main className="flex-1 p-20 text-center space-y-4">
          <h2 className="text-xl font-bold text-white">Grievance Not Found</h2>
          <p className="text-xs text-slate-400">{error}</p>
          <Link to="/admin/issues" className="inline-block px-4 py-2 bg-slate-800 text-teal-400 text-xs rounded-xl">
            Back to All Issues
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto max-w-7xl">
        
        {/* Top Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/admin/issues"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Issues</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-lg border border-teal-500/30">
              {issue.id}
            </span>
            <StatusBadge status={issue.status} size="md" />
          </div>
        </div>

        {/* Header Summary */}
        <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-slate-800 text-slate-300 text-xs font-semibold px-3 py-1 rounded-lg border border-slate-700">
              {issue.category}
            </span>
            <SeverityBadge severity={issue.severity} size="md" />
            <span className="text-xs text-slate-400 ml-auto flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Logged: {new Date(issue.created_at).toLocaleString()}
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
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="text-slate-200 font-medium">{issue.location_name}</span>
              {issue.landmark && <span className="text-slate-500">({issue.landmark})</span>}
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Reporter: {issue.reporter_email}
            </div>
          </div>
        </div>

        {/* ADMINISTRATIVE ACTION & STATUS CONTROLLER (Meaningful Action) */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 sm:p-8 rounded-3xl border border-indigo-500/40 shadow-2xl space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-outfit">
                Administrative Action & Status Transition
              </h3>
              <p className="text-xs text-slate-400">
                Update resolution status and notify resident in real-time.
              </p>
            </div>
          </div>

          {/* Status Changer Form */}
          <form onSubmit={handleUpdateStatus} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Transition Status To:
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full bg-slate-800 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl border border-indigo-500/50 focus:outline-none focus:border-indigo-400"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Audit Update Note / Dispatched Unit:
              </label>
              <input
                type="text"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="e.g., Road repair unit dispatched with Work Order #402..."
                className="w-full bg-slate-800 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={updatingStatus || newStatus === issue.status}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{updatingStatus ? 'Updating Status...' : 'Apply Status Change'}</span>
              </button>
            </div>
          </form>

          {/* Priority & Department Adjuster */}
          <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Override Severity Level:
              </label>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="w-full bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700"
              >
                {SEVERITY_OPTIONS.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev} Severity
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Assigned Municipal Department:
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700"
              >
                {DEPARTMENT_OPTIONS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleSavePriority}
                disabled={updatingPriority}
                className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold text-xs border border-teal-500/30 transition-colors"
              >
                <span>{updatingPriority ? 'Saving...' : 'Save Department & Priority'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* AI EXECUTIVE OPERATIONAL BRIEF */}
        <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-teal-500/30 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-outfit">
                  AI Operational Brief
                </h3>
                <p className="text-xs text-slate-400">
                  Synthesize executive insights, public safety implications, and tactical field instructions.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateBrief}
              disabled={generatingBrief}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 hover:opacity-90 text-white font-bold text-xs shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{generatingBrief ? 'Generating Brief...' : 'Generate Admin Brief'}</span>
            </button>
          </div>

          {adminBrief && (
            <div className="bg-slate-950/80 p-5 sm:p-6 rounded-2xl border border-teal-500/40 space-y-4 animate-fadeIn text-xs">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">🤖 Executive Operational Brief</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    {adminBrief.is_ai_fallback ? 'Heuristic' : 'AI GENERATED'}
                  </span>
                </div>
                <span className="text-teal-400 font-semibold text-xs">
                  Urgency Score: {adminBrief.urgency_score}/100
                </span>
              </div>

              {/* 6 Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700">
                  <span className="font-bold uppercase tracking-wider text-slate-400 text-[10px] block mb-1">1. Issue Summary</span>
                  <p className="text-slate-200 leading-relaxed">{adminBrief.issue_summary}</p>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-amber-500/20">
                  <span className="font-bold uppercase tracking-wider text-amber-400 text-[10px] block mb-1">2. Impact / Risk</span>
                  <p className="text-slate-200 leading-relaxed">{adminBrief.impact || adminBrief.why_it_matters}</p>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700">
                  <span className="font-bold uppercase tracking-wider text-rose-400 text-[10px] block mb-1">3. Priority Reason</span>
                  <p className="text-slate-200 leading-relaxed">{adminBrief.priority_reason}</p>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-teal-500/20">
                  <span className="font-bold uppercase tracking-wider text-teal-400 text-[10px] block mb-1">4. Recommended Action</span>
                  <p className="text-slate-100 font-medium">{adminBrief.recommended_action}</p>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700">
                  <span className="font-bold uppercase tracking-wider text-indigo-400 text-[10px] block mb-1">5. Recommended Department</span>
                  <p className="text-slate-200 font-semibold">{adminBrief.recommended_department || adminBrief.department}</p>
                </div>

                <div className="bg-indigo-500/5 p-3 rounded-xl border border-indigo-500/30">
                  <span className="font-bold uppercase tracking-wider text-indigo-300 text-[10px] block mb-1">6. Suggested Next Step</span>
                  <p className="text-slate-100 font-medium">{adminBrief.suggested_next_step}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── AI PRIORITY ASSESSMENT ── */}
        <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-rose-500/20 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-outfit">⚡ AI Priority Assessment</h3>
                <p className="text-xs text-slate-400">Structured triage reasoning with override capability.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleGetPriorityAssessment}
              disabled={generatingPriority}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500/20 to-rose-600/20 hover:from-rose-500/30 hover:to-rose-600/30 text-rose-300 font-bold text-xs border border-rose-500/30 shadow-sm transition-all flex items-center gap-2 cursor-pointer self-start"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{generatingPriority ? 'Generating...' : 'Get Priority Assessment'}</span>
            </button>
          </div>

          {priorityAssessment && (
            <div className="bg-slate-950/80 p-5 rounded-2xl border border-rose-500/30 space-y-3 animate-fadeIn text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm">{priorityAssessment.priority_level}</span>
                <span className="text-rose-300 font-bold text-xs">Score: {priorityAssessment.priority_score}/100</span>
              </div>
              <ul className="space-y-1.5">
                {priorityAssessment.reasons?.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300">
                    <span className="text-rose-400 mt-0.5 shrink-0">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500 bg-slate-900/60 rounded-lg p-2.5 border border-slate-700">
                <Activity className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span>{priorityAssessment.explanation}</span>
              </div>
            </div>
          )}
        </div>

        {/* Media & Location Map Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Photo */}
          <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800 shadow-lg space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Photographic Evidence
            </h3>
            <div className="w-full h-64 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
              {issue.image_path ? (
                <img
                  src={issue.image_path}
                  alt={issue.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-slate-500">No image attached</span>
              )}
            </div>
          </div>

          {/* Location Map */}
          <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800 shadow-lg space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Map Coordinates
            </h3>
            <div className="w-full h-64 rounded-2xl overflow-hidden border border-slate-800">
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
                  <Marker position={[issue.latitude, issue.longitude]} icon={adminPinIcon}>
                    <Popup>
                      <div className="text-xs font-semibold text-white">{issue.location_name}</div>
                    </Popup>
                  </Marker>
                </MapContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No GPS coordinates
                </div>
              )}
            </div>
          </div>
        </div>

        {/* INTERNAL ADMIN NOTES */}
        <div className="bg-slate-900/80 p-6 sm:p-7 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-slate-300">
            Internal Administrative Notes & Work Orders
          </h3>

          <form onSubmit={handleAddNote} className="flex gap-3">
            <input
              type="text"
              required
              value={adminNoteText}
              onChange={(e) => setAdminNoteText(e.target.value)}
              placeholder="Add confidential field officer dispatch note or contractor work order reference..."
              className="flex-1 bg-slate-800 text-white text-xs px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={addingNote}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/30 text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{addingNote ? 'Saving...' : 'Add Note'}</span>
            </button>
          </form>

          {issue.admin_notes && issue.admin_notes.length > 0 && (
            <div className="space-y-2 pt-2">
              {issue.admin_notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1"
                >
                  <p className="text-slate-200">{note.note}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>By: {note.author}</span>
                    <span>{new Date(note.created_at).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Resolution Timeline */}
        <Timeline currentStatus={issue.status} updates={issue.updates || []} />

      </main>
    </div>
  );
};

export default AdminIssueDetailPage;
