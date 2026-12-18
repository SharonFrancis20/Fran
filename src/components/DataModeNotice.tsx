import { HardDrive } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

export function DataModeNotice() {
  const label = isSupabaseConfigured
    ? 'Supabase connected · demo data is still stored on this device'
    : 'Demo mode · changes are stored on this device only';

  return (
    <div
      role="status"
      title={label}
      className="fixed right-4 bottom-18 md:bottom-6 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-zinc-300/70 dark:border-zinc-700/70 bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 text-[11px] font-medium backdrop-blur-md shadow-sm max-w-[70vw]"
    >
      <HardDrive aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </div>
  );
}
