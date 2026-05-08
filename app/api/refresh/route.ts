/**
 * POST /api/refresh
 *
 * On-demand ISR revalidation for the dashboard.
 * Call this before router.refresh() to guarantee Next.js fetches
 * fresh data from Google Sheets on the next server render.
 */

import { revalidatePath } from 'next/cache';
import { NextResponse }   from 'next/server';

export async function POST() {
  revalidatePath('/');
  return NextResponse.json({
    revalidated: true,
    at: new Date().toISOString(),
  });
}
