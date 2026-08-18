import React from 'react';
import { AlertTriangle, AlertCircle, ShieldAlert, Info } from 'lucide-react';

const severityConfig = {
  'Low': {
    bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    dot: 'bg-emerald-400',
    icon: Info,
  },
  'Medium': {
    bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    dot: 'bg-amber-400',
    icon: AlertTriangle,
  },
  'High': {
    bg: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
    dot: 'bg-orange-400 animate-pulse',
    icon: AlertCircle,
  },
  'Critical': {
    bg: 'bg-rose-500/15 border-rose-500/40 text-rose-400 shadow-sm shadow-rose-900/40',
    dot: 'bg-rose-500 animate-ping',
    icon: ShieldAlert,
  },
};

export const SeverityBadge = ({ severity = 'Medium', size = 'md', showIcon = true }) => {
  const config = severityConfig[severity] || severityConfig['Medium'];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3 py-1.5 gap-2 font-semibold',
  }[size] || 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${sizeClasses}`}
    >
      {showIcon && <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      <span>{severity} Severity</span>
    </span>
  );
};

export default SeverityBadge;
