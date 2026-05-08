'use client';

import { motion } from 'framer-motion';
import type { Country, ProjectsData } from '@/types';
import { getSummaryStats } from '@/services/dataService';

interface Props {
  active: Country;
  onChange: (c: Country) => void;
  projectsData?: ProjectsData;
}

const COUNTRIES: { id: Country; label: string; flagSrc: string }[] = [
  { id: 'UAE', label: 'United Arab Emirates',    flagSrc: 'https://flagcdn.com/w40/ae.png' },
  { id: 'KSA', label: 'Kingdom of Saudi Arabia', flagSrc: 'https://flagcdn.com/w40/sa.png' },
];

export default function CountryTabs({ active, onChange, projectsData }: Props) {
  return (
    <div className="bg-white border-b border-surface-tertiary">
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10">
        <div className="flex gap-0">
          {COUNTRIES.map((c) => {
            const stats   = getSummaryStats(c.id, projectsData);
            const isActive = active === c.id;
            return (
              <button
                key={c.id}
                onClick={() => onChange(c.id)}
                className={`relative flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors duration-150 focus:outline-none ${
                  isActive ? 'text-ink-primary' : 'text-ink-tertiary hover:text-ink-secondary'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.flagSrc} alt={`${c.id} flag`} width={24} height={16} className="rounded-sm object-cover flex-shrink-0" />
                <div className="text-left">
                  <div className="font-semibold leading-tight">{c.id}</div>
                  <div className="text-xs text-ink-tertiary font-normal">
                    {stats.live} live · {stats.inProgress} active
                  </div>
                </div>
                {isActive && (
                  <motion.div
                    layoutId="country-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-noon-yellow"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
