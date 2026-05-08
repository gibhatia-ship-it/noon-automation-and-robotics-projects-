/**
 * page.tsx — async Server Component.
 *
 * Fetches all Google Sheets data server-side with 24-hour ISR revalidation.
 * On fetch failure, falls back to static mock data — no stale UI shown.
 * Passes serialised data as props to DashboardClient (the 'use client' shell).
 */

import { fetchAllDashboardData } from '@/services/googleSheets';
import staticProjects from '@/data/projects';
import staticMaps     from '@/data/mapZones';
import DashboardClient from '@/components/DashboardClient';

// Next.js ISR: regenerate this page on the server every 24 hours.
// Between regenerations, visitors are served the cached version instantly.
// If the Google Sheets fetch fails during regeneration, Next.js keeps serving
// the last successfully built page (stale-while-revalidate behaviour).
export const revalidate = 86400;

export default async function Page() {
  let data: { projects: typeof staticProjects; maps: typeof staticMaps };

  try {
    data = await fetchAllDashboardData();
  } catch (err) {
    console.error('[page] Google Sheets fetch failed — serving static fallback:', err);
    data = { projects: staticProjects, maps: staticMaps };
  }

  return <DashboardClient initialData={data} />;
}
