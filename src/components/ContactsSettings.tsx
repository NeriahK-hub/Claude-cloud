import React, { useRef, useState } from 'react';
import { FileUp, Plus, Search, Smartphone, Trash2, X } from 'lucide-react';
import { addContacts, clearContacts, namesFromVcf, norm, phoneContacts, pickFromPhone, personColor, removeContact, useContacts } from '../lib/contacts';
import { askConfirm } from '../lib/confirm';
import { MemberAvatar } from './Members';

// Paramètres › Contacts : importer ses contacts (téléphone ou fichier .vcf) ou les écrire, pour « Avec qui ? »
export const ContactsSettings: React.FC = () => {
  const contacts = useContacts();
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
  const shown = q.trim() ? contacts.filter((c) => norm(c).includes(norm(q))) : contacts;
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

      {contacts.length > 0 && (
        <>
          <div className="flex items-center justify-between px-4 mb-1.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400">
              {contacts.length} contact{contacts.length > 1 ? 's' : ''}
            </h3>
            <button
              type="button"
              onClick={async () => {
                if (await askConfirm({ title: 'Effacer tous les contacts ?', message: 'Les noms déjà utilisés dans tes dettes et prêts restent.', confirmLabel: 'Tout effacer', danger: true })) clearContacts();
              }}
              className="text-[12px] font-semibold text-red-600 cursor-pointer"
            >
              Tout effacer
            </button>
          </div>
          {contacts.length > 8 && (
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
            {shown.slice(0, 100).map((c) => (
              <div key={c} className="flex items-center gap-3 pl-4 pr-1.5 min-h-[52px]">
                <MemberAvatar name={c} color={personColor(c)} size="sm" />
                <span className="flex-1 min-w-0 text-[15px] text-slate-900 truncate">{c}</span>
                <button type="button" onClick={() => removeContact(c)} aria-label={`Retirer ${c}`} className="w-9 h-9 shrink-0 rounded-full text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {shown.length === 0 && <p className="px-4 py-4 text-[14px] text-slate-400">Aucun nom ne correspond.</p>}
          </div>
          {shown.length > 100 && <p className="text-[12px] text-slate-400 mt-1.5 px-4">Et {shown.length - 100} autres : cherche un nom pour le trouver.</p>}
        </>
      )}
    </div>
  );
};
