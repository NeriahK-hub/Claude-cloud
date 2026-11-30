import React from 'react';
import { Archive, ArchiveRestore, X } from 'lucide-react';

// Bouton « Archives » d'un en-tête (rond, avec le nombre), comme sur Portefeuilles
export const ArchiveButton: React.FC<{ count: number; onClick: () => void }> = ({ count, onClick }) =>
  count > 0 ? (
    <button
      onClick={onClick}
      aria-label={`Archives (${count})`}
      className="relative w-11 h-11 shrink-0 rounded-full bg-white border border-slate-100 flex items-center justify-center cursor-pointer"
    >
      <Archive className="w-5 h-5 text-slate-700" />
      <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1.5 rounded-full bg-accent text-[11px] font-extrabold flex items-center justify-center tabular-nums">{count}</span>
    </button>
  ) : null;

export interface ArchiveItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

// Fenêtre des archives : chaque élément avec « Désarchiver »
export const ArchiveSheet: React.FC<{ title: string; hint: string; items: ArchiveItem[]; onRestore: (id: string) => void; onClose: () => void }> = ({ title, hint, items, onRestore, onClose }) => (
  <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-end sm:items-center justify-center animate-fade-in" onClick={onClose}>
    <div
      className="w-full sm:max-w-[420px] max-h-[85dvh] overflow-y-auto bg-white rounded-t-[28px] sm:rounded-[28px] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-slide-up"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="sheet-head flex items-center justify-between mb-1">
        <h2 className="text-lg font-bold">{title}</h2>
        <button onClick={onClose} aria-label="Fermer" className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-[13px] text-slate-500 mb-4">{hint}</p>
      {items.length === 0 ? (
        <p className="text-[14px] text-slate-400 text-center py-6">Plus rien dans les archives.</p>
      ) : (
        <div className="rounded-2xl bg-slate-100 divide-y divide-slate-200/70 overflow-hidden">
          {items.map((x) => (
            <div key={x.id} className="flex items-center gap-3 px-4 min-h-[62px]">
              {x.icon}
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-semibold text-slate-900 truncate">{x.title}</span>
                {x.subtitle && <span className="block text-[12px] text-slate-500 tabular-nums truncate">{x.subtitle}</span>}
              </span>
              <button onClick={() => onRestore(x.id)} className="shrink-0 h-9 px-3 rounded-full bg-white text-[13px] font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer">
                <ArchiveRestore className="w-4 h-4" /> Désarchiver
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);
