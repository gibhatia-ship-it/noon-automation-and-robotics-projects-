'use client';

import { motion } from 'framer-motion';
import { Users, Calendar, AlertTriangle, ArrowRight, BarChart2 } from 'lucide-react';
import type { Project } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';

interface Props {
  project: Project;
  onReadMore: (p: Project) => void;
  onViewKPIs: (p: Project) => void;
  index: number;
}

export default function ProjectCard({ project, onReadMore, onViewKPIs, index }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.28, ease: 'easeOut' }}
      className="group bg-white rounded-2xl border border-surface-tertiary shadow-card hover:shadow-card-hover transition-all duration-200 overflow-hidden flex flex-col"
    >
      <div className="p-5 flex-1 space-y-3.5">

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-ink-primary leading-snug">{project.area}</h3>
          </div>
          <StatusBadge status={project.status} pulse />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-start gap-2">
            <Users size={13} className="text-ink-tertiary mt-0.5 flex-shrink-0" />
            <span className="text-xs text-ink-secondary leading-relaxed">{project.partners.join(' · ')}</span>
          </div>
          <div className="flex items-start gap-2">
            <Calendar size={13} className="text-ink-tertiary mt-0.5 flex-shrink-0" />
            <span className="text-xs text-ink-secondary">{project.timeline}</span>
          </div>
        </div>

        {/* Key risks */}
        <div className="pt-0.5">
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle size={12} className="text-status-progress flex-shrink-0" />
            <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">Key Risks</span>
          </div>
          {(() => {
            const risks = project.risks.filter((r) => r !== 'No risks logged');
            if (!risks.length) return <p className="text-xs text-ink-tertiary">N/A</p>;
            return (
              <ul className="space-y-1">
                {risks.slice(0, 2).map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-noon-red flex-shrink-0" />
                    <span className="text-xs text-ink-secondary line-clamp-1">{r.replace(/^[-•*]\s*/, '').trim()}</span>
                  </li>
                ))}
                {risks.length > 2 && (
                  <li className="text-xs text-ink-tertiary pl-3">+{risks.length - 2} more</li>
                )}
              </ul>
            );
          })()}
        </div>
      </div>

      <div className="px-5 py-4 border-t border-surface-secondary flex items-center gap-2 flex-wrap">
        <Button variant="primary" size="sm" onClick={() => onReadMore(project)} className="flex-1">
          Click to read more
          <ArrowRight size={13} />
        </Button>
        {project.status === 'live' && project.kpis && (
          <Button variant="kpi" size="sm" onClick={() => onViewKPIs(project)} className="flex-1">
            <BarChart2 size={13} />
            Click to see KPIs
          </Button>
        )}
      </div>
    </motion.div>
  );
}
