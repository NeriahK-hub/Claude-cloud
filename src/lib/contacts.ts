import { useSyncExternalStore } from 'react';

// « Mes contacts » (Paramètres › Contacts) : seulement des noms, gardés sur cet appareil.
// Importés du téléphone (Android), d'un fichier de contacts (.vcf, iPhone ou ordinateur) ou tapés à la main.
// Servent à proposer un nom dans « Avec qui ? » (dettes et prêts).

const KEY = 'ap.contacts';
const MAX = 3000;
const listeners = new Set<() => void>();
let names: string[] = read();

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const clean = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 60);

function save(next: string[]) {
  names = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // stockage plein ou bloqué : gardés pour cette visite
  }
  listeners.forEach((l) => l());
}

// Ajoute des noms (sans doublon, « kémy » = « Kemy ») ; renvoie combien sont nouveaux
export function addContacts(list: string[]): number {
  const seen = new Set(names.map(norm));
  const fresh: string[] = [];
  for (const raw of list) {
    const n = clean(raw);
    if (!n || seen.has(norm(n))) continue;
    seen.add(norm(n));
    fresh.push(n);
  }
  if (fresh.length) save([...names, ...fresh].sort((a, b) => a.localeCompare(b, 'fr')).slice(0, MAX));
  return fresh.length;
}
export const removeContact = (name: string) => save(names.filter((n) => n !== name));
export const clearContacts = () => save([]);

export function useContacts(): string[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => names
  );
}

// Fichier de contacts (.vcf, vCard) : un nom par fiche (FN, sinon N « Nom;Prénom »)
export function namesFromVcf(text: string): string[] {
  const lines = text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n'); // lignes repliées
  const out: string[] = [];
  let fn = '';
  let n = '';
  const value = (line: string) => {
    const i = line.indexOf(':');
    let v = i >= 0 ? line.slice(i + 1) : '';
    if (/ENCODING=QUOTED-PRINTABLE/i.test(line.slice(0, i))) {
      try {
        v = decodeURIComponent(v.replace(/=([0-9A-F]{2})/gi, '%$1'));
      } catch {
        // on garde le texte tel quel
      }
    }
    return v.replace(/\\,/g, ',').replace(/\\;/g, ';').trim();
  };
  for (const line of lines) {
    const head = line.split(':')[0].toUpperCase();
    if (head === 'BEGIN' || line.toUpperCase().startsWith('BEGIN:VCARD')) {
      fn = '';
      n = '';
    } else if (head.split(';')[0] === 'FN') fn = value(line);
    else if (head.split(';')[0] === 'N') {
      const [last, first, middle] = value(line).split(';');
      n = [first, middle, last].filter((x) => x && x.trim()).join(' ');
    } else if (line.toUpperCase().startsWith('END:VCARD')) {
      const name = fn || n;
      if (name) out.push(name);
    }
  }
  return out;
}

// Sélecteur de contacts du téléphone (Android avec Chrome) ; null ailleurs (iPhone, ordinateur)
type ContactsApi = { select: (props: string[], opts?: { multiple?: boolean }) => Promise<{ name?: string[] }[]> };
export function phoneContacts(): ContactsApi | null {
  const c = typeof navigator !== 'undefined' ? (navigator as Navigator & { contacts?: ContactsApi }).contacts : undefined;
  return c && typeof c.select === 'function' ? c : null;
}
// Ouvre le sélecteur du téléphone et renvoie les noms choisis ([] si fermé ou refusé)
export async function pickFromPhone(multiple: boolean): Promise<string[]> {
  const api = phoneContacts();
  if (!api) return [];
  try {
    const list = await api.select(['name'], { multiple });
    return list.map((c) => c.name?.find((n) => n.trim())?.trim() ?? '').filter(Boolean);
  } catch {
    return [];
  }
}

// Couleur d'une personne (toujours la même pour un nom) : pastilles et avatars
const COLORS = ['#F97316', '#3B82F6', '#EC4899', '#14B8A6', '#8B5CF6', '#EAB308', '#EF4444', '#0EA5E9'];
export const personColor = (name: string) => COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];

// Renommer un contact (ou le fusionner : si le nouveau nom existe déjà, l'ancien disparaît simplement)
export function renameContact(from: string, to: string) {
  const name = clean(to);
  if (!name) return;
  const rest = names.filter((n) => n !== from && norm(n) !== norm(from));
  const known = rest.some((n) => norm(n) === norm(name));
  save((known ? rest : [...rest, name]).sort((a, b) => a.localeCompare(b, 'fr')));
}
