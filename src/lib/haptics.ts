// Retour haptique (petite vibration au toucher).
// • Android (et autres) : navigator.vibrate.
// • iPhone : Safari n'a pas d'API de vibration. Depuis iOS 18, basculer un interrupteur système
//   (<input type="checkbox" switch>) produit le « tic » d'iOS : on en garde un invisible dans la
//   page et on le bascule (même astuce que le paquet web-haptics). À appeler DANS le gestionnaire
//   du toucher (sinon iOS ne fait rien).
// • Tous les boutons « tiquent » tout seuls (installTapHaptics) ; haptic() sert en plus pour les
//   gestes sans bouton (glisser, etc.) ou pour un retour plus marqué ('success', 'warning').
// Désactivable dans Paramètres › Apparence.

import { onOtherTabChange } from './crossTab';
import { applyingRemote, markPrefsChanged } from './prefsStamp';

const KEY = 'ap.haptics';
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();

onOtherTabChange(KEY, () => {
  try {
    enabled = localStorage.getItem(KEY) !== 'off';
  } catch {
    // on garde la valeur actuelle
  }
});

export const hapticsEnabled = () => enabled;
export function setHapticsEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // réglage gardé pour cette session
  }
  markPrefsChanged();
  if (on && !applyingRemote()) haptic('success'); // on sent tout de suite que c'est activé
}

const isIOS = typeof navigator !== 'undefined' && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

// Un interrupteur système caché, créé une fois et gardé dans la page (comme le paquet web-haptics) :
// le recréer à chaque toucher, ou le laisser dans <head>, peut empêcher iOS de « tiquer ».
let tickLabel: HTMLLabelElement | null = null;
function iosTick() {
  if (!tickLabel || !tickLabel.isConnected) {
    const id = 'wallo-haptic-switch';
    const label = document.createElement('label');
    label.setAttribute('for', id);
    label.ariaHidden = 'true';
    label.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.id = id;
    input.tabIndex = -1;
    // Le style natif d'iOS : sans lui, ce n'est plus un interrupteur, et il n'y a pas de « tic »
    input.style.all = 'initial';
    input.style.appearance = 'auto';
    input.style.display = 'none';
    label.appendChild(input);
    document.body.appendChild(label);
    tickLabel = label;
  }
  tickLabel.click();
}

// Ce que l'app voit de l'appareil (Paramètres › Apparence › « Essayer »), pour comprendre pourquoi ça ne vibre pas
export function hapticsSupport(): { ok: boolean; text: string } {
  if (typeof navigator === 'undefined') return { ok: false, text: '' };
  if (isIOS) {
    const m = navigator.userAgent.match(/OS (\d+)[_.](\d+)/);
    const v = m ? Number(m[1]) : null;
    if (v !== null && v < 18) return { ok: false, text: `iPhone avec iOS ${m![1]}.${m![2]} : il faut iOS 18 ou plus récent (Réglages › Général › Mise à jour logicielle).` };
    return { ok: true, text: `iPhone${v !== null ? ` avec iOS ${m![1]}.${m![2]}` : ''}. Rien senti ? Sur certains iPhone, Safari ne laisse pas les sites vibrer, même avec les vibrations activées : Wallo n'y peut rien.` };
  }
  if (typeof navigator.vibrate === 'function') return { ok: true, text: 'Téléphone Android (ou autre) : vibration disponible. Rien senti ? Vérifie que la vibration est activée dans les réglages du téléphone.' };
  return { ok: false, text: 'Cet appareil ne peut pas vibrer depuis une app web (ordinateur, ou navigateur qui ne le permet pas). Essaie sur ton téléphone.' };
}

type Kind = 'light' | 'success' | 'warning';
const PATTERNS: Record<Kind, number[]> = { light: [0], success: [0, 110], warning: [0, 90, 180] };
// Beaucoup d'Android ignorent les vibrations de moins de ~15 ms
const VIBRATE: Record<Kind, number | number[]> = { light: 15, success: [15, 60, 20], warning: [20, 60, 20, 60, 20] };

let last = 0;

export function haptic(kind: Kind = 'light') {
  if (!enabled || typeof window === 'undefined') return;
  // Un seul petit « tic » par toucher : le bouton et l'écouteur global peuvent le demander tous les deux
  const now = Date.now();
  if (kind === 'light' && now - last < 60) return;
  last = now;
  try {
    // Android (et autres) : la vraie vibration. Sinon (iPhone, iPad, et tout ce qui n'a pas navigator.vibrate) : l'interrupteur
    if (typeof navigator.vibrate === 'function' && !isIOS) {
      navigator.vibrate(VIBRATE[kind]);
      return;
    }
    PATTERNS[kind].forEach((ms) => (ms ? setTimeout(iosTick, ms) : iosTick()));
  } catch {
    // pas de vibration possible : on ne dit rien
  }
}

// Ce qu'on peut toucher : un « tic » à chaque appui, sans avoir à appeler haptic() partout
const TAPPABLE =
  'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="option"], [role="menuitem"], label, summary, select, input[type="checkbox"], input[type="radio"]';

export function installTapHaptics() {
  // Phase de remontée : le gestionnaire du bouton passe d'abord (s'il a demandé 'success', pas de tic en plus)
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return; // ignore les clics simulés (dont celui de iosTick)
    const el = (e.target as Element | null)?.closest?.(TAPPABLE);
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;
    haptic();
  });
}
