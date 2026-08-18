import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Search, 
  UserCheck, 
  Wrench, 
  XCircle,
  Calendar,
  User
} from 'lucide-react';

const RESOLUTION_STEPS = [
  { status: 'Submitted', label: 'Report Filed', icon: Clock },
  { status: 'Under Review', label: 'AI & Admin Review', icon: Search },
  { status: 'Assigned', label: 'Department Assigned', icon: UserCheck },
  { status: 'In Progress', label: 'Work Underway', icon: Wrench },
  { status: 'Resolved', label: 'Resolved & Verified', icon: CheckCircle2 },
];

export const Timeline = ({ currentStatus = 'Submitted', updates = [] }) => {
  const isRejected = currentStatus === 'Rejected';

  const getStepIndex = (status) => {
    return RESOLUTION_STEPS.findIndex((s) => s.status === status);
  };

  const currentIndex = isRejected ? -1 : getStepIndex(currentStatus);

  return (
    <div className="space-y-6">
      {/* Visual Step Progress Bar */}
      <div className="bg-slate-900/60 p-4 sm:p-6 rounded-2xl border border-slate-800">
        <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-6">
          Resolution Lifecycle
        </h4>

        {isRejected ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <XCircle className="w-6 h-6" />
            <div>
              <div className="font-bold text-sm">Issue Report Rejected</div>
              <div className="text-xs text-rose-300">
                This grievance was marked as invalid, duplicate, or outside municipal jurisdiction.
              </div>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Desktop Horizontal Stepper */}
            <div className="hidden md:flex items-center justify-between relative">
              {/* Connecting Line */}
              <div className="absolute top-5 left-6 right-6 h-0.5 bg-slate-800 -z-0">
                <div
                  className="h-full bg-gradient-to-r from-teal-500 to-indigo-500 transition-all duration-500"
                  style={{
                    width: `${Math.max(0, (currentIndex / (RESOLUTION_STEPS.length - 1)) * 100)}%`,
                  }}
                ></div>
              </div>

              {RESOLUTION_STEPS.map((step, idx) => {
                const isPassed = idx <= currentIndex;
                const isCurrent = idx === currentIndex;
                const Icon = step.icon;

                return (
                  <div key={step.status} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-teal-500 text-slate-950 ring-4 ring-teal-500/20 shadow-lg shadow-teal-500/30 font-bold scale-110'
                          : isPassed
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-slate-800 text-slate-500 border border-slate-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs mt-2.5 font-medium text-center ${
                        isCurrent
                          ? 'text-teal-400 font-bold'
                          : isPassed
                          ? 'text-slate-200'
                          : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Mobile Vertical Stepper */}
            <div className="md:hidden space-y-4">
              {RESOLUTION_STEPS.map((step, idx) => {
                const isPassed = idx <= currentIndex;
                const isCurrent = idx === currentIndex;
                const Icon = step.icon;

                return (
                  <div key={step.status} className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-teal-500 text-slate-950 font-bold ring-2 ring-teal-500/30'
                          : isPassed
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div
                        className={`text-xs font-semibold ${
                          isCurrent ? 'text-teal-400' : isPassed ? 'text-slate-200' : 'text-slate-500'
                        }`}
                      >
                        {step.label}
                      </div>
                      <div className="text-[10px] text-slate-400">{step.status}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Detailed Activity Logs */}
      {updates.length > 0 && (
        <div className="bg-slate-900/60 p-4 sm:p-6 rounded-2xl border border-slate-800">
          <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-4">
            Audit Trail & Status Updates
          </h4>

          <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-800">
            {updates.map((update, idx) => (
              <div key={update.id || idx} className="relative flex items-start gap-4 pl-1">
                <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-teal-500 text-teal-400 flex items-center justify-center shrink-0 z-10">
                  <div className="w-2 h-2 rounded-full bg-teal-400"></div>
                </div>

                <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60 flex-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                    <span className="font-semibold text-white">
                      Status changed to <span className="text-teal-400 font-bold">{update.new_status}</span>
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(update.created_at).toLocaleString()}
                    </span>
                  </div>

                  {update.note && (
                    <p className="text-slate-300 mt-1 text-xs leading-relaxed bg-slate-900/50 p-2 rounded-lg border border-slate-800">
                      "{update.note}"
                    </p>
                  )}

                  <div className="mt-2 text-[10px] text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-500" />
                    <span>Updated by {update.updated_by}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Timeline;
