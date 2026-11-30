import React, { useState } from 'react';
import { BookUser, UserRound, X } from 'lucide-react';
import { norm, personColor, phoneContacts, pickFromPhone, useContacts } from '../lib/contacts';
import { MemberAvatar } from './Members';

// Choisir une personne : écrire son nom, ou le choisir dans ses contacts (Paramètres › Contacts) et
// parmi les noms déjà utilisés. Champ vide : les noms déjà utilisés en pastilles ; en tapant : la liste
// des contacts qui correspondent. Sur Android, un bouton ouvre aussi les contacts du téléphone.

export const PersonField: React.FC<{
  value: string;
  onChange: (v: string) => void;
  people?: string[]; // noms déjà utilisés (en premier)
  placeholder?: string;
  onEnter?: () => void;
  className?: string;
  tone?: 'grey' | 'white'; // fond du champ (gris dans les fenêtres d'ajout, blanc dans un groupe)
}> = ({ value, onChange, people = [], placeholder = 'Avec qui ?', onEnter, className = '', tone = 'grey' }) => {
  const contacts = useContacts();
  const [focused, setFocused] = useState(false);
  const q = norm(value);
  const phone = !!phoneContacts();
  // En tapant : les noms qui contiennent ce qu'on tape (ceux qui commencent par là d'abord), déjà utilisés puis contacts
  const all = [...new Map([...people, ...contacts].map((n) => [norm(n), n])).values()];
  const matches = q
    ? all
        .filter((n) => norm(n) !== q && norm(n).includes(q))
        .sort((a, b) => Number(!norm(a).startsWith(q)) - Number(!norm(b).startsWith(q)))
        .slice(0, 5)
    : [];
  const recent = !q ? people.slice(0, 6) : [];
  const bg = tone === 'grey' ? 'bg-slate-100' : 'bg-white';

  return (
    <div className={className}>
      <div className={`flex items-center gap-2 h-11 pl-3.5 pr-1.5 rounded-2xl focus-within:ring-2 focus-within:ring-accent ${bg}`}>
        <UserRound className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 60))}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            if (matches.length && focused) {
              e.preventDefault();
              onChange(matches[0]); // Entrée : le premier nom proposé
            } else onEnter?.();
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)} // laisse le temps de toucher un nom de la liste
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="field-plain min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 outline-none"
        />
        {value && (
          <button type="button" onClick={() => onChange('')} aria-label="Effacer" className="w-8 h-8 shrink-0 rounded-full text-slate-400 flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
        {phone && (
          <button
            type="button"
            onClick={async () => {
              const [n] = await pickFromPhone(false);
              if (n) onChange(n.slice(0, 60));
            }}
            aria-label="Choisir dans les contacts du téléphone"
            className={`w-8 h-8 shrink-0 rounded-xl text-slate-600 flex items-center justify-center cursor-pointer ${tone === 'grey' ? 'bg-white' : 'bg-slate-100'}`}
          >
            <BookUser className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* En tapant : les contacts qui correspondent */}
      {matches.length > 0 && focused && (
        <div className="mt-1.5 rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100 animate-fade-in">
          {matches.map((n) => (
            <button
              key={n}
              type="button"
              onMouseDown={(e) => e.preventDefault()} // garde le clavier ouvert
              onClick={() => onChange(n)}
              className="w-full flex items-center gap-3 px-3.5 min-h-[46px] text-left cursor-pointer hover:bg-slate-50 active:bg-slate-100"
            >
              <MemberAvatar name={n} color={personColor(n)} size="sm" />
              <span className="flex-1 min-w-0 text-[15px] text-slate-900 truncate">{n}</span>
            </button>
          ))}
        </div>
      )}

      {/* Champ vide : les noms déjà utilisés */}
      {recent.length > 0 && (
        <div className="flex gap-1.5 mt-2 overflow-x-auto no-scrollbar">
          {recent.map((n) => (
            <button key={n} type="button" onClick={() => onChange(n)} className={`shrink-0 h-8 px-3 rounded-full text-[13px] font-medium text-slate-700 cursor-pointer ${bg}`}>
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
