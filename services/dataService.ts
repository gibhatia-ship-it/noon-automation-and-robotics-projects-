/**
 * dataService.ts — pure query functions over the dashboard data shape.
 *
 * All functions accept an optional `data` / `mapData` parameter.
 * When provided (live Google Sheets data), it is used.
 * When omitted, the static mock files are used as fallback (dev / offline).
 *
 * No component reads from data/* files directly — they always go through here.
 */

import staticProjects from '@/data/projects';
import staticMaps     from '@/data/mapZones';
import type {
  Project, ProjectSection, CountryData,
  MapZone, CountryMapData, Country,
  ProjectsData, MapData,
} from '@/types';

// ---------------------------------------------------------------------------
// Project helpers
// ---------------------------------------------------------------------------

export function getCountryProjects(country: Country, data?: ProjectsData): CountryData {
  return (data ?? staticProjects)[country];
}

export function getAllProjects(country: Country, data?: ProjectsData): Project[] {
  return (data ?? staticProjects)[country].sections.flatMap((s) => s.projects);
}

export function getSections(country: Country, data?: ProjectsData): ProjectSection[] {
  return (data ?? staticProjects)[country].sections;
}

export function getLastSynced(data?: ProjectsData): string {
  return (data ?? staticProjects).lastSynced;
}

export function getSummaryStats(country: Country, data?: ProjectsData) {
  const projects = getAllProjects(country, data);
  return {
    total:      projects.length,
    live:       projects.filter((p) => p.status === 'live').length,
    inProgress: projects.filter((p) => p.status === 'in-progress').length,
    planned:    projects.filter((p) => p.status === 'planned').length,
    onHold:     projects.filter((p) => p.status === 'on-hold').length,
  };
}

export function getTypeStats(country: Country, data?: ProjectsData) {
  const projects = getAllProjects(country, data);
  return {
    liveDrones:    projects.reduce((s, p) => s + (p.liveDrones    ?? 0), 0),
    liveRobots:    projects.reduce((s, p) => s + (p.liveRobots    ?? 0), 0),
    liveVans:      projects.reduce((s, p) => s + (p.liveVans      ?? 0), 0),
    plannedDrones: projects.reduce((s, p) => s + (p.plannedDrones ?? 0), 0),
    plannedRobots: projects.reduce((s, p) => s + (p.plannedRobots ?? 0), 0),
    plannedVans:   projects.reduce((s, p) => s + (p.plannedVans   ?? 0), 0),
  };
}

export function getSectionCounts(projects: Project[]) {
  return {
    live:       projects.filter((p) => p.status === 'live').length,
    inProgress: projects.filter((p) => p.status === 'in-progress').length,
    planned:    projects.filter((p) => p.status === 'planned').length,
    onHold:     projects.filter((p) => p.status === 'on-hold').length,
  };
}

export function getSectionUnitCounts(projects: Project[]) {
  const liveUnits    = projects.reduce((s, p) => s + (p.liveRobots ?? 0) + (p.liveDrones ?? 0) + (p.liveVans ?? 0), 0);
  const plannedUnits = projects.reduce((s, p) => s + (p.plannedRobots ?? 0) + (p.plannedDrones ?? 0) + (p.plannedVans ?? 0), 0);
  return { liveUnits, plannedUnits };
}

// ---------------------------------------------------------------------------
// Map helpers
// ---------------------------------------------------------------------------

export function getMapData(country: Country, data?: MapData): CountryMapData {
  return (data ?? staticMaps)[country];
}

export function getZoneById(country: Country, zoneId: string, data?: MapData): MapZone | undefined {
  return getMapData(country, data).zones.find((z) => z.id === zoneId);
}

export function getZoneProjects(
  country: Country,
  zoneId: string,
  projectsData?: ProjectsData,
  mapDataArg?: MapData,
): Project[] {
  const zone = getZoneById(country, zoneId, mapDataArg);
  if (!zone) return [];
  return getAllProjects(country, projectsData).filter((p) =>
    zone.projectIds.includes(p.id)
  );
}
