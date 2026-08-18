import React from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Building2,
  Zap,
  HelpCircle,
  Bot,
  ShieldAlert,
} from 'lucide-react';
import SeverityBadge from './SeverityBadge';

/**
 * AISuggestionCard
 * Displays structured AI analysis results for a civic issue report.
 * Includes [AI GENERATED] badge, category/severity editors, and disclaimer.
 */
export const AISuggestionCard = ({
  aiData,
  onCategoryChange,
  onSeverityChange,
  categories = [],
}) => {
  if (!aiData) return null;

  const {
    category,
    severity,
    summary,
    priority_reason,
    suggested_action,
    recommended_department,
    estimated_department,
    is_ai_fallback,
    ai_model,
  } = aiData;

  const dept = recommended_department || estimated_department || 'Public Works Department';
  const severities = ['Low', 'Medium', 'High', 'Critical'];

  return (
    <div className="relative rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-900/90 border border-teal-500/40 p-5 sm:p-6 shadow-2xl animate-fadeIn">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-white font-outfit">✨ AI Analysis</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest bg-teal-500/20 text-teal-300 border border-teal-500/30">
                AI GENERATED
              </span>
              {is_ai_fallback && (
                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide bg-slate-700 text-slate-400 border border-slate-600">
                  Heuristic Fallback
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {is_ai_fallback
                ? '⚡ Deterministic engine — no AI key required'
                : `Powered by ${ai_model || 'Groq LLaMA 3.3'}`}
            </p>
          </div>
        </div>
        <span className="text-[10px] text-slate-500 italic">Editable before submission</span>
      </div>

      {/* ── Category & Severity Selectors ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

        <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-teal-400" />
              Detected Category
            </span>
            <span className="text-[10px] text-teal-400">AI Suggested ↓</span>
          </label>
          <select
            value={category}
            onChange={(e) => onCategoryChange && onCategoryChange(e.target.value)}
            className="w-full bg-slate-800 text-white font-semibold text-xs px-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-500"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Assessed Severity
            </span>
            <SeverityBadge severity={severity} size="sm" showIcon={false} />
          </label>
          <select
            value={severity}
            onChange={(e) => onSeverityChange && onSeverityChange(e.target.value)}
            className="w-full bg-slate-800 text-white font-semibold text-xs px-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-500"
          >
            {severities.map((s) => (
              <option key={s} value={s}>{s} Severity</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── AI Summary Fields ── */}
      <div className="space-y-3">

        <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs">
          <span className="font-semibold text-teal-400 block mb-1 text-[11px] uppercase tracking-wider">
            Operational Summary
          </span>
          <p className="text-slate-300 leading-relaxed">{summary}</p>
        </div>

        <div className="bg-amber-500/5 border border-amber-500/25 p-3.5 rounded-xl text-xs">
          <span className="font-semibold text-amber-400 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            Why This Needs Attention
          </span>
          <p className="text-slate-300 leading-relaxed">{priority_reason}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs">
            <span className="font-semibold text-indigo-400 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider">
              <CheckCircle className="w-3.5 h-3.5" />
              Suggested Action
            </span>
            <p className="text-slate-300 leading-relaxed text-[11px]">{suggested_action}</p>
          </div>

          <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs">
            <span className="font-semibold text-teal-400 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              Recommended Department
            </span>
            <p className="text-slate-200 font-semibold text-xs">{dept}</p>
          </div>
        </div>
      </div>

      {/* ── Disclaimer ── */}
      <div className="mt-4 flex items-start gap-2 text-[10px] text-slate-500 bg-slate-950/40 rounded-xl p-3 border border-slate-800">
        <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-600" />
        <span>
          AI suggestions assist reporting and prioritization. Users and administrators can review and modify them before final submission.
        </span>
      </div>
    </div>
  );
};

export default AISuggestionCard;
