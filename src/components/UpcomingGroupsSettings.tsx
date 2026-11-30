import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { setPrefs, useDisplayPrefs } from '../lib/display';
import { MAX_GROUPS, setGroupsOn } from '../lib/upcomingGroups';
import { uuid } from '../lib/ids';

// Paramètres › Apparence : « Groupes dans À venir » (désactivé par défaut), puis les groupes, renommables
export const UpcomingGroupsSettings: React.FC = () => {
  const { groupsOn, groups } = useDisplayPrefs();
  const rename = (id: string, name: string) => setPrefs({ groups: groups.map((g) => (g.id === id ? { ...g, name: name.slice(0, 30) } : g)) });
  // Un nom vidé reprend un nom par défaut en quittant le champ
  const fix = (id: string, i: number) => {
    const g = groups.find((x) => x.id === id);
    if (g && !g.name.trim()) rename(id, `Groupe ${i + 1}`);
  };
  return (
    <div className="px-1 py-3">
      <label className="flex items-center justify-between gap-3 cursor-pointer">
        <span>
          <span className="block text-sm font-semibold text-slate-800">Groupes dans À venir</span>
          <span className="block text-xs text-slate-400">Range tes paiements par groupe : charges personnelles, du business… Tu choisis les noms.</span>
        </span>
        <input type="checkbox" role="switch" checked={groupsOn} onChange={(e) => setGroupsOn(e.target.checked)} className="toggle shrink-0" />
      </label>
      {groupsOn && (
        <div className="mt-3 rounded-2xl bg-slate-100 divide-y divide-slate-200/70 overflow-hidden animate-fade-in">
          {groups.map((g, i) => (
            <div key={g.id} className="flex items-center gap-2 pl-4 pr-1.5 min-h-[48px]">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: GROUP_COLORS[i % GROUP_COLORS.length] }} />
              <input
                value={g.name}
                onChange={(e) => rename(g.id, e.target.value)}
                onBlur={() => fix(g.id, i)}
                aria-label={`Nom du groupe ${i + 1}`}
                className="field-plain flex-1 min-w-0 bg-transparent text-[15px] text-slate-900 outline-none"
              />
              {groups.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPrefs({ groups: groups.filter((x) => x.id !== g.id) })}
                  aria-label={`Retirer ${g.name}`}
                  className="w-9 h-9 shrink-0 rounded-full text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          {groups.length < MAX_GROUPS && (
            <button
              type="button"
              onClick={() => setPrefs({ groups: [...groups, { id: uuid(), name: `Groupe ${groups.length + 1}` }] })}
              className="w-full flex items-center gap-2 px-4 min-h-[48px] text-left text-[15px] text-blue-600 font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Ajouter un groupe
            </button>
          )}
        </div>
      )}
      {groupsOn && <p className="text-xs text-slate-400 mt-1.5 px-1">Touche un nom pour le changer. Un groupe retiré : ses paiements vont dans le premier.</p>}
    </div>
  );
};

// Une petite couleur par groupe (repère dans À venir)
export const GROUP_COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#8B5CF6', '#EF4444', '#14B8A6'];
