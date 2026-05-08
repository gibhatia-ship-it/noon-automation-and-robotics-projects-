'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Users, Calendar, AlertTriangle, CheckCircle2, Cpu } from 'lucide-react';
import type { Project } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';

interface Props {
  project: Project | null;
  onClose: () => void;
  onOpenKPIs: (p: Project) => void;
}

export default function ProjectModal({ project, onClose, onOpenKPIs }: Props) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="bg-white rounded-3xl shadow-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white rounded-t-3xl border-b border-surface-tertiary px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-ink-tertiary font-medium uppercase tracking-widest mb-0.5">{project.type}</p>
                <h2 className="text-xl font-bold text-ink-primary leading-tight">{project.name}</h2>
                <p className="text-sm text-ink-secondary mt-0.5">{project.area}</p>
                <div className="mt-2.5">
                  <StatusBadge status={project.status} pulse />
                </div>
              </div>
              <button onClick={onClose} className="flex-shrink-0 mt-1 text-ink-tertiary hover:text-ink-primary transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              <p className="text-sm text-ink-secondary leading-relaxed">{project.description}</p>

              {/* Meta row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-surface-secondary rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <MapPin size={13} className="text-ink-tertiary" />
                    <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">Area</span>
                  </div>
                  <p className="text-sm font-medium text-ink-primary">{project.area}</p>
                </div>
                <div className="bg-surface-secondary rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Calendar size={13} className="text-ink-tertiary" />
                    <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">Timeline</span>
                  </div>
                  <p className="text-sm font-medium text-ink-primary">{project.timeline}</p>
                </div>
                <div className="bg-surface-secondary rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Users size={13} className="text-ink-tertiary" />
                    <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">Partners</span>
                  </div>
                  <p className="text-sm font-medium text-ink-primary">{project.partners.join(', ')}</p>
                </div>
              </div>

              {/* Current status */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={15} className="text-status-live" />
                  <h3 className="text-sm font-semibold text-ink-primary">Current Status</h3>
                </div>
                <div className="bg-noon-yellow/15 rounded-2xl p-4">
                  {(() => {
                    const lines = (project.currentStatus || '')
                      .split('\n')
                      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
                      .filter((l) => l.length > 2);
                    if (lines.length <= 1) {
                      return <p className="text-sm text-ink-secondary leading-relaxed">{project.currentStatus}</p>;
                    }
                    return (
                      <ul className="space-y-2">
                        {lines.map((line, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="flex-shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full bg-ink-tertiary" />
                            <span className="text-sm text-ink-secondary leading-relaxed">{line}</span>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              </div>

              {/* Autonomous solutions unit counts */}
              {(() => {
                const units = [
                  { label: 'Robots', live: project.liveRobots ?? 0, planned: project.plannedRobots ?? 0 },
                  { label: 'Drones', live: project.liveDrones ?? 0, planned: project.plannedDrones ?? 0 },
                  { label: 'Vans',   live: project.liveVans   ?? 0, planned: project.plannedVans   ?? 0 },
                ].filter((u) => u.live > 0 || u.planned > 0);
                if (!units.length) return null;
                return (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Cpu size={15} className="text-ink-tertiary" />
                      <h3 className="text-sm font-semibold text-ink-primary">Autonomous Solutions</h3>
                    </div>
                    <div className="bg-noon-yellow/15 rounded-2xl p-4 flex flex-wrap gap-4">
                      {units.map((u) => (
                        <div key={u.label} className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-ink-secondary">{u.label}:</span>
                          <span className="text-sm font-bold text-status-live">{u.live} Live</span>
                          <span className="text-ink-tertiary">·</span>
                          <span className="text-sm font-bold text-status-planned">{u.planned} Planned</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Key risks */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={15} className="text-status-progress" />
                  <h3 className="text-sm font-semibold text-ink-primary">Key Risks</h3>
                </div>
                <div className="bg-red-50 rounded-2xl p-4">
                  {(() => {
                    const risks = project.risks.filter((r) => r !== 'No risks logged');
                    if (!risks.length) return <p className="text-sm text-ink-tertiary">N/A</p>;
                    return (
                      <ul className="space-y-2">
                        {risks.map((risk, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="flex-shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full bg-noon-red" />
                            <span className="text-sm text-ink-secondary">{risk.replace(/^[-•*]\s*/, '').trim()}</span>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              </div>

              {project.status === 'live' && project.kpis && (
                <div className="pt-1">
                  <Button
                    variant="kpi"
                    size="md"
                    className="w-full"
                    onClick={() => {
                      onClose();
                      setTimeout(() => onOpenKPIs(project), 100);
                    }}
                  >
                    Click to see KPIs
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
