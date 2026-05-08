'use client';

import { Clock, RefreshCw } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface Props {
  lastSynced?: string;
}

export default function Header({ lastSynced }: Props) {
  let formatted = 'N/A';
  try {
    formatted = format(parseISO(lastSynced ?? ''), 'dd MMM yyyy, HH:mm');
  } catch {
    formatted = lastSynced ?? 'N/A';
  }

  return (
    <header className="bg-white border-b border-surface-tertiary sticky top-0 z-40">
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-noon-yellow rounded-lg flex items-center justify-center">
              <span className="text-ink-primary font-black text-xs leading-none">n</span>
            </div>
            <span className="font-semibold text-ink-primary text-sm tracking-tight">noon</span>
          </div>
          <span className="text-surface-tertiary text-lg font-thin">|</span>
          <div>
            <p className="text-ink-primary font-semibold text-sm leading-tight">Minutes Automation Centre</p>
            <p className="text-ink-tertiary text-xs">UAE &amp; KSA Robotics &amp; Autonomous Delivery</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-ink-tertiary text-xs">
          <Clock size={12} />
          <span>Last synced {formatted}</span>
          <RefreshCw size={11} className="ml-1 text-ink-tertiary/60" />
        </div>
      </div>
    </header>
  );
}
