import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  UploadCloud,
  Trash2,
  CheckCircle,
  AlertCircle,
  MapPin,
  ArrowRight,
  FileText,
  ShieldCheck,
  Zap,
  Image as ImageIcon,
  WandSparkles,
  TriangleAlert,
  ExternalLink,
  RefreshCw,
  Bot,
} from 'lucide-react';
import { issueApi, aiApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import MapPicker from '../components/MapPicker';
import AISuggestionCard from '../components/AISuggestionCard';

const SAMPLE_PHOTO_OPTIONS = [
  { label: 'Pothole', path: '/sample_images/pothole.svg' },
  { label: 'Garbage', path: '/sample_images/garbage.svg' },
  { label: 'Streetlight', path: '/sample_images/streetlight.svg' },
  { label: 'Water Leak', path: '/sample_images/water_leak.svg' },
  { label: 'Drainage', path: '/sample_images/drainage.svg' },
  { label: 'Fallen Tree', path: '/sample_images/fallen_tree.svg' },
  { label: 'Sidewalk', path: '/sample_images/sidewalk.svg' },
];

const CATEGORIES = [
  'Pothole',
  'Garbage',
  'Streetlight',
  'Water Leakage',
  'Drainage',
  'Road Damage',
  'Fallen Tree',
  'Other',
];

export const ReportIssuePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useNotification();

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pothole');
  const [severity, setSeverity] = useState('Medium');
  const [locationName, setLocationName] = useState('MG Road & 4th Cross, City Center');
  const [landmark, setLandmark] = useState('');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);

  // Image State
  const [imagePath, setImagePath] = useState('/sample_images/pothole.svg');
  const [imagePreview, setImagePreview] = useState('/sample_images/pothole.svg');
  const [uploadingImage, setUploadingImage] = useState(false);

  // AI Analysis State
  const [aiData, setAiData] = useState(null);
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [aiAnalyzed, setAiAnalyzed] = useState(false);
  const [aiAnalysisError, setAiAnalysisError] = useState(null);

  // ✨ Improve Description State
  const [improvingDesc, setImprovingDesc] = useState(false);
  const [improvedDescription, setImprovedDescription] = useState(null);
  const [improveError, setImproveError] = useState(null);

  // ⚠️ Similar Issue State
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [duplicateDismissed, setDuplicateDismissed] = useState(false);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [submittedIssue, setSubmittedIssue] = useState(null);
  const [error, setError] = useState(null);

  // ── Image Handlers ──────────────────────────────────────────────────────────

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5 MB.');
      return;
    }
    setError(null);
    setUploadingImage(true);
    try {
      const res = await issueApi.uploadImage(file);
      setImagePath(res.url);
      setImagePreview(res.url);
      showToast('Photo uploaded successfully!', 'success');
    } catch {
      const objectUrl = URL.createObjectURL(file);
      setImagePreview(objectUrl);
      setImagePath(objectUrl);
      showToast('Image loaded for preview.', 'info');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSelectSampleImage = (path) => {
    setImagePath(path);
    setImagePreview(path);
  };

  const handleRemoveImage = () => {
    setImagePath('');
    setImagePreview('');
  };

  // ── ✨ Improve Description ──────────────────────────────────────────────────

  const handleImproveDescription = async () => {
    if (!description.trim()) {
      setImproveError('Please type a description first before improving it.');
      return;
    }
    setImproveError(null);
    setImprovingDesc(true);
    setImprovedDescription(null);
    try {
      const result = await aiApi.improveDescription({
        title: title || 'Civic Issue',
        description,
        category,
      });
      setImprovedDescription(result);
    } catch (err) {
      setImproveError('AI description enhancement failed. You can continue with your original description.');
    } finally {
      setImprovingDesc(false);
    }
  };

  const handleUseImprovedDescription = () => {
    if (improvedDescription?.improved_description) {
      setDescription(improvedDescription.improved_description);
      setImprovedDescription(null);
      showToast('AI-improved description applied!', 'success');
    }
  };

  const handleKeepOriginalDescription = () => {
    setImprovedDescription(null);
  };

  // ── ⚠️ Check Duplicates ────────────────────────────────────────────────────

  const handleCheckDuplicates = async () => {
    if (!title.trim() || !description.trim()) return;
    setCheckingDuplicates(true);
    setDuplicateWarning(null);
    setDuplicateDismissed(false);
    try {
      const result = await aiApi.checkDuplicates({
        title,
        description,
        category,
        latitude,
        longitude,
      });
      if (result.has_similar) {
        setDuplicateWarning(result);
      }
    } catch {
      // Silently ignore duplicate check failures — do not block user
    } finally {
      setCheckingDuplicates(false);
    }
  };

  // ── ✨ AI Analysis ─────────────────────────────────────────────────────────

  const handleAnalyzeAI = async () => {
    if (!title.trim() || !description.trim()) {
      setError('Please provide at least an issue title and description for AI analysis.');
      return;
    }
    setError(null);
    setAiAnalysisError(null);
    setAnalyzingAi(true);

    // Run analysis and duplicate check in parallel
    try {
      const [result] = await Promise.allSettled([
        aiApi.analyze({ title, description, category, image_url: imagePath }),
        handleCheckDuplicates(),
      ]);

      if (result.status === 'fulfilled') {
        const ai = result.value;
        setAiData(ai);
        setCategory(ai.category);
        setSeverity(ai.severity);
        setAiAnalyzed(true);
        showToast(
          ai.is_ai_fallback
            ? 'Analysis completed with Heuristic Engine.'
            : '✨ AI Analysis complete — Groq LLaMA 3.3',
          'success'
        );
      } else {
        setAiAnalysisError(result.reason?.message || 'AI analysis encountered an error.');
      }
    } finally {
      setAnalyzingAi(false);
    }
  };

  // ── Final Submit ───────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Title and description are required.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        title,
        description,
        category,
        severity,
        priority: severity,
        latitude,
        longitude,
        location_name: locationName || 'Reported GPS Location',
        landmark: landmark || null,
        image_path: imagePath || null,
        reporter_email: user?.email || 'resident@civicfix.demo',
        ai_summary: aiData?.summary || null,
        ai_priority_reason: aiData?.priority_reason || null,
        ai_suggested_action: aiData?.suggested_action || null,
        ai_department: aiData?.recommended_department || aiData?.estimated_department || null,
      };
      const created = await issueApi.create(payload);
      setSubmittedIssue(created);
      showToast(`Complaint ${created.id} submitted successfully!`, 'success');
    } catch (err) {
      setError(err.message || 'Failed to submit complaint. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success Screen ─────────────────────────────────────────────────────────

  if (submittedIssue) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-fadeIn">
        <div className="bg-slate-900/90 p-8 sm:p-12 rounded-3xl border border-teal-500/40 shadow-2xl space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/40 flex items-center justify-center mx-auto shadow-lg shadow-teal-500/20">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-teal-400">
              Grievance Registered
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">
              Report #{submittedIssue.id} Created
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
              Your civic report <span className="text-white font-semibold">"{submittedIssue.title}"</span> has been
              logged and routed to the {submittedIssue.ai_department || 'Municipal Public Works'}.
            </p>
          </div>
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Assigned ID:</span>
              <span className="font-mono font-bold text-teal-400">{submittedIssue.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Category:</span>
              <span className="text-white font-medium">{submittedIssue.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Severity:</span>
              <span className="text-amber-400 font-semibold">{submittedIssue.severity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Location:</span>
              <span className="text-slate-300 truncate max-w-[240px]">{submittedIssue.location_name}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/map"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>View on Civic Map</span>
            </Link>
            <Link
              to={`/issues/${submittedIssue.id}`}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Track Resolution</span>
            </Link>
            <button
              onClick={() => {
                setSubmittedIssue(null);
                setTitle('');
                setDescription('');
                setAiData(null);
                setAiAnalyzed(false);
                setImprovedDescription(null);
                setDuplicateWarning(null);
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-transparent text-slate-400 hover:text-white text-xs font-semibold"
            >
              Report Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fadeIn">

      {/* Page Title */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400">
          <ShieldCheck className="w-4 h-4" />
          <span>New Civic Grievance</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">
          Report a Local Civic Issue
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Provide issue details and let AI categorize, triage severity, and route to the correct municipal authority.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ── SECTION 1: GRIEVANCE DETAILS ── */}
        <div className="bg-slate-900/80 p-5 sm:p-7 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-teal-400 flex items-center gap-2">
            <span>1. Grievance Details</span>
          </h3>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Issue Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Large pothole near Main Road"
                className="w-full bg-slate-800 text-white text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 placeholder-slate-500"
              />
            </div>

            {/* Description + Improve Button */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Detailed Description <span className="text-rose-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleImproveDescription}
                  disabled={improvingDesc || !description.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px] font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {improvingDesc ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Improving...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>✨ Improve Description</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the condition, exact spot, hazard level, or traffic obstruction..."
                className="w-full bg-slate-800 text-white text-xs sm:text-sm p-4 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 placeholder-slate-500 leading-relaxed"
              />

              {/* Improve Description Error */}
              {improveError && (
                <p className="text-rose-400 text-[11px] mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {improveError}
                </p>
              )}

              {/* ✨ Improve Description Result Card */}
              {improvedDescription && (
                <div className="mt-3 rounded-2xl bg-slate-800/90 border border-teal-500/40 p-4 space-y-3 animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    <span className="font-bold text-sm text-white">AI-Improved Description</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30">
                      AI GENERATED
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Original</p>
                      <p className="text-slate-300 leading-relaxed">{improvedDescription.original_description}</p>
                    </div>
                    <div className="bg-teal-500/5 p-3 rounded-xl border border-teal-500/30">
                      <p className="text-[10px] font-bold text-teal-400 uppercase tracking-wider mb-1.5">✨ AI Improved</p>
                      <p className="text-slate-200 leading-relaxed">{improvedDescription.improved_description}</p>
                    </div>
                  </div>

                  {improvedDescription.key_improvements?.length > 0 && (
                    <ul className="text-[10px] text-slate-400 space-y-0.5 list-disc list-inside">
                      {improvedDescription.key_improvements.map((kp, i) => (
                        <li key={i}>{kp}</li>
                      ))}
                    </ul>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleUseImprovedDescription}
                      className="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition-colors"
                    >
                      Use Improved Description
                    </button>
                    <button
                      type="button"
                      onClick={handleKeepOriginalDescription}
                      className="px-4 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold text-xs transition-colors"
                    >
                      Keep Original
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Initial Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-800 text-white text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: PHOTOGRAPH UPLOAD ── */}
        <div className="bg-slate-900/80 p-5 sm:p-7 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-teal-400 flex items-center gap-2">
            <span>2. Photographic Evidence</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-2 font-medium">
                Choose a Sample Demonstration Image (or upload below):
              </label>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PHOTO_OPTIONS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => handleSelectSampleImage(sample.path)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                      imagePath === sample.path
                        ? 'bg-teal-500/20 text-teal-300 border-teal-500 font-bold'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-700'
                    }`}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative border-2 border-dashed border-slate-700 hover:border-teal-500/60 rounded-2xl p-6 text-center flex flex-col items-center justify-center transition-colors bg-slate-950/40">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp,image/svg+xml"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploadingImage}
                />
                <div className="w-10 h-10 rounded-xl bg-slate-800 text-teal-400 flex items-center justify-center mb-2">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="text-xs font-semibold text-slate-200">
                  {uploadingImage ? 'Uploading image...' : 'Click or drop your photo here'}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Supports JPG, PNG, WebP (Max 5MB)</p>
              </div>

              <div className="bg-slate-950/60 rounded-2xl border border-slate-800 p-3 flex flex-col items-center justify-center relative min-h-[140px]">
                {imagePreview ? (
                  <div className="relative w-full h-full flex flex-col items-center">
                    <img
                      src={imagePreview}
                      alt="Grievance preview"
                      className="max-h-36 rounded-xl object-contain border border-slate-800"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-1 right-1 p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white text-xs shadow-md transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-slate-500 text-xs py-6">
                    <ImageIcon className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                    <span>No image selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 3: LOCATION & MAP ── */}
        <div className="bg-slate-900/80 p-5 sm:p-7 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white font-outfit uppercase tracking-wider text-teal-400 flex items-center gap-2">
            <span>3. Incident Location</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Location / Street Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g., MG Road, Near Central Market"
                className="w-full bg-slate-800 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Nearby Landmark (Optional)
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g., Opp. City Bank ATM"
                className="w-full bg-slate-800 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <MapPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
            locationName={locationName}
            onLocationNameChange={(name) => setLocationName(name)}
          />
        </div>

        {/* ── SECTION 4: AI ANALYSIS ── */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-5 sm:p-7 rounded-3xl border border-indigo-500/30 space-y-5 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400">
                <Bot className="w-4 h-4" />
                <span>Generative AI Assistance</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white font-outfit">
                AI Grievance Triage
              </h3>
              <p className="text-xs text-slate-400">
                Classify severity, extract risk factors, and identify the responsible department.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAnalyzeAI}
              disabled={analyzingAi}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 via-teal-400 to-indigo-500 hover:opacity-90 text-slate-950 font-bold text-xs sm:text-sm shadow-xl shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
            >
              {analyzingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>✨ AI is analyzing your report...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>✨ Analyze with AI</span>
                </>
              )}
            </button>
          </div>

          {/* AI Analysis Error */}
          {aiAnalysisError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiAnalysisError}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAnalyzeAI}
                  className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-semibold"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => setAiAnalysisError(null)}
                  className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-[11px] font-semibold"
                >
                  Continue Without AI
                </button>
              </div>
            </div>
          )}

          {/* ⚠️ Duplicate Warning */}
          {duplicateWarning && !duplicateDismissed && (
            <div className="rounded-2xl bg-amber-500/8 border border-amber-500/40 p-4 space-y-2 animate-fadeIn">
              <div className="flex items-center gap-2">
                <TriangleAlert className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-bold text-amber-300 text-sm">⚠️ Similar Issue Found Nearby</span>
              </div>
              <p className="text-xs text-slate-300">{duplicateWarning.explanation}</p>
              <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-700 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-teal-400">{duplicateWarning.similar_issue?.id}</span>
                  <span className="text-slate-400">{duplicateWarning.similar_issue?.status}</span>
                </div>
                <p className="text-slate-300 font-medium">{duplicateWarning.similar_issue?.title}</p>
                <p className="text-slate-500">{duplicateWarning.similar_issue?.location_name}</p>
                {duplicateWarning.distance_meters && (
                  <p className="text-slate-500">Distance: ~{Math.round(duplicateWarning.distance_meters)} meters away</p>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                <Link
                  to={`/issues/${duplicateWarning.similar_issue?.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Existing Report
                </Link>
                <button
                  type="button"
                  onClick={() => setDuplicateDismissed(true)}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Submit Anyway
                </button>
              </div>
            </div>
          )}

          {/* AI Result Card */}
          {aiData && (
            <AISuggestionCard
              aiData={aiData}
              categories={CATEGORIES}
              onCategoryChange={(newCat) => {
                setCategory(newCat);
                setAiData((prev) => ({ ...prev, category: newCat }));
              }}
              onSeverityChange={(newSev) => {
                setSeverity(newSev);
                setAiData((prev) => ({ ...prev, severity: newSev }));
              }}
            />
          )}
        </div>

        {/* ── SUBMIT BUTTON ── */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-slate-950 font-bold text-sm sm:text-base shadow-2xl shadow-teal-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            {submitting ? (
              <span>Submitting Complaint...</span>
            ) : (
              <>
                <span>Submit Civic Grievance</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};

export default ReportIssuePage;
