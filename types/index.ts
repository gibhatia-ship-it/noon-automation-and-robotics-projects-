export type ProjectStatus = 'live' | 'in-progress' | 'planned' | 'on-hold' | 'completed';
export type Country = 'UAE' | 'KSA';
export type SectionType = 'delivery-drones' | 'delivery-robots' | 'autonomous-vans' | 'other-projects';

export interface KPIData {
  d1Deliveries: number;
  ytdDeliveries: number;
  deliveryTime: string;
  cancellationRate: number;
  onaRate?: number;
  totalRefunds?: number;
  trend?: 'up' | 'down' | 'stable';
}

export interface Project {
  id: string;
  name: string;
  type: string;
  description: string;
  partners: string[];
  area: string;
  status: ProjectStatus;
  timeline: string;
  risks: string[];
  currentStatus: string;
  currentWeekProgress: string[];
  nextWeekMilestones: string[];
  kpis?: KPIData;
  zoneIds?: string[];
  lastUpdated: string;
  liveRobots?: number;
  plannedRobots?: number;
  liveDrones?: number;
  plannedDrones?: number;
  liveVans?: number;
  plannedVans?: number;
  category?: string;
}

export interface ProjectSection {
  id: SectionType;
  name: string;
  icon: string;
  description: string;
  projects: Project[];
}

export interface CountryData {
  sections: ProjectSection[];
}

export interface ProjectsData {
  UAE: CountryData;
  KSA: CountryData;
  lastSynced: string;
  totalDeliveries?: { UAE: number; KSA: number };
}

export interface MapZoneStats {
  activeUnits: number;
  deliveriesToday: number;
  d1Deliveries?: number;
  ytdDeliveries?: number;
  coverage: string;
  successRate: string;
}

export interface MapZone {
  id: string;
  name: string;
  coordinates: [number, number][][];
  projectIds: string[];
  stats: MapZoneStats;
  fillColor?: string;
}

export interface CountryMapData {
  center: [number, number];
  zoom: number;
  zones: MapZone[];
}

export interface MapData {
  UAE: CountryMapData;
  KSA: CountryMapData;
}

export interface SelectedZone {
  zone: MapZone;
  projects: Project[];
}

export interface TypeStats {
  liveRobots: number;
  liveDrones: number;
  liveVans: number;
  plannedRobots: number;
  plannedDrones: number;
  plannedVans: number;
}
