'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, TrendingUp, Layers } from 'lucide-react';
import type { MapZone, Project } from '@/types';

interface Props {
  zone: MapZone | null;
  projects: Project[];
  onClose: () => void;
  onReadMore: (p: Project) => void;
  onViewKPIs: (p: Project) => void;
}

export default function ZonePanel({ zone, projects, onClose }: Props) {
  if (!zone) return null;

  // Aggregate KPI data from linked live projects (sourced from KPIs tab via matchKPISimple)
  const d1Total = projects.reduce((s, p) => s + (p.kpis?.d1Deliveries ?? 0), 0)
    || (zone.stats.d1Deliveries ?? zone.stats.deliveriesToday ?? 0);
  const totalDeliveries = projects.reduce((s, p) => s + (p.kpis?.ytdDeliveries ?? 0), 0)
    || (zone.stats.ytdDeliveries ?? 0);

  // Build unique solution types: "Category · Sub-category"
  const seen = new Set<string>();
  const solutionTypes = projects
    .map((p) => p.category ? `${p.category} · ${p.type}` : p.type)
    .filter((t) => { if (seen.has(t)) return false; seen.add(t); return true; });

  return (
    <AnimatePresence>
      {zone && (
        <motion.div
          key={zone.id}
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          className="absolute top-4 right-4 w-72 bg-white rounded-2xl shadow-modal overflow-hidden z-[1000]"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-noon-yellow/10 border-b border-noon-yellow/20 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-ink-tertiary uppercase tracking-widest mb-0.5">Zone</p>
              <h3 className="text-base font-bold text-ink-primary">{zone.name}</h3>
            </div>
            <button
              onClick={onClose}
              className="text-ink-tertiary hover:text-ink-primary mt-0.5 flex-shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {/* Type of solution */}
            <div className="bg-surface-secondary rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 mb-2">
                <Layers size={12} className="text-ink-tertiary" />
                <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">Type of Solution</span>
              </div>
              {solutionTypes.length > 0 ? (
                <ul className="space-y-1">
                  {solutionTypes.map((t) => (
                    <li key={t} className="text-sm font-medium text-ink-primary">{t}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-tertiary">–</p>
              )}
            </div>

            {/* D-1 Deliveries */}
            <div className="bg-surface-secondary rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1">
                <Package size={12} className="text-ink-tertiary" />
                <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">D-1 Deliveries</span>
              </div>
              <div className="text-2xl font-black text-ink-primary">{d1Total.toLocaleString()}</div>
            </div>

            {/* Total Deliveries */}
            <div className="bg-surface-secondary rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingUp size={12} className="text-ink-tertiary" />
                <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-wide">Total Deliveries</span>
              </div>
              <div className="text-2xl font-black text-ink-primary">{totalDeliveries.toLocaleString()}</div>
            </div>
          </div>

          <div className="px-4 pb-4">
            <p className="text-xs text-ink-tertiary text-center">Live data from Google Sheets</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
