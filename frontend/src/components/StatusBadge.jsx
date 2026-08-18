import React from 'react';
import { 
  Clock, 
  Search, 
  UserCheck, 
  Wrench, 
  CheckCircle2, 
  XCircle 
} from 'lucide-react';

const statusConfig = {
  'Submitted': {
    bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    icon: Clock,
    label: 'Submitted',
  },
  'Under Review': {
    bg: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
    icon: Search,
    label: 'Under Review',
  },
  'Assigned': {
    bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
    icon: UserCheck,
    label: 'Assigned',
  },
  'In Progress': {
    bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    icon: Wrench,
    label: 'In Progress',
  },
  'Resolved': {
    bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    icon: CheckCircle2,
    label: 'Resolved',
  },
  'Rejected': {
    bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
    icon: XCircle,
    label: 'Rejected',
  },
};

export const StatusBadge = ({ status, size = 'md' }) => {
  const config = statusConfig[status] || statusConfig['Submitted'];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  }[size] || 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${sizeClasses}`}
    >
      <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
    </span>
  );
};

export default StatusBadge;
