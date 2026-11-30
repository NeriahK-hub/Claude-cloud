import React from 'react';
import { BookUser, UserRound, X } from 'lucide-react';

// Choisir une personne : écrire son nom, toucher un nom déjà utilisé, ou le prendre dans ses contacts.
// Contacts : sélecteur du téléphone (Android avec Chrome). On ne lit que le nom choisi, rien n'est importé
// ni gardé d'autre. Sur iPhone, Safari ne le propose pas : le bouton n'apparaît pas.

type ContactsApi = { select: (props: string[], opts?: { multiple?: boolean }) => Promise<{ name?: string[] }[]> };
const contactsApi = (): ContactsApi | null => {
  const c = typeof navigator !== 'undefined' ? (navigator as Navigator & { contacts?: ContactsApi }).contacts : undefined;
  return c && typeof c.select === 'function' ? c : null;
};
export const canPickContact = () => !!contactsApi();

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const PersonField: React.FC<{
  value: string;
  onChange: (v: string) => void;
  people?: string[]; // noms déjà utilisés
  placeholder?: string;
  onEnter?: () => void;
  className?: string;
  tone?: 'grey' | 'white'; // fond du champ (gris dans les fenêtres d'ajout, blanc dans un groupe)
}> = ({ value, onChange, people = [], placeholder = 'Avec qui ?', onEnter, className = '', tone = 'grey' }) => {
  const q = norm(value);
  // Suggestions : les noms qui commencent par ce qu'on tape (tous si le champ est vide), sauf celui déjà choisi
  const suggestions = people.filter((n) => norm(n) !== q && (!q || norm(n).includes(q))).slice(0, 6);
  const picker = contactsApi();

  const fromContacts = async () => {
    try {
      const [c] = await picker!.select(['name'], { multiple: false });
      const name = c?.name?.find((n) => n.trim());
      if (name) onChange(name.trim().slice(0, 60));
    } catch {
      // fenêtre fermée ou refusée : on ne change rien
    }
  };

  return (
    <div className={className}>
      <div className={`flex items-center gap-2 h-11 pl-3.5 pr-1.5 rounded-2xl focus-within:ring-2 focus-within:ring-accent ${tone === 'grey' ? 'bg-slate-100' : 'bg-white'}`}>
        <UserRound className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 60))}
          onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 outline-none"
        />
        {value && (
          <button type="button" onClick={() => onChange('')} aria-label="Effacer" className="w-8 h-8 shrink-0 rounded-full text-slate-400 flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
        {picker && (
          <button
            type="button"
            onClick={fromContacts}
            aria-label="Choisir dans mes contacts"
            className={`h-8 px-2.5 shrink-0 rounded-xl text-[12px] font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer ${tone === 'grey' ? 'bg-white' : 'bg-slate-100'}`}
          >
            <BookUser className="w-4 h-4" /> Contacts
          </button>
        )}
      </div>
      {suggestions.length > 0 && (
        <div className="flex gap-1.5 mt-2 overflow-x-auto no-scrollbar">
          {suggestions.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`shrink-0 h-8 px-3 rounded-full text-[13px] font-medium text-slate-700 cursor-pointer ${tone === 'grey' ? 'bg-slate-100' : 'bg-white'}`}
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
