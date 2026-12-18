// Disegni per obiettivi e finale: casella, pallini, medaglioni dei finali (cornice, con token TRAMA)
// e scena della festa (illustrazione del kit, invariata).

import type { EsitoStoria, Personaggio } from '../engine/tipi';
import { COLORI, INK, SIMBOLI, fumetto, persona, segni } from './kit';

/**
 * Casella dell'obiettivo principale (cornice TRAMA): quadrato con angoli morbidi,
 * spunta Ink quando l'obiettivo è raggiunto. Colori dai token CSS (currentColor = Ink).
 */
export function casella(fatta: boolean): string {
  return `
  <svg viewBox="0 0 24 24" class="casella ${fatta ? 'fatta' : ''}" aria-hidden="true" focusable="false">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--trama-superficie)" stroke="currentColor" stroke-width="2.5"/>
    ${fatta ? `<path class="spunta" d="M7 12.5 l3.5 3.5 l7 -8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
  </svg>`;
}

/**
 * Pallino di un obiettivo secondario: anello Ink, riempito con il colore (semantico, invariato)
 * dell'esito quando il finale è stato scoperto.
 */
export function pallino(esito: EsitoStoria, raggiunto: boolean): string {
  return `
  <svg viewBox="-12 -12 24 24" class="pallino" aria-hidden="true" focusable="false">
    <circle r="9.5" fill="var(--trama-superficie)" stroke="currentColor" stroke-width="2.5"/>
    ${raggiunto ? `<circle r="5.5" fill="var(--esito-${esito})" stroke="currentColor" stroke-width="1.5"/>` : ''}
  </svg>`;
}

/** Simbolo per ogni tipo di finale (gli stessi simboli dei timbri e dei fumetti). */
const SIMBOLO_FINALE: Record<EsitoStoria, string> = {
  sicura: 'spunta',
  quasi: 'attenzione',
  infortunio: 'ahi',
  incompleta: 'dubbio',
};

/** Medaglione di un finale, per la testata della finestra del finale. */
export function medaglione(esito: EsitoStoria, dimensione = 56): string {
  return `
  <svg viewBox="-24 -24 48 48" width="${dimensione}" height="${dimensione}" class="medaglione" aria-hidden="true" focusable="false">
    <circle r="21" fill="var(--trama-superficie)" stroke="currentColor" stroke-width="2.5"/>
    <g transform="scale(0.85)">${SIMBOLI[SIMBOLO_FINALE[esito]]}</g>
  </svg>`;
}

/**
 * Scena della festa: tutti i personaggi del livello contenti, coriandoli e cuori.
 * Usa i personaggi definiti nello scenario, così funziona anche con quelli personalizzati.
 */
export function scenaFesta(personaggi: Record<string, Personaggio>): string {
  const nomi = Object.keys(personaggi).slice(0, 4);
  const passo = 560 / (nomi.length + 1);
  const gente = nomi
    .map((nome, i) => {
      const p = personaggi[nome];
      return persona(p, {
        x: 20 + passo * (i + 1),
        y: 300,
        scala: 0.95,
        posa: i % 2 === 0 ? 'su' : 'normale',
        espressione: 'felice',
        dpi: !!p.dpiSempre || !!p.dpiFlag,
        verso: i >= nomi.length / 2 ? 'sx' : 'dx',
      });
    })
    .join('');

  // Coriandoli in posizioni fisse (pseudo-casuali ma sempre uguali)
  const colori = [COLORI.casco, COLORI.rosso, COLORI.verde, '#7d9fb8', COLORI.altaVis];
  const coriandoli = Array.from({ length: 34 }, (_, i) => {
    const x = (i * 97) % 600;
    const y = 20 + ((i * 53) % 150);
    const r = (i * 37) % 180;
    return `<rect class="coriandolo" style="--i:${i}" x="${x}" y="${y}" width="10" height="5" rx="1.5"
                  fill="${colori[i % colori.length]}" transform="rotate(${r} ${x + 5} ${y + 2})"/>`;
  }).join('');

  return `
  <svg viewBox="0 0 600 330" aria-hidden="true" class="festa-scena">
    <clipPath id="taglio-festa"><path d="M10 8 Q300 2 590 9 Q596 165 589 322 Q300 328 9 321 Q3 165 10 8Z"/></clipPath>
    <g clip-path="url(#taglio-festa)">
      <rect width="600" height="330" fill="#d8e7d6"/>
      <g stroke="${INK}" stroke-width="3" opacity="0.14" fill="none">
        <path d="M30 40 V260 M170 40 V260 M430 40 V260 M570 40 V260 M30 110 H170 M30 180 H170 M430 110 H570 M430 180 H570"/>
      </g>
      <path d="M0 270 H600" stroke="${INK}" stroke-width="3" opacity="0.3"/>
      ${coriandoli}
      ${gente}
      ${segni(300, 120, 'gioia')}
      ${fumetto(300, 96, 'cuore')}
    </g>
    <path d="M10 8 Q300 2 590 9 Q596 165 589 322 Q300 328 9 321 Q3 165 10 8Z" fill="none" stroke="${INK}"
          stroke-width="5" stroke-linejoin="round"/>
  </svg>`;
}
