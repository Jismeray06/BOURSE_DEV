'use client';

import { PanelLeftOpen } from 'lucide-react';

const keyCls = 'rounded-md border border-slate-700 bg-slate-800/60 px-1.5 py-0.5 font-sans text-[11px] font-bold leading-tight text-slate-100';

/**
 * Bande étroite qui reste visible quand la barre latérale est fermée : une icône et le rappel du raccourci.
 * Toute la bande est cliquable. C'est un `aside` calé à gauche pour recevoir les mêmes couleurs que la barre ouverte.
 */
export function CollapsedSidebar({ onExpand }: { onExpand: () => void }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-16 border-r border-slate-800/80 bg-slate-900/95 min-[1025px]:block">
      <button
        type="button"
        onClick={onExpand}
        aria-label="Ouvrir la barre latérale (Ctrl + K)"
        title="Ouvrir la barre latérale (Ctrl + K)"
        className="group flex h-full w-full cursor-pointer flex-col items-center gap-4 py-5 text-slate-200"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 transition group-hover:bg-slate-800/60">
          <PanelLeftOpen className="h-5 w-5" aria-hidden />
        </span>
        <span className="flex flex-col items-center gap-1" aria-hidden>
          <kbd className={keyCls}>Ctrl</kbd>
          <span className="text-[11px] leading-none text-slate-300">+</span>
          <kbd className={keyCls}>K</kbd>
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300" aria-hidden>Ouvrir</span>
      </button>
    </aside>
  );
}
