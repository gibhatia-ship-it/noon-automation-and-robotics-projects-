'use client';

import { motion } from 'framer-motion';
import { Bot, Truck, Layers } from 'lucide-react';
import DroneIcon from '@/components/icons/DroneIcon';
import type { ProjectSection as IProjectSection, Project } from '@/types';
import { getSectionUnitCounts } from '@/services/dataService';
import ProjectCard from './ProjectCard';

interface Props {
  section: IProjectSection;
  onReadMore: (p: Project) => void;
  onViewKPIs: (p: Project) => void;
}

const ICONS: Record<string, React.ElementType> = {
  drone:   DroneIcon,
  robot:   Bot,
  van:     Truck,
  project: Layers,
};

const SECTION_ACCENT: Record<string, string> = {
  drone:   'border-noon-yellow/40 bg-noon-yellow/5',
  robot:   'border-surface-tertiary bg-surface-secondary',
  van:     'border-noon-red/20 bg-noon-red/5',
  project: 'border-blue-100 bg-blue-50/40',
};

export default function ProjectSection({ section, onReadMore, onViewKPIs }: Props) {
  const Icon   = ICONS[section.icon] ?? Bot;
  const units  = getSectionUnitCounts(section.projects);

  // Group projects by sub-type (type field = sub_category)
  const typeOrder: string[] = [];
  const groups: Record<string, Project[]> = {};
  for (const p of section.projects) {
    if (!groups[p.type]) { groups[p.type] = []; typeOrder.push(p.type); }
    groups[p.type].push(p);
  }
  const hasSubGroups = typeOrder.length > 1 && section.icon === 'robot';

  let cardIndex = 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Section header */}
      <div className={`flex items-center justify-between rounded-2xl border px-5 py-4 ${SECTION_ACCENT[section.icon]}`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-card">
            <Icon size={18} className="text-ink-primary" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink-primary">{section.name}</h2>
            <p className="text-xs text-ink-secondary">{section.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right">
            <div className="text-lg font-bold text-status-live leading-none">{units.liveUnits}</div>
            <div className="text-xs text-ink-tertiary">Live</div>
          </div>
          <div className="h-8 w-px bg-surface-tertiary" />
          <div className="text-right">
            <div className="text-lg font-bold text-status-planned leading-none">{units.plannedUnits}</div>
            <div className="text-xs text-ink-tertiary">Planned</div>
          </div>
        </div>
      </div>

      {/* Cards — flat or grouped by sub-type */}
      {hasSubGroups ? (
        <div className="space-y-6">
          {typeOrder.map((type) => {
            const typeProjects = groups[type];
            return (
              <div key={type}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px bg-surface-tertiary flex-1" />
                  <span className="text-xs font-semibold text-ink-tertiary uppercase tracking-widest px-1">
                    {type}
                  </span>
                  <div className="h-px bg-surface-tertiary flex-1" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {typeProjects.map((project) => {
                    const i = cardIndex++;
                    return (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onReadMore={onReadMore}
                        onViewKPIs={onViewKPIs}
                        index={i}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {section.projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              onReadMore={onReadMore}
              onViewKPIs={onViewKPIs}
              index={i}
            />
          ))}
        </div>
      )}
    </motion.section>
  );
}
