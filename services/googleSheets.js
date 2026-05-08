/**
 * googleSheets.js — single source of truth for all Google Sheets data fetching.
 *
 * Architecture:
 *  - One public sheet, 4 tabs, fetched via the gviz CSV export (no API key required for public sheets)
 *  - fetch() uses Next.js built-in cache with revalidate: 86400 (24 h ISR)
 *  - If any tab fetch fails, the caller catches and falls back to static mock data
 *  - To add a new tab: add fetchTab(TAB_NAME) + a parse function + export it from fetchAllDashboardData()
 */

import Papa from 'papaparse';

const SHEET_ID = '10VJJsmVd8vXqSMWM7XcTQzDt91lclAVQPS0opFdUxsw';
const SHEET_BASE = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=`;
const REVALIDATE_SECONDS = 86400; // 24 hours

// ---------------------------------------------------------------------------
// Internal: fetch a single tab as a 2-D array of strings
// ---------------------------------------------------------------------------
async function fetchTab(tabName) {
  const url = `${SHEET_BASE}${encodeURIComponent(tabName)}`;
  const res = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
    headers: { Accept: 'text/csv' },
  });
  if (!res.ok) throw new Error(`Sheets fetch failed — tab "${tabName}" (${res.status})`);
  const text = await res.text();
  const { data, errors } = Papa.parse(text, { skipEmptyLines: true });
  if (errors.length) console.warn(`[googleSheets] CSV warnings for "${tabName}":`, errors.slice(0, 2));
  return data; // string[][]
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------
const STATUS_MAP = {
  live: 'live',
  'in-progress': 'in-progress',
  planned: 'planned',
  'on-hold': 'on-hold',
  completed: 'completed',
};

function normaliseStatus(raw) {
  return STATUS_MAP[(raw || '').toLowerCase().trim()] || 'planned';
}

function slugify(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Split a bullet-pointed text block into individual strings */
function parseBullets(text) {
  if (!text) return [];
  return (text || '')
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length > 3 && l !== '-');
}

// Category label → section definition mapping
const SECTION_DEFS = {
  'delivery robots':  { id: 'delivery-robots',   name: 'Delivery Robots',   icon: 'robot',   description: 'Ground-based autonomous robot fleet for last-metre and in-building delivery' },
  'delivery drones':  { id: 'delivery-drones',   name: 'Delivery Drones',   icon: 'drone',   description: 'Autonomous aerial delivery operations' },
  'deliver drones':   { id: 'delivery-drones',   name: 'Delivery Drones',   icon: 'drone',   description: 'Autonomous aerial delivery operations' }, // sheet typo
  'autonomous vans':  { id: 'autonomous-vans',   name: 'Autonomous Vans',   icon: 'van',     description: 'Self-driving vehicle fleet for last-mile and middle-mile logistics' },
  'other projects':   { id: 'other-projects',    name: 'Other Projects',    icon: 'project', description: 'Additional automation initiatives and emerging technology pilots' },
};

const SECTION_ORDER = ['delivery-drones', 'delivery-robots', 'autonomous-vans', 'other-projects'];

// ---------------------------------------------------------------------------
// "KPIs" tab — simple flat KPI table (one row per live deployment)
// Columns: blank | country | sub_category | deployment_area | d-1 deliveries |
//          ytd deliveries | average delivery time | % cancellations
// ---------------------------------------------------------------------------
function parseKPIsSimple(rows) {
  // cols: blank | country | sub_category | deployment_area | d-1 | total | avg time | % cancel | % ONA | total refunds
  const map = {}; // normalised deployment_area → KPIData
  if (!rows || rows.length < 2) return map;
  const norm = (s) => (s || '').toLowerCase().replace(/\s+/g, '');
  for (const row of rows.slice(1)) {
    const area = (row[3] || '').trim();
    if (!area) continue;
    const d1         = parseInt((row[4] || '0').replace(/,/g, ''))        || 0;
    const ytd        = parseInt((row[5] || '0').replace(/,/g, ''))        || 0;
    const avgTime    = parseFloat(row[6] || '0')                          || 0;
    const cancelRate = parseFloat((row[7] || '0%').replace('%', ''))      || 0;
    const onaRate    = parseFloat((row[8] || '0%').replace('%', ''))      || 0;
    const refunds    = parseInt((row[9]  || '0').replace(/,/g, ''))       || 0;
    map[norm(area)] = {
      d1Deliveries:    d1,
      ytdDeliveries:   ytd,
      deliveryTime:    avgTime > 0 ? `${avgTime.toFixed(1)} min` : 'N/A',
      cancellationRate: cancelRate,
      onaRate,
      totalRefunds:    refunds,
    };
  }
  return map;
}

/** Match project area to KPI rows. Exact match wins; falls back to substring only when no exact match found. */
function matchKPISimple(area, kpiMap) {
  const norm = (s) => (s || '').toLowerCase().replace(/\s+/g, '');
  const normArea = norm(area);

  // Exact match first — prevents over-aggregation across similar areas (e.g. Townsquare UNA vs Liva)
  if (kpiMap[normArea]) return kpiMap[normArea];

  const keys = Object.keys(kpiMap).filter((k) => normArea.includes(k) || k.includes(normArea));
  if (!keys.length) return undefined;

  let d1 = 0, ytd = 0, totalTime = 0, timeCount = 0, cancelSum = 0, onaSum = 0, refunds = 0;
  for (const k of keys) {
    const kpi = kpiMap[k];
    d1      += kpi.d1Deliveries    || 0;
    ytd     += kpi.ytdDeliveries   || 0;
    const t  = parseFloat(kpi.deliveryTime) || 0;
    if (t > 0) { totalTime += t; timeCount++; }
    cancelSum += kpi.cancellationRate || 0;
    onaSum    += kpi.onaRate          || 0;
    refunds   += kpi.totalRefunds     || 0;
  }
  const n = keys.length;
  return {
    d1Deliveries:     d1,
    ytdDeliveries:    ytd,
    deliveryTime:     timeCount > 0 ? `${(totalTime / timeCount).toFixed(1)} min` : 'N/A',
    cancellationRate: +(cancelSum / n).toFixed(2),
    onaRate:          +(onaSum / n).toFixed(2),
    totalRefunds:     refunds,
  };
}

// Sub-categories that should always be shown as 'completed'
const COMPLETED_SUBCATEGORIES = new Set(['driftx', 'liwa festival']);

// ---------------------------------------------------------------------------
// Tab A: Project details → ProjectsData shape
// ---------------------------------------------------------------------------
function parseProjectDetails(rows, kpiMap) {
  const empty = { lastSynced: new Date().toISOString(), UAE: { sections: [] }, KSA: { sections: [] } };
  if (!rows || rows.length < 2) return empty;

  // col indices (0-based): 0=blank, 1=country, 2=category, 3=sub_category,
  // 4=description, 5=partner, 6=deployment_area, 7=status, 8=timeline,
  // 9=live_robots, 10=planned_robots, 11=live_drones, 12=planned_drones,
  // 13=live_vans, 14=planned_vans, 15=Current status, 16=Key risks
  const COL = {
    country:1, category:2, sub:3, desc:4, partner:5, area:6, status:7, timeline:8,
    liveRobots:9, plannedRobots:10, liveDrones:11, plannedDrones:12, liveVans:13, plannedVans:14,
    curStatus:15, risks:16,
  };

  const buckets = { UAE: {}, KSA: {} };

  for (const row of rows.slice(1)) {
    const country  = (row[COL.country]  || '').trim();
    const category = (row[COL.category] || '').trim().toLowerCase();
    const sub      = (row[COL.sub]      || '').trim();
    const area     = (row[COL.area]     || '').trim();

    if (!country || !area || !buckets[country]) continue;

    const sectionDef = SECTION_DEFS[category];
    if (!sectionDef) continue; // skip "Other projects" and unknown categories

    const subLower = sub.toLowerCase().trim();
    const rawStatus = COMPLETED_SUBCATEGORIES.has(subLower) ? 'completed' : normaliseStatus(row[COL.status]);
    const bullets = parseBullets(row[COL.curStatus]);
    const risks   = parseBullets(row[COL.risks]).filter((r) => r !== '-') ;
    const id      = `${slugify(country)}-${slugify(sub)}-${slugify(area)}`;

    const parseUnit = (val) => parseInt((val || '0').replace(/,/g, '')) || 0;

    const project = {
      id,
      name:                 sub,
      type:                 sub,
      description:          (row[COL.desc]     || sub).trim(),
      partners:             [(row[COL.partner]  || '').trim()].filter(Boolean),
      area,
      status:               rawStatus,
      timeline:             (row[COL.timeline]  || 'TBD').trim(),
      risks:                risks.length ? risks : ['No risks logged'],
      currentStatus:        (row[COL.curStatus] || 'No update available.').trim(),
      currentWeekProgress:  bullets,
      nextWeekMilestones:   [],
      kpis:                 rawStatus === 'live' ? matchKPISimple(area, kpiMap) : undefined,
      zoneIds:              [],
      lastUpdated:          new Date().toISOString().split('T')[0],
      liveRobots:           parseUnit(row[COL.liveRobots]),
      plannedRobots:        parseUnit(row[COL.plannedRobots]),
      liveDrones:           parseUnit(row[COL.liveDrones]),
      plannedDrones:        parseUnit(row[COL.plannedDrones]),
      liveVans:             parseUnit(row[COL.liveVans]),
      plannedVans:          parseUnit(row[COL.plannedVans]),
      category:             sectionDef.name,
    };

    const sid = sectionDef.id;
    if (!buckets[country][sid]) buckets[country][sid] = { ...sectionDef, projects: [] };
    buckets[country][sid].projects.push(project);
  }

  const buildCountry = (c) => ({
    sections: SECTION_ORDER.map((id) => buckets[c][id]).filter(Boolean),
  });

  return {
    lastSynced: new Date().toISOString(),
    UAE: buildCountry('UAE'),
    KSA: buildCountry('KSA'),
  };
}

// ---------------------------------------------------------------------------
// Tab "Maps KML" — WKT polygon zones
//
// Sheet columns: blank | country | sub_category | deployment_area | status | map kml
// WKT format:   POLYGON ((lng lat, lng lat, ...))   ← longitude first (standard WKT/GeoJSON)
// Leaflet needs: [[lat, lng], ...]                  ← latitude first
//
// Zone IDs are generated to match project IDs so the zone panel can link to projects.
// Stats (activeUnits, deliveriesToday) are not in the sheet — shown as operational placeholders.
// To add stats: append columns to the Maps KML tab and extend parseKMLZones() below.
// ---------------------------------------------------------------------------

const ZONE_FILL = {
  live:          '#ECE81A', // noon yellow
  'in-progress': '#D97706', // amber
  planned:       '#9CA3AF', // gray
  'on-hold':     '#DA291C', // noon red
};

/** Parse WKT POLYGON ((lng lat, ...)) → Leaflet [[lat, lng], ...] */
function parseWKTPolygon(wkt) {
  if (!wkt) return [];
  const match = (wkt || '').match(/POLYGON\s*\(\(([^)]+)\)\)/i);
  if (!match) return [];
  return match[1]
    .split(',')
    .map((pair) => {
      const [lngStr, latStr] = pair.trim().split(/\s+/);
      const lng = parseFloat(lngStr);
      const lat = parseFloat(latStr);
      return isNaN(lat) || isNaN(lng) ? null : [lat, lng]; // Leaflet: [lat, lng]
    })
    .filter(Boolean);
}

function parseKMLZones(rows) {
  // col indices: 0=blank, 1=country, 2=sub_category, 3=deployment_area, 4=status, 5=map kml, 6=d-1, 7=ytd
  const zones = { UAE: [], KSA: [] };
  for (const row of rows.slice(1)) {
    const country = (row[1] || '').trim();
    const subCat  = (row[2] || '').trim();
    const area    = (row[3] || '').trim();
    const status  = normaliseStatus(row[4]);
    const wkt     = (row[5] || '').trim();
    const d1Val   = parseInt((row[6] || '0').replace(/,/g, '')) || 0;
    const ytdVal  = parseInt((row[7] || '0').replace(/,/g, '')) || 0;

    if (!country || !area || !wkt || !zones[country]) continue;

    const coords = parseWKTPolygon(wkt);
    if (coords.length < 3) {
      console.warn(`[googleSheets] Skipping invalid polygon for "${area}" (< 3 points)`);
      continue;
    }

    // ID mirrors the project ID formula so zone.projectIds can link automatically
    const zoneId    = `${slugify(country)}-${slugify(subCat)}-${slugify(area)}`;
    const projectId = zoneId;

    zones[country].push({
      id:          zoneId,
      name:        area,
      coordinates: [coords],
      projectIds:  [projectId],
      fillColor:   ZONE_FILL[status] || '#9CA3AF',
      stats: {
        activeUnits:     0,
        deliveriesToday: d1Val,
        d1Deliveries:    d1Val,
        ytdDeliveries:   ytdVal,
        coverage:        'See project details',
        successRate:     status.charAt(0).toUpperCase() + status.slice(1),
      },
    });
  }
  return zones;
}

// ---------------------------------------------------------------------------
// Public exports
// ---------------------------------------------------------------------------

/** Fetch and parse the Project details tab only */
export async function fetchProjectsData() {
  const [projectRows, kpiRows] = await Promise.all([
    fetchTab('Project details'),
    fetchTab('KPIs'),
  ]);
  const kpiMap = parseKPIsSimple(kpiRows);
  const totalDeliveries = { UAE: 0, KSA: 0 };
  for (const row of (kpiRows || []).slice(1)) {
    const c   = (row[1] || '').trim();
    const ytd = parseInt((row[5] || '0').replace(/,/g, '')) || 0;
    if (c === 'UAE' || c === 'KSA') totalDeliveries[c] += ytd;
  }
  const projectsData = parseProjectDetails(projectRows, kpiMap);
  return { ...projectsData, totalDeliveries };
}

/** Fetch and parse the Maps KML tab — falls back to static data on failure */
export async function fetchMapData() {
  const { default: staticMaps } = await import('@/data/mapZones');
  try {
    const rows = await fetchTab('Maps KML');
    if (!rows || rows.length < 2) throw new Error('Maps KML tab is empty');

    const zones = parseKMLZones(rows);
    return {
      UAE: {
        ...staticMaps.UAE,
        zones: zones.UAE.length ? zones.UAE : staticMaps.UAE.zones,
      },
      KSA: {
        ...staticMaps.KSA,
        zones: zones.KSA.length ? zones.KSA : staticMaps.KSA.zones,
      },
    };
  } catch (err) {
    console.warn('[googleSheets] Maps KML fetch failed — using static fallback:', err);
    return staticMaps;
  }
}

/** Fetch all dashboard data in parallel — single call used by page.tsx */
export async function fetchAllDashboardData() {
  const [projects, maps] = await Promise.all([
    fetchProjectsData(),
    fetchMapData(),
  ]);
  return { projects, maps };
}
