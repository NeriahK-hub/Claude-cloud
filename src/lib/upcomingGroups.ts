import { Recurring } from '../types';
import { getPrefs, setPrefs, useDisplayPrefs } from './display';
import { uuid } from './ids';

// Groupes d'À venir (facultatif, Paramètres › Apparence) : la personne range ses opérations qui reviennent
// dans des groupes qu'elle nomme (« Charges personnelles », « Charges du business »…) et filtre À venir.
// Les groupes suivent le compte avec les autres réglages (ils font partie des préférences d'affichage).

export type UpcomingGroup = { id: string; name: string };
export const MAX_GROUPS = 6;
const DEFAULTS = ['Charges personnelles', 'Charges du business'];

// Activer : les deux groupes de départ la première fois (ensuite, ceux qu'on avait gardés)
export function setGroupsOn(on: boolean) {
  const { groups } = getPrefs();
  setPrefs(on && !groups.length ? { groupsOn: true, groups: DEFAULTS.map((name) => ({ id: uuid(), name })) } : { groupsOn: on });
}

// Les groupes en service (null : fonction désactivée)
export function useUpcomingGroups(): UpcomingGroup[] | null {
  const p = useDisplayPrefs();
  return p.groupsOn && p.groups.length ? p.groups : null;
}

// Groupe d'une opération : le sien s'il existe encore, sinon le premier
export const groupOf = (r: Pick<Recurring, 'group'>, groups: UpcomingGroup[]) => (r.group && groups.some((g) => g.id === r.group) ? r.group : groups[0]?.id);
