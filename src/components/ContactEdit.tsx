import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { norm, personColor } from '../lib/contacts';
import { MemberAvatar } from './Members';

// Paramètres › Contacts : renommer une personne, ou la fusionner avec une autre (« C'est la même personne que… »)
export const ContactEdit: React.FC<{
  name: string;
  others: string[]; // les autres noms (contacts et noms déjà utilisés)
  used: number; // ses opérations dans Dettes et prêts
  canRemove: boolean; // dans « Mes contacts » (un nom seulement utilisé dans les dettes ne se retire pas d'ici)
  onSave: (to: string) => void;
  onRemove: () => void;
  onCancel: () => void;
}> = ({ name: initial, others, used, canRemove, onSave, onRemove, onCancel }) => {
  const [name, setName] = useState(initial);
  const first = norm(initial).split(' ')[0].slice(0, 3);
  // Les noms qui se ressemblent (même début de prénom) d'abord
  const like = others
    .filter((n) => norm(n) !== norm(name))
    .sort((a, b) => Number(!norm(a).startsWith(first)) - Number(!norm(b).startsWith(first)) || a.localeCompare(b, 'fr'))
    .slice(0, 6);
  const merging = others.some((n) => norm(n) === norm(name) && norm(n) !== norm(initial));
  const changed = name.trim() && name.trim() !== initial;
  return (
    <div className="p-3.5 space-y-3 animate-fade-in">
      <input
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 60))}
        aria-label="Nom"
        autoFocus
        className="field-plain w-full h-11 px-4 rounded-2xl bg-slate-100 text-[15px] text-slate-900 outline-none focus:ring-2 focus:ring-accent"
      />
      {like.length > 0 && (
        <div>
          <p className="text-[12px] text-slate-500 mb-1.5 px-1">C'est la même personne que… (les deux seront regroupées)</p>
          <div className="flex flex-wrap gap-1.5">
            {like.map((n) => (
              <button key={n} type="button" onClick={() => setName(n)} className="flex items-center gap-1.5 pl-1 pr-3 h-8 rounded-full bg-slate-100 text-[13px] font-semibold text-slate-700 cursor-pointer">
                <MemberAvatar name={n} color={personColor(n)} size="xs" />
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
      {changed && (
        <p className="text-[12px] text-slate-500 px-1">
          {merging ? `« ${initial} » et « ${name.trim()} » ne feront plus qu'un.` : `Renommé en « ${name.trim()} ».`}
          {used > 0 && ` Ses ${used} opération${used > 1 ? 's' : ''} de Dettes et prêts suivent.`}
        </p>
      )}
      <div className="flex gap-2">
        {canRemove && (
          <button type="button" onClick={onRemove} aria-label={`Retirer ${initial}`} className="w-11 shrink-0 rounded-xl bg-slate-100 text-red-600 flex items-center justify-center cursor-pointer">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <button type="button" onClick={onCancel} className="flex-1 h-11 rounded-xl bg-slate-100 text-[14px] font-semibold text-slate-700 cursor-pointer">
          Annuler
        </button>
        <button type="button" disabled={!changed} onClick={() => onSave(name.trim())} className="flex-[1.4] h-11 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 text-[14px] font-bold cursor-pointer">
          {merging ? 'Regrouper' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
};
