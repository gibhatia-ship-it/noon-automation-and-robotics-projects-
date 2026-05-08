'use client';

import { useState, useCallback } from 'react';
import { useRouter }              from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import type { Country, Project, ProjectsData, MapData } from '@/types';
import { getSections, getTypeStats } from '@/services/dataService';
import Header        from '@/components/layout/Header';
import CountryTabs   from '@/components/layout/CountryTabs';
import ProjectSection from '@/components/projects/ProjectSection';
import ProjectModal  from '@/components/projects/ProjectModal';
import KPIModal      from '@/components/projects/KPIModal';
import MapModule     from '@/components/map/MapModule';
import { Bot, Truck, Map as MapIcon, ChevronDown, RefreshCw, CheckCircle2, Package } from 'lucide-react';
import DroneIcon from '@/components/icons/DroneIcon';

interface Props {
  initialData: {
    projects: ProjectsData;
    maps: MapData;
  };
}

export default function DashboardClient({ initialData }: Props) {
  const router = useRouter();

  const [country,         setCountry]         = useState<Country>('UAE');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [kpiProject,      setKpiProject]      = useState<Project | null>(null);
  const [showMap,         setShowMap]         = useState(true);
  const [refreshing,      setRefreshing]      = useState(false);
  const [refreshed,       setRefreshed]       = useState(false);

  const { projects, maps } = initialData;
  const sections   = getSections(country, projects);
  const typeStats  = getTypeStats(country, projects);

  const handleCountryChange = (c: Country) => {
    setCountry(c);
    setSelectedProject(null);
    setKpiProject(null);
  };

  /** Invalidate ISR cache then trigger a soft re-render with fresh server data */
  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshed(false);
    try {
      await fetch('/api/refresh', { method: 'POST' });
      router.refresh(); // re-runs page.tsx server component with fresh Sheets data
      setRefreshed(true);
      setTimeout(() => setRefreshed(false), 3000);
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setRefreshing(false);
    }
  }, [refreshing, router]);

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col">
      <Header lastSynced={projects.lastSynced} />
      <CountryTabs active={country} onChange={handleCountryChange} projectsData={projects} />

      {/* Type stats bar + controls */}
      <div className="bg-white border-b border-surface-tertiary">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-5 flex items-center gap-0 overflow-x-auto">

          <TypeStatGroup
            icon={<DroneIcon size={16} className="text-ink-secondary" />}
            label="Drones"
            live={typeStats.liveDrones}
            planned={typeStats.plannedDrones}
          />
          <div className="h-14 w-px bg-surface-tertiary mx-6 flex-shrink-0" />
          <TypeStatGroup
            icon={<Bot size={16} className="text-ink-secondary" />}
            label="Robots"
            live={typeStats.liveRobots}
            planned={typeStats.plannedRobots}
          />
          <div className="h-14 w-px bg-surface-tertiary mx-6 flex-shrink-0" />
          <TypeStatGroup
            icon={<Truck size={16} className="text-ink-secondary" />}
            label="Autonomous Vans"
            live={typeStats.liveVans}
            planned={typeStats.plannedVans}
          />

          {/* Total autonomous deliveries — country-specific */}
          {(projects.totalDeliveries?.[country] ?? 0) > 0 && (
            <>
              <div className="h-14 w-px bg-surface-tertiary mx-6 flex-shrink-0" />
              <div className="bg-noon-yellow/20 rounded-2xl px-5 py-3 flex-shrink-0 border border-noon-yellow/30">
                <div className="flex items-center gap-2 mb-1">
                  <Package size={14} className="text-ink-secondary" />
                  <span className="text-xs font-bold text-ink-secondary uppercase tracking-widest">Total Deliveries</span>
                </div>
                <div className="text-2xl font-black text-ink-primary leading-none">
                  {(projects.totalDeliveries?.[country] ?? 0).toLocaleString()}
                </div>
              </div>
            </>
          )}

          {/* Right-side controls */}
          <div className="ml-auto pl-6 flex items-center gap-2 flex-shrink-0">

            {/* Manual refresh */}
            <motion.button
              onClick={handleRefresh}
              disabled={refreshing}
              whileTap={{ scale: 0.94 }}
              className={`flex items-center gap-1.5 text-xs font-semibold rounded-xl px-3 py-2 transition-all duration-150 ${
                refreshed
                  ? 'bg-status-live-bg text-status-live-text'
                  : 'bg-surface-secondary hover:bg-surface-tertiary text-ink-secondary hover:text-ink-primary'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
              title="Pull latest data from Google Sheets"
            >
              {refreshed ? (
                <>
                  <CheckCircle2 size={13} />
                  Updated
                </>
              ) : (
                <>
                  <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                  {refreshing ? 'Refreshing…' : 'Refresh now'}
                </>
              )}
            </motion.button>

            {/* Map toggle */}
            <button
              onClick={() => setShowMap((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary bg-surface-secondary hover:bg-surface-tertiary rounded-xl px-3 py-2 transition-colors"
            >
              <MapIcon size={13} />
              {showMap ? 'Hide Map' : 'Show Map'}
              <ChevronDown size={12} className={`transition-transform ${showMap ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-6 lg:px-10 py-8 space-y-10">

        {/* Map */}
        <AnimatePresence>
          {showMap && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="space-y-3 pb-2">
                <div className="flex items-center gap-2">
                  <MapIcon size={15} className="text-ink-tertiary" />
                  <h2 className="text-sm font-semibold text-ink-primary">
                    Deployment Zone Map — {country}
                  </h2>
                  <span className="text-xs text-ink-tertiary bg-surface-tertiary rounded-full px-2 py-0.5">
                    Live polygons from Google Sheets
                  </span>
                </div>
                <MapModule
                  country={country}
                  mapData={maps}
                  projectsData={projects}
                  onReadMore={setSelectedProject}
                  onViewKPIs={setKpiProject}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Project sections */}
        <AnimatePresence mode="wait">
          <motion.div
            key={country}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="space-y-10"
          >
            {sections.map((section) => (
              <ProjectSection
                key={section.id}
                section={section}
                onReadMore={setSelectedProject}
                onViewKPIs={setKpiProject}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        <footer className="pt-6 pb-2 border-t border-surface-tertiary flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-ink-tertiary">
            noon Automation Command Centre · UAE &amp; KSA Operations · 2026
          </p>
          <p className="text-xs text-ink-tertiary">
            Auto-refreshes every 24 h · Manual refresh available · Google Sheets connected
          </p>
        </footer>
      </main>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenKPIs={(p) => {
          setSelectedProject(null);
          setTimeout(() => setKpiProject(p), 120);
        }}
      />
      <KPIModal project={kpiProject} onClose={() => setKpiProject(null)} />
    </div>
  );
}

function TypeStatGroup({
  icon, label, live, planned,
}: {
  icon: React.ReactNode;
  label: string;
  live: number;
  planned: number;
}) {
  return (
    <div className="flex flex-col gap-2.5 flex-shrink-0">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-xs font-bold text-ink-secondary uppercase tracking-widest">{label}</span>
      </div>
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-status-live flex-shrink-0" />
          <div>
            <div className="text-2xl font-black text-status-live leading-none">{live}</div>
            <div className="text-xs text-ink-tertiary mt-0.5">Live</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-status-planned flex-shrink-0" />
          <div>
            <div className="text-2xl font-black text-status-planned leading-none">{planned}</div>
            <div className="text-xs text-ink-tertiary mt-0.5">Planned</div>
          </div>
        </div>
      </div>
    </div>
  );
}
