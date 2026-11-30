import React, { useMemo, useRef, useState } from 'react';
import { ChevronRight, FileUp, Plus, Search, Smartphone, X } from 'lucide-react';
import { addContacts, clearContacts, namesFromVcf, norm, phoneContacts, pickFromPhone, personColor, removeContact, renameContact, useContacts } from '../lib/contacts';
import { Transaction } from '../types';
import { ContactEdit } from './ContactEdit';
import { askConfirm } from '../lib/confirm';
import { MemberAvatar } from './Members';

// Paramètres › Contacts : importer ses contacts (téléphone ou fichier .vcf) ou les écrire, pour « Avec qui ? »
export const ContactsSettings: React.FC<{
  transactions?: Transaction[];
  onEditDebts?: (updates: { id: string; changes: Partial<Transaction> }[], message: string) => void;
}> = ({ transactions = [], onEditDebts }) => {
  const contacts = useContacts();
  const [editing, setEditing] = useState<string | null>(null);
  // Noms déjà utilisés dans Dettes et prêts : dans la liste aussi (pour les renommer ou les regrouper)
  const usedNames = useMemo(() => {
    const m = new Map<string, string>();
    for (const t of transactions) if (t.withPerson?.trim() && !m.has(norm(t.withPerson))) m.set(norm(t.withPerson), t.withPerson.trim());
    return m;
  }, [transactions]);
  const contactKeys = new Set(contacts.map(norm));
  const everyone = [...contacts, ...[...usedNames.values()].filter((n) => !contactKeys.has(norm(n)))].sort((a, b) => a.localeCompare(b, 'fr'));
  const txsOf = (n: string) => transactions.filter((t) => t.withPerson && norm(t.withPerson) === norm(n));
  // Renommer / regrouper : la liste de contacts, et le nom sur ses opérations de Dettes et prêts
  const rename = (from: string, to: string) => {
    const merged = everyone.some((n) => norm(n) === norm(to) && norm(n) !== norm(from));
    if (contactKeys.has(norm(from))) renameContact(from, to);
    const updates = txsOf(from).map((t) => ({
      id: t.id,
      changes: { withPerson: to, ...(t.title === `${t.category} · ${t.withPerson}` ? { title: `${t.category} · ${to}` } : {}) } as Partial<Transaction>,
    }));
    if (updates.length && onEditDebts) onEditDebts(updates, merged ? `${from} et ${to} regroupés` : `Renommé en ${to}`);
    setEditing(null);
    setMsg(merged ? `« ${from} » regroupé avec « ${to} ».` : `Renommé en « ${to} ».`);
  };
  const [name, setName] = useState('');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const phone = !!phoneContacts();
  const done = (n: number) => setMsg(n ? `${n} contact${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}.` : 'Rien de nouveau : ces noms sont déjà là.');

  const fromFile = async (f?: File) => {
    if (!f) return;
    const names = namesFromVcf(await f.text());
    setMsg(names.length ? null : 'Aucun contact trouvé dans ce fichier (il faut un fichier .vcf).');
    if (names.length) done(addContacts(names));
  };
  const shown = q.trim() ? everyone.filter((c) => norm(c).includes(norm(q))) : everyone;
  const btn = 'flex-1 min-w-0 h-12 rounded-2xl bg-white flex items-center justify-center gap-2 text-[14px] font-semibold text-slate-700 cursor-pointer';

  return (
    <div>
      <div className="rounded-3xl bg-white border border-slate-100 p-4 mb-4">
        <p className="text-[13px] text-slate-500 leading-snug">
          Dans « Avec qui ? », Wallo te propose ces noms dès que tu tapes. Seuls les noms sont gardés, sur cet appareil.
        </p>
        <div className="flex gap-2 mt-3 bg-slate-100 p-1.5 rounded-[20px]">
          {phone && (
            <button type="button" onClick={async () => done(addContacts(await pickFromPhone(true)))} className={btn}>
              <Smartphone className="w-4 h-4" /> Du téléphone
            </button>
          )}
          <button type="button" onClick={() => file.current?.click()} className={btn}>
            <FileUp className="w-4 h-4" /> Fichier .vcf
          </button>
          <input ref={file} type="file" accept=".vcf,text/vcard,text/x-vcard" className="hidden" onChange={(e) => { fromFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {!phone && (
          <p className="text-[12px] text-slate-400 mt-2 leading-snug">
            iPhone : app Contacts › Listes, appuie longuement sur « Tous les contacts » › Exporter, enregistre le fichier, puis choisis-le ici. Mac : Contacts › Fichier › Exporter › vCard.
          </p>
        )}
        {msg && <p className="text-[13px] font-semibold text-emerald-600 mt-2">{msg}</p>}
        {/* Écrire un nom à la main */}
        <form
          className="flex gap-2 mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) done(addContacts([name]));
            setName('');
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 60))}
            placeholder="Ajouter un nom à la main"
            aria-label="Nom du contact"
            className="field-plain min-w-0 flex-1 h-11 px-4 rounded-2xl bg-slate-100 text-[15px] outline-none focus:ring-2 focus:ring-accent"
          />
          <button type="submit" disabled={!name.trim()} aria-label="Ajouter" className="w-11 h-11 shrink-0 rounded-2xl bg-accent hover:bg-accent-hover disabled:opacity-40 flex items-center justify-center cursor-pointer">
            <Plus className="w-5 h-5" />
          </button>
        </form>
      </div>

      {everyone.length > 0 && (
        <>
          <div className="flex items-center justify-between px-4 mb-1.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400">
              {everyone.length} personne{everyone.length > 1 ? 's' : ''}
            </h3>
            {contacts.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (await askConfirm({ title: 'Effacer tous les contacts ?', message: 'Les noms déjà utilisés dans tes dettes et prêts restent.', confirmLabel: 'Tout effacer', danger: true })) clearContacts();
                }}
                className="text-[12px] font-semibold text-red-600 cursor-pointer"
              >
                Tout effacer
              </button>
            )}
          </div>
          {everyone.length > 8 && (
            <div className="flex items-center gap-2 h-11 px-3.5 mb-2 rounded-2xl bg-white border border-slate-100">
              <Search className="w-4 h-4 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher" aria-label="Chercher un contact" className="field-plain flex-1 min-w-0 bg-transparent text-[15px] outline-none" />
              {q && (
                <button type="button" onClick={() => setQ('')} aria-label="Effacer" className="text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
          <div className="rounded-3xl bg-white border border-slate-100 divide-y divide-slate-100 overflow-hidden">
            {shown.slice(0, 100).map((c) => {
              const n = txsOf(c).length;
              return editing === c ? (
                <ContactEdit
                  key={c}
                  name={c}
                  others={everyone.filter((x) => x !== c)}
                  used={n}
                  canRemove={contactKeys.has(norm(c))}
                  onSave={(to) => rename(c, to)}
                  onRemove={() => {
                    removeContact(c);
                    setEditing(null);
                  }}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <button key={c} type="button" onClick={() => setEditing(c)} className="w-full flex items-center gap-3 px-4 min-h-[56px] text-left cursor-pointer hover:bg-slate-50 active:bg-slate-100">
                  <MemberAvatar name={c} color={personColor(c)} size="sm" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] text-slate-900 truncate">{c}</span>
                    {n > 0 && <span className="block text-[12px] text-slate-400">{n} opération{n > 1 ? 's' : ''} · Dettes et prêts</span>}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>
              );
            })}
            {shown.length === 0 && <p className="px-4 py-4 text-[14px] text-slate-400">Aucun nom ne correspond.</p>}
          </div>
          <p className="text-[12px] text-slate-400 mt-1.5 px-4">Touche un nom pour le changer, ou le regrouper avec un autre s'il s'agit de la même personne.</p>
          {shown.length > 100 && <p className="text-[12px] text-slate-400 mt-1 px-4">Et {shown.length - 100} autres : cherche un nom pour le trouver.</p>}
        </>
      )}
    </div>
  );
};
