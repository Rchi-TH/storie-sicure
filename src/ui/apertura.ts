// Schermata d'apertura (#/): marchio verticale grande, payoff, fili decorativi, pulsante "Inizia"
// e avviso sulla formazione obbligatoria. Dal secondo accesso si salta e si va dritti al menu.

import { AVVISO } from './cornice';
import { filiDecorativi } from './fili';
import { marchioVerticale } from './marchio';

/**
 * Chiave NUOVA (non tocca le chiavi dei progressi): ricorda che l'apertura è già stata vista.
 * Ha il prefisso storico "storie-sicure:" come le altre chiavi del gioco.
 */
const CHIAVE_APERTURA = 'storie-sicure:apertura-vista';

export function aperturaGiaVista(): boolean {
  try {
    return localStorage.getItem(CHIAVE_APERTURA) === 'si';
  } catch {
    return false;
  }
}

function segnaAperturaVista(): void {
  try {
    localStorage.setItem(CHIAVE_APERTURA, 'si');
  } catch {
    // niente da fare: la prossima volta l'apertura si rivedrà
  }
}

export function montaApertura(radice: HTMLElement, segnale: AbortSignal): void {
  radice.innerHTML = `
    <main class="apertura">
      ${filiDecorativi('entrano')}
      <div class="apertura-contenuto">
        ${marchioVerticale({ grande: true, animato: true })}
        <a class="pulsante principale grande" href="#/livelli" data-azione="inizia">Inizia</a>
        <p class="avviso">${AVVISO}</p>
      </div>
    </main>`;

  radice.addEventListener(
    'click',
    (e) => {
      if ((e.target as Element).closest('[data-azione="inizia"]')) segnaAperturaVista();
    },
    { signal: segnale },
  );
}
