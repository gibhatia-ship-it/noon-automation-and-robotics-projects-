'use client';

import type { ProjectStatus } from '@/types';

const config: Record<ProjectStatus, { label: string; dot: string; badge: string }> = {
  live: {
    label: 'Live',
    dot: 'bg-status-live',
    badge: 'bg-status-live-bg text-status-live-text',
  },
  'in-progress': {
    label: 'In Progress',
    dot: 'bg-status-progress',
    badge: 'bg-status-progress-bg text-status-progress-text',
  },
  planned: {
    label: 'Planned',
    dot: 'bg-status-planned',
    badge: 'bg-status-planned-bg text-status-planned-text',
  },
  'on-hold': {
    label: 'On Hold',
    dot: 'bg-status-hold',
    badge: 'bg-status-hold-bg text-status-hold-text',
  },
  completed: {
    label: 'Completed',
    dot: 'bg-status-completed',
    badge: 'bg-status-completed-bg text-status-completed-text',
  },
};

interface Props {
  status: ProjectStatus;
  pulse?: boolean;
}

export default function StatusBadge({ status, pulse = false }: Props) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${c.badge}`}>
      <span className="relative flex h-2 w-2">
        {pulse && status === 'live' && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${c.dot}`} />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${c.dot}`} />
      </span>
      {c.label}
    </span>
  );
}
