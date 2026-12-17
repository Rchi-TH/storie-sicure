// Disegni per obiettivi e finale: casella, pallini, medaglioni dei finali, scena della festa.

import type { EsitoStoria, Personaggio } from '../engine/tipi';
import { COLORI, INK, SIMBOLI, fumetto, persona, segni } from './kit';

/**
 * Casella dell'obiettivo principale: un portablocco con la casella da spuntare.
 * fatta = obiettivo raggiunto (spunta verde).
 */
export function casella(fatta: boolean): string {
  return `
  <svg viewBox="0 0 42 48" class="casella ${fatta ? 'fatta' : ''}" aria-hidden="true">
    <rect x="3" y="6" width="36" height="40" rx="5" fill="#f7ecd6" stroke="${INK}" stroke-width="3"/>
    <rect x="13" y="2" width="16" height="9" rx="3" fill="#c99a6a" stroke="${INK}" stroke-width="3"/>
    <rect x="11" y="20" width="20" height="18" rx="3" fill="${fatta ? '#e3efdf' : 'none'}" stroke="${INK}" stroke-width="3"/>
    ${fatta ? `<path class="spunta" d="M13 28 l6 6 l14 -16" fill="none" stroke="${COLORI.verde}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
  </svg>`;
}

/** Colore del pallino pieno per ogni tipo di finale. */
const COLORE_PALLINO: Record<EsitoStoria, string> = {
  sicura: COLORI.verde,
  quasi: COLORI.casco,
  infortunio: COLORI.rosso,
  incompleta: '#b7a99a',
};

/** Pallino di un obiettivo secondario: anello vuoto se da raggiungere, pieno se raggiunto. */
export function pallino(esito: EsitoStoria, raggiunto: boolean): string {
  return `
  <svg viewBox="-12 -12 24 24" class="pallino" aria-hidden="true">
    <circle r="9.5" fill="${COLORI.crema}" stroke="${INK}" stroke-width="2.5"/>
    ${raggiunto ? `<circle r="5" fill="${COLORE_PALLINO[esito]}" stroke="${INK}" stroke-width="1.5"/>` : ''}
  </svg>`;
}

/** Simbolo per ogni tipo di finale. */
const SIMBOLO_FINALE: Record<EsitoStoria, string> = {
  sicura: 'spunta',
  quasi: 'attenzione',
  infortunio: 'ahi',
  incompleta: 'dubbio',
};

/** Medaglione di un finale: colorato se scoperto, grigio con "?" se ancora da scoprire. */
export function medaglione(esito: EsitoStoria, scoperto: boolean, dimensione = 34): string {
  const contenuto = scoperto
    ? `<g transform="scale(0.85)">${SIMBOLI[SIMBOLO_FINALE[esito]]}</g>`
    : `<text x="0" y="8" text-anchor="middle" font-size="22" font-weight="600" fill="${INK}" opacity="0.4"
             font-family="Bitter, Georgia, serif">?</text>`;
  return `
  <svg viewBox="-24 -24 48 48" width="${dimensione}" height="${dimensione}" aria-hidden="true">
    <circle r="21" fill="${scoperto ? COLORI.crema : 'rgba(255,250,240,0.35)'}" stroke="${INK}" stroke-width="3"
            ${scoperto ? '' : 'stroke-dasharray="5 4" opacity="0.6"'}/>
    ${contenuto}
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
