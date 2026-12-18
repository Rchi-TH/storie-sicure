// Cornice comune a tutte le schermate: intestazione e piè di pagina TRAMA.
// Solo struttura e testi: l'aspetto è in style.css, i colori in tema.css.

import { marchioOrizzontale, PAYOFF } from './marchio';

/** Avviso obbligatorio, visibile in apertura e in fondo a ogni schermata. Da far rivedere all'RSPP. */
export const AVVISO =
  'Strumento di sensibilizzazione: non sostituisce la formazione obbligatoria (D.Lgs. 81/2008).';

/**
 * Intestazione: marchio orizzontale a sinistra (link ai livelli),
 * a destra un pulsante secondario per tornare indietro (se serve).
 */
export function intestazione(indietro?: { href: string; testo: string }): string {
  return `
    <header class="testata-app">
      ${marchioOrizzontale()}
      ${indietro ? `<a class="pulsante secondario piccolo indietro" href="${indietro.href}">${indietro.testo}</a>` : ''}
    </header>`;
}

/**
 * Piè di pagina: payoff, avviso, e (nei livelli) i link "Azzera i progressi" e "Galleria delle scene".
 * @param idLivello se presente, mostra i link del livello
 */
export function piede(idLivello?: string): string {
  return `
    <footer class="piede">
      <p class="payoff">${PAYOFF}</p>
      <p class="avviso">${AVVISO}</p>
      ${
        idLivello
          ? `<p class="piede-link">
               <button type="button" class="link link-azzera" data-azione="azzera">Azzera i progressi</button>
               <a class="link" href="#/galleria/${encodeURIComponent(idLivello)}">Galleria delle scene</a>
             </p>`
          : ''
      }
    </footer>`;
}
