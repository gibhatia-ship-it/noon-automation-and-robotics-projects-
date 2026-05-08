'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { Filter } from 'lucide-react';
import type { Country, Project, MapZone, MapData, ProjectsData } from '@/types';
import { getMapData, getZoneProjects } from '@/services/dataService';
import ZonePanel from './ZonePanel';

const MapInner = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-surface-secondary">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-noon-yellow border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-ink-tertiary">Loading map…</p>
      </div>
    </div>
  ),
});

interface Props {
  country: Country;
  mapData?: MapData;
  projectsData?: ProjectsData;
  onReadMore: (p: Project) => void;
  onViewKPIs: (p: Project) => void;
}

export default function MapModule({ country, mapData, projectsData, onReadMore, onViewKPIs }: Props) {
  const [selectedZone,  setSelectedZone]  = useState<MapZone | null>(null);
  const [flyToZoneId,   setFlyToZoneId]   = useState<string | null>(null);
  const [filterValue,   setFilterValue]   = useState('');

  useEffect(() => {
    setSelectedZone(null);
    setFlyToZoneId(null);
    setFilterValue('');
  }, [country]);

  const countryMap   = getMapData(country, mapData);
  const zoneProjects = selectedZone
    ? getZoneProjects(country, selectedZone.id, projectsData, mapData)
    : [];

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const zoneId = e.target.value;
    setFilterValue(zoneId);
    if (!zoneId) return;
    const zone = countryMap.zones.find((z) => z.id === zoneId);
    if (zone) {
      setSelectedZone(zone);
      setFlyToZoneId(zoneId);
    }
  };

  return (
    <div className="relative h-[520px] rounded-2xl overflow-hidden border border-surface-tertiary shadow-card">
      <MapInner
        center={countryMap.center}
        zoom={countryMap.zoom}
        zones={countryMap.zones}
        selectedZoneId={selectedZone?.id}
        flyToZoneId={flyToZoneId}
        onZoneClick={(zone) => {
          setSelectedZone(zone);
          setFlyToZoneId(null);
        }}
      />
      <ZonePanel
        zone={selectedZone}
        projects={zoneProjects}
        onClose={() => setSelectedZone(null)}
        onReadMore={onReadMore}
        onViewKPIs={onViewKPIs}
      />

      {/* Zone filter dropdown */}
      {countryMap.zones.length > 0 && (
        <div className="absolute top-3 left-3 z-[1000] flex items-center gap-1.5 bg-white/95 backdrop-blur rounded-xl px-3 py-2 shadow-card border border-surface-tertiary">
          <Filter size={12} className="text-ink-tertiary flex-shrink-0" />
          <select
            onChange={handleFilterChange}
            value={filterValue}
            className="text-xs text-ink-primary font-medium bg-transparent outline-none cursor-pointer pr-1"
          >
            <option value="" disabled>Jump to zone…</option>
            {countryMap.zones.map((z) => (
              <option key={z.id} value={z.id}>{z.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-xl px-3 py-2 shadow-card">
        <p className="text-xs font-semibold text-ink-secondary">
          {countryMap.zones.length} deployment zones · Click a polygon to explore
        </p>
      </div>
    </div>
  );
}
