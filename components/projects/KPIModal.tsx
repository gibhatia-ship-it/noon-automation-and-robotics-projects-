'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Clock, AlertCircle, CheckCircle2, RotateCcw, TrendingUp } from 'lucide-react';
import type { Project } from '@/types';

interface Props {
  project: Project | null;
  onClose: () => void;
}

export default function KPIModal({ project, onClose }: Props) {
  const kpis = project?.kpis;
  return (
    <AnimatePresence>
      {project && kpis && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="bg-white rounded-3xl shadow-modal w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-status-live-bg border-b border-status-live/20 px-6 py-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-live opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-status-live" />
                  </span>
                  <span className="text-xs font-semibold text-status-live-text uppercase tracking-widest">Live KPIs</span>
                </div>
                <h2 className="text-lg font-bold text-ink-primary leading-snug">{project.name}</h2>
                <p className="text-xs text-ink-secondary mt-0.5">{project.category ?? project.type} · {project.area}</p>
              </div>
              <button onClick={onClose} className="text-ink-tertiary hover:text-ink-primary mt-0.5">
                <X size={18} />
              </button>
            </div>

            {/* 6 KPI tiles in 2×3 grid */}
            <div className="p-6 grid grid-cols-2 gap-4">
              {/* D-1 Deliveries */}
              <div className="bg-surface-secondary rounded-2xl p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <Package size={14} className="text-ink-tertiary" />
                  <span className="text-xs text-ink-tertiary font-medium uppercase tracking-wide">D-1 Deliveries</span>
                </div>
                <div className="text-3xl font-bold text-ink-primary">{kpis.d1Deliveries.toLocaleString()}</div>
              </div>

              {/* Total Deliveries */}
              <div className="bg-surface-secondary rounded-2xl p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <TrendingUp size={14} className="text-ink-tertiary" />
                  <span className="text-xs text-ink-tertiary font-medium uppercase tracking-wide">Total Deliveries</span>
                </div>
                <div className="text-3xl font-bold text-ink-primary">{kpis.ytdDeliveries.toLocaleString()}</div>
              </div>

              {/* Avg Delivery Time */}
              <div className="bg-surface-secondary rounded-2xl p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <Clock size={14} className="text-ink-tertiary" />
                  <span className="text-xs text-ink-tertiary font-medium uppercase tracking-wide">Avg Delivery Time</span>
                </div>
                <div className="text-3xl font-bold text-ink-primary">{kpis.deliveryTime}</div>
              </div>

              {/* Cancellation Rate */}
              <div className="bg-surface-secondary rounded-2xl p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <AlertCircle size={14} className="text-ink-tertiary" />
                  <span className="text-xs text-ink-tertiary font-medium uppercase tracking-wide">Cancellation Rate</span>
                </div>
                <div className={`text-3xl font-bold ${kpis.cancellationRate > 5 ? 'text-status-hold' : 'text-ink-primary'}`}>
                  {kpis.cancellationRate}%
                </div>
              </div>

              {/* % ONA */}
              <div className="bg-surface-secondary rounded-2xl p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <CheckCircle2 size={14} className="text-ink-tertiary" />
                  <span className="text-xs text-ink-tertiary font-medium uppercase tracking-wide">% ONA</span>
                </div>
                <div className={`text-3xl font-bold ${(kpis.onaRate ?? 0) < 90 ? 'text-status-hold' : 'text-ink-primary'}`}>
                  {kpis.onaRate ?? 0}%
                </div>
              </div>

              {/* Total Refunds */}
              <div className="bg-surface-secondary rounded-2xl p-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <RotateCcw size={14} className="text-ink-tertiary" />
                  <span className="text-xs text-ink-tertiary font-medium uppercase tracking-wide">Total Refunds</span>
                </div>
                <div className="text-3xl font-bold text-ink-primary">
                  {(kpis.totalRefunds ?? 0).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="px-6 pb-5">
              <p className="text-xs text-ink-tertiary text-center">
                Data refreshed daily · Last updated {project.lastUpdated}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
