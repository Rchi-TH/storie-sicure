// Icone della cornice nel "linguaggio visivo" della board TRAMA:
// nodi (le scelte collegate), bivio (le strade possibili), intreccio, attenzione, spunta.
// Tratto pieno color Ink (currentColor) con un piccolo accento di colore di brand.
// Sono sempre accompagnate da un testo: per i lettori di schermo sono decorative (aria-hidden).

export type NomeIcona = 'nodi' | 'bivio' | 'intreccio' | 'attenzione' | 'spunta';

const TRATTO = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';

const ICONE: Record<NomeIcona, string> = {
  // tre nodi collegati: uno è la scelta (Amber)
  nodi: `<path d="M7 12 L16.5 6.5 M7 12 L16.5 17.5" ${TRATTO}/>
    <circle cx="6.5" cy="12" r="2.8" fill="var(--trama-amber)" stroke="currentColor" stroke-width="2"/>
    <circle cx="17.5" cy="6" r="2.8" fill="var(--trama-superficie)" stroke="currentColor" stroke-width="2"/>
    <circle cx="17.5" cy="18" r="2.8" fill="var(--trama-superficie)" stroke="currentColor" stroke-width="2"/>`,
  // una strada che si divide in tre
  bivio: `<path d="M12 20 V10 M12 10 L5 6 M12 10 L19 6 M12 10 V3" ${TRATTO}/>
    <path d="M3.5 8.5 L4.6 5.4 L7.7 6.1 M20.5 8.5 L19.4 5.4 L16.3 6.1 M9.8 4.6 L12 2.4 L14.2 4.6" ${TRATTO}/>
    <circle cx="12" cy="20.5" r="2.4" fill="var(--trama-amber)" stroke="none"/>`,
  // # intrecciato
  intreccio: `<path d="M8.5 3.5 V20.5" stroke="var(--trama-terracotta)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M15.5 3.5 V20.5" stroke="var(--trama-sage)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M3.5 8.5 H20.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M3.5 15.5 H20.5" stroke="var(--trama-amber)" stroke-width="2.6" stroke-linecap="round"/>`,
  attenzione: `<circle cx="12" cy="12" r="9" ${TRATTO}/>
    <path d="M12 7 V13" ${TRATTO}/><circle cx="12" cy="16.6" r="1.4" fill="currentColor"/>`,
  spunta: `<circle cx="12" cy="12" r="9" ${TRATTO}/>
    <path d="M7.8 12.3 L10.8 15.2 L16.4 9.2" ${TRATTO}/>`,
};

export function icona(nome: NomeIcona, classe = 'icona'): string {
  return `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONE[nome]}</svg>`;
}

/** Icona per ogni sezione del menu (per id della sezione in indice.json), con un'icona di riserva. */
export function iconaSezione(idSezione: string): NomeIcona {
  if (idSezione === 'sicurezza') return 'attenzione';
  if (idSezione === 'comportamenti') return 'nodi';
  return 'intreccio';
}
