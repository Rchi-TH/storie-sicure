// Kit di disegno: tutti i "pezzi" grafici del gioco in SVG.
// Ogni funzione restituisce un pezzo di SVG come testo.
// Le scene delle vignette sono composizioni di questi pezzi (vedi scena.ts).
//
// Stile: linee spesse marrone-prugna, colori caldi e polverosi, forme morbide.
// Tutto è originale: personaggi e oggetti sono pensati per il mondo del lavoro.

import type { Espressione, Personaggio } from '../engine/tipi';

export const INK = '#6e4b4f';
const LW = 4;

export const COLORI = {
  altaVis: '#f4a640',
  casco: '#f3c84b',
  verde: '#79b38a',
  rosso: '#d9675b',
  cartone: '#d6a46a',
  legno: '#b98457',
  metallo: '#a9a19a',
  gomma: '#4f4545',
  crema: '#fbf3e2',
  bianco: '#f6f1e6',
  pergamena: '#f1e2c6',
};

/** Opzioni per disegnare una persona intera. */
export interface OpzioniPersona {
  x: number;
  y: number;
  scala?: number;
  verso?: 'dx' | 'sx';
  posa?: 'normale' | 'su' | 'porta' | 'seduto' | 'indica';
  espressione?: Espressione;
  dpi: boolean;
  /** Schiena curva (postura sbagliata). */
  curvo?: boolean;
  /** Rotazione di tutta la figura, in gradi (es. chi scivola). */
  rotazione?: number;
  /** Imbracatura anticaduta. */
  imbracatura?: boolean;
}

// ---------------------------------------------------------------
//  Personaggi
// ---------------------------------------------------------------

/** Aspetto dei DPI in base al tipo di lavoro. */
function aspettoDpi(p: Personaggio, dpi: boolean) {
  const tipo = p.dpiTipo ?? 'cantiere';
  if (!dpi) {
    return { corpo: p.maglia, mano: p.pelle, casco: false, occhiali: false, gilet: false, camice: false, scarpe: false };
  }
  if (tipo === 'laboratorio') {
    return { corpo: '#f7f4ee', mano: '#8fb8de', casco: false, occhiali: true, gilet: false, camice: true, scarpe: false };
  }
  if (tipo === 'officina') {
    return { corpo: p.maglia, mano: '#8a7a6a', casco: false, occhiali: true, gilet: false, camice: false, scarpe: true };
  }
  return { corpo: COLORI.altaVis, mano: '#8a7a6a', casco: true, occhiali: false, gilet: true, camice: false, scarpe: true };
}

/** Persona "chibi" (testa grande, corpo piccolo). Origine: punto tra i piedi. */
export function persona(p: Personaggio, o: OpzioniPersona): string {
  const s = o.scala ?? 1;
  const sx = o.verso === 'sx' ? -s : s;
  const d = aspettoDpi(p, o.dpi);
  const corpo = d.corpo;
  const mano = d.mano;
  const posa = o.posa ?? 'normale';
  const seduto = posa === 'seduto';

  // Un braccio: contorno scuro + colore della manica + mano.
  const braccio = (path: string, mx: number, my: number) => `
    <path d="${path}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="${corpo}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="${mx}" cy="${my}" r="7.5" fill="${mano}" stroke="${INK}" stroke-width="3"/>`;

  let braccioDavanti: string;
  let oggettoInMano = '';
  if (posa === 'su') {
    braccioDavanti = braccio('M22 -66 Q50 -76 56 -112', 57, -117);
  } else if (posa === 'indica') {
    braccioDavanti = braccio('M22 -66 Q44 -70 62 -74', 64, -74);
  } else if (posa === 'porta') {
    // regge uno scatolone davanti al busto
    oggettoInMano = scatola(-26, -34, 52, 40);
    braccioDavanti = braccio('M22 -66 Q36 -56 28 -48', 28, -48);
  } else if (seduto) {
    // mani avanti, sulla tastiera
    braccioDavanti = braccio('M22 -66 Q40 -50 52 -50', 54, -50);
  } else {
    braccioDavanti = braccio('M22 -66 Q38 -52 34 -38', 34, -36);
  }
  const braccioDietro =
    posa === 'porta'
      ? braccio('M-24 -66 Q-36 -56 -28 -48', -28, -48)
      : seduto
        ? braccio('M-20 -66 Q-4 -50 14 -50', 16, -50)
        : braccio('M-24 -66 Q-38 -52 -36 -38', -36, -36);

  // Gambe: in piedi oppure sedute (coscia orizzontale, polpaccio verticale).
  const scarpa = d.scarpe ? '#4a3b3b' : '#9a7d6b';
  const gambe = seduto
    ? `
    <rect x="-18" y="-46" width="44" height="15" rx="7" fill="${p.pantaloni}" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="14" y="-40" width="15" height="38" rx="6" fill="${p.pantaloni}" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M10 0 q0 -9 11 -9 q12 0 14 9 z" fill="${scarpa}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>`
    : `
    <rect x="-20" y="-32" width="16" height="30" rx="6" fill="${p.pantaloni}" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="4" y="-32" width="16" height="30" rx="6" fill="${p.pantaloni}" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M-25 0 q0 -9 13 -9 q9 0 9 9 z M5 0 q0 -9 11 -9 q12 0 12 9 z"
          fill="${scarpa}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
    ${d.scarpe ? `<path d="M15 -6 h10 M-20 -6 h10" stroke="${COLORI.casco}" stroke-width="3"/>` : ''}`;

  // Busto, braccia e testa: da seduti si alzano di 16 (il bacino è sulla sedia).
  // Con la schiena curva il busto si piega in avanti attorno al bacino.
  const alza = seduto ? -16 : 0;
  const piega = o.curvo ? `rotate(16 0 -30)` : '';
  const busto = `
    <g transform="translate(0,${alza}) ${piega}">
      ${posa === 'porta' ? '' : braccioDietro}
      ${d.camice ? `<path d="M-30 -24 Q-33 -76 0 -78 Q33 -76 30 -24 L30 ${seduto ? -18 : -6} H-30 Z" fill="${corpo}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
        <path d="M0 -76 V${seduto ? -18 : -6}" stroke="${INK}" stroke-width="2" opacity="0.5"/>
        <circle cx="5" cy="-56" r="2" fill="${INK}" opacity="0.5"/><circle cx="5" cy="-40" r="2" fill="${INK}" opacity="0.5"/>`
      : `<path d="M-28 -28 Q-31 -76 0 -78 Q31 -76 28 -28 Z" fill="${corpo}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>`}
      ${d.gilet ? `
        <path d="M-27 -48 H27 M-28 -38 H28" stroke="${COLORI.bianco}" stroke-width="5"/>
        <path d="M0 -76 V-30" stroke="${INK}" stroke-width="2" opacity="0.5"/>` : ''}
      ${o.imbracatura ? `
        <path d="M-18 -74 L14 -30 M18 -74 L-14 -30" stroke="#b5452f" stroke-width="5" stroke-linecap="round"/>
        <path d="M-28 -34 H28" stroke="#b5452f" stroke-width="6"/>
        <circle cx="0" cy="-54" r="4" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${oggettoInMano}
      ${posa === 'porta' ? braccioDietro : ''}
      ${braccioDavanti}
      ${testa(p, { cx: o.curvo ? 6 : 0, cy: o.curvo ? -108 : -116, espressione: o.espressione ?? 'contento', casco: d.casco, occhiali: d.occhiali })}
    </g>`;

  const rot = o.rotazione ? `rotate(${o.rotazione} 0 -60)` : '';
  return `
  <g transform="translate(${o.x},${o.y}) scale(${sx},${s}) ${rot}">
    ${o.rotazione ? '' : `<ellipse cx="0" cy="2" rx="34" ry="7" fill="${INK}" opacity="0.12"/>`}
    ${gambe}
    ${busto}
  </g>`;
}

/** Solo la testa: per i ritratti sui badge e per chi guida il carrello. */
export function testa(
  p: Personaggio,
  o: { cx: number; cy: number; espressione: Espressione; casco: boolean; occhiali?: boolean },
): string {
  return `
  <g transform="translate(${o.cx},${o.cy})">
    ${p.capelli === 'coda' ? `<path d="M26 -14 q26 4 22 34 q-8 -10 -20 -12 z" fill="${p.coloreCapelli}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>` : ''}
    ${p.capelli === 'lunghi' && !o.casco ? `<path d="M-38 -4 Q-46 34 -30 40 L30 40 Q46 34 38 -4 Z" fill="${p.coloreCapelli}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>` : ''}
    <circle cx="0" cy="0" r="36" fill="${p.pelle}" stroke="${INK}" stroke-width="${LW}"/>
    <ellipse cx="-36" cy="4" rx="6" ry="8" fill="${p.pelle}" stroke="${INK}" stroke-width="3"/>
    ${o.casco ? '' : capelli(p)}
    ${viso(o.espressione, pelleScura(p.pelle))}
    ${p.baffi ? `<path d="M-14 12 q7 -7 14 0 q7 -7 14 0 q-7 6 -14 2 q-7 4 -14 -2z" fill="${p.coloreCapelli}" stroke="${INK}" stroke-width="2.5"/>` : ''}
    ${p.barba ? `<path d="M-30 6 Q-28 38 0 40 Q28 38 30 6 Q20 22 0 22 Q-20 22 -30 6Z" fill="${p.coloreCapelli}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-7 15 q7 5 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : ''}
    ${p.velo && !o.casco ? `<path d="M-40 6 Q-44 -46 0 -46 Q44 -46 40 6 Q40 36 28 42 L-28 42 Q-40 36 -40 6Z M-28 0 Q-28 -30 0 -30 Q28 -30 28 0 Q28 26 0 28 Q-28 26 -28 0Z"
      fill="${p.coloreCapelli}" fill-rule="evenodd" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>` : ''}
    ${o.occhiali ? `
      <rect x="-24" y="-10" width="20" height="14" rx="6" fill="rgba(200,230,250,0.55)" stroke="${INK}" stroke-width="3"/>
      <rect x="4" y="-10" width="20" height="14" rx="6" fill="rgba(200,230,250,0.55)" stroke="${INK}" stroke-width="3"/>
      <path d="M-4 -4 h8 M-24 -4 h-12" stroke="${INK}" stroke-width="3"/>` : ''}
    ${o.casco ? `
      <path d="M-40 -10 Q-40 -50 0 -50 Q40 -50 40 -10 Z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
      <path d="M-46 -10 H46" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M0 -48 V-14" stroke="${INK}" stroke-width="2.5" opacity="0.45"/>` : ''}
  </g>`;
}

function capelli(p: Personaggio): string {
  const c = p.coloreCapelli;
  const tratto = `fill="${c}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"`;
  if (p.capelli === 'ricci') {
    return `<path d="M-34 -6 q-6 -20 8 -28 q4 -14 20 -12 q10 -10 24 0 q16 0 16 16 q10 10 0 24 q-6 -14 -20 -16 q-14 6 -30 0 q-10 6 -18 16z" ${tratto}/>`;
  }
  if (p.capelli === 'coda' || p.capelli === 'lunghi') {
    return `<path d="M-36 -2 Q-38 -38 0 -38 Q34 -38 36 -6 Q20 -22 -6 -20 Q-24 -18 -36 -2z" ${tratto}/>`;
  }
  if (p.capelli === 'rasati') {
    return `<path d="M-33 -12 Q-28 -35 0 -36 Q28 -35 33 -12 Q20 -24 0 -24 Q-20 -24 -33 -12z" ${tratto} opacity="0.85"/>`;
  }
  if (p.velo) return '';
  return `<path d="M-34 -10 Q-30 -36 0 -37 Q30 -36 34 -10 Q22 -26 0 -26 Q-22 -26 -34 -10z" ${tratto}/>`;
}

/** Vero se la pelle è scura: serve per dare più contrasto ai tratti del viso. */
function pelleScura(colore: string): boolean {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(colore);
  if (!m) return false;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.42;
}

/**
 * Occhi, bocca e guance. Con la pelle scura i tratti usano un colore più scuro
 * e gli occhi hanno un piccolo riflesso bianco, così le espressioni restano leggibili.
 */
function viso(e: Espressione, scura = false): string {
  const T = scura ? '#1c1212' : INK;
  const guance = `<circle cx="-20" cy="10" r="6" fill="#e48c86" opacity="0.45"/><circle cx="20" cy="10" r="6" fill="#e48c86" opacity="0.45"/>`;
  const occhi: Record<Espressione, string> = {
    felice: `<path d="M-17 -2 q5 -6 10 0 M7 -2 q5 -6 10 0" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>`,
    contento: `<ellipse cx="-12" cy="-2" rx="3.5" ry="5" fill="${T}"/><ellipse cx="12" cy="-2" rx="3.5" ry="5" fill="${T}"/>`,
    preoccupato: `<ellipse cx="-12" cy="0" rx="3.5" ry="5" fill="${T}"/><ellipse cx="12" cy="0" rx="3.5" ry="5" fill="${T}"/>
      <path d="M-19 -12 l12 4 M19 -12 l-12 4" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`,
    arrabbiato: `<ellipse cx="-12" cy="0" rx="3.5" ry="4" fill="${T}"/><ellipse cx="12" cy="0" rx="3.5" ry="4" fill="${T}"/>
      <path d="M-19 -10 l12 5 M19 -10 l-12 5" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>`,
    triste: `<path d="M-17 0 q5 4 10 0 M7 0 q5 4 10 0" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M-18 -10 l10 -3 M18 -10 l-10 -3" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`,
    sorpreso: `<circle cx="-12" cy="-2" r="5" fill="#fff" stroke="${T}" stroke-width="2.5"/><circle cx="12" cy="-2" r="5" fill="#fff" stroke="${T}" stroke-width="2.5"/>
      <circle cx="-12" cy="-2" r="2" fill="${T}"/><circle cx="12" cy="-2" r="2" fill="${T}"/>`,
  };
  const bocca: Record<Espressione, string> = {
    felice: `<path d="M-9 12 q9 10 18 0 z" fill="#a0484a" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`,
    contento: `<path d="M-7 13 q7 6 14 0" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`,
    preoccupato: `<path d="M-7 17 q7 -6 14 0" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`,
    arrabbiato: `<ellipse cx="0" cy="16" rx="8" ry="6" fill="#a0484a" stroke="${T}" stroke-width="3"/>`,
    triste: `<path d="M-6 18 q6 -4 12 0" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`,
    sorpreso: `<ellipse cx="0" cy="16" rx="5" ry="6" fill="#a0484a" stroke="${T}" stroke-width="3"/>`,
  };
  const riflessi =
    scura && (e === 'contento' || e === 'preoccupato' || e === 'arrabbiato')
      ? `<circle cx="-11" cy="-3" r="1.4" fill="#fff"/><circle cx="13" cy="-3" r="1.4" fill="#fff"/>`
      : '';
  return guance + occhi[e] + riflessi + bocca[e];
}

// ---------------------------------------------------------------
//  Oggetti
// ---------------------------------------------------------------

export function scatola(x: number, y: number, w = 40, h = 34): string {
  return `<g>
    <rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="${COLORI.cartone}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M${x + w / 2} ${y - h} v${h * 0.4}" stroke="${COLORI.pergamena}" stroke-width="5"/>
  </g>`;
}

/** Pallet con scatoloni (x = bordo sinistro, y = appoggio). */
export function pallet(x: number, y: number, conScatole = true): string {
  return `<g>
    <rect x="${x}" y="${y - 12}" width="96" height="12" rx="2" fill="${COLORI.legno}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M${x + 20} ${y - 12} v12 M${x + 48} ${y - 12} v12 M${x + 76} ${y - 12} v12" stroke="${INK}" stroke-width="3"/>
    ${conScatole ? scatola(x + 4, y - 12, 44, 36) + scatola(x + 50, y - 12, 42, 36) + scatola(x + 24, y - 48, 46, 32) : ''}
  </g>`;
}

/** Carrello elevatore visto di lato, forche verso sinistra. autista = SVG della testa (opzionale). */
export function carrello(x: number, y: number, carico: boolean, inclinato: boolean, autista = ''): string {
  const quotaForche = carico ? -70 : -16;
  // Se il carico si inclina, il pallet ruota attorno alla punta delle forche e una scatola vola via.
  const carichino = carico
    ? inclinato
      ? `<g transform="rotate(-16 -62 ${quotaForche})">${pallet(-122, quotaForche - 3)}</g>
         <g transform="translate(-150,-150) rotate(-25)">${scatola(0, 0, 36, 30)}</g>
         <path d="M-160 -175 l-10 -8 M-140 -186 l-4 -12 M-176 -152 l-12 -2" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
      : pallet(-122, quotaForche - 3)
    : '';
  return `
  <g transform="translate(${x},${y})">
    <ellipse cx="10" cy="2" rx="90" ry="9" fill="${INK}" opacity="0.12"/>
    <rect x="-70" y="-150" width="12" height="146" rx="3" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M-62 ${quotaForche} H-118" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-62 ${quotaForche} H-118" stroke="${COLORI.metallo}" stroke-width="3" stroke-linecap="round"/>
    ${carichino}
    <path d="M-58 -10 V-60 Q-58 -72 -44 -72 H40 Q62 -72 66 -50 L72 -10 Z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
    <rect x="36" y="-62" width="34" height="50" rx="8" fill="#6f6363" stroke="${INK}" stroke-width="${LW}"/>
    ${autista}
    <path d="M-40 -72 V-170 H36 V-72" fill="none" stroke="${INK}" stroke-width="7"/>
    <path d="M-48 -172 H44" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="-30" cy="-12" r="18" fill="${COLORI.gomma}" stroke="${INK}" stroke-width="${LW}"/><circle cx="-30" cy="-12" r="6" fill="${COLORI.metallo}"/>
    <circle cx="48" cy="-10" r="14" fill="${COLORI.gomma}" stroke="${INK}" stroke-width="${LW}"/><circle cx="48" cy="-10" r="5" fill="${COLORI.metallo}"/>
    <path d="M-4 -172 v-10" stroke="${INK}" stroke-width="4"/>
    <circle cx="-4" cy="-188" r="7" fill="#f08b3a" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

/** Retro di un camion aperto (x = bordo sinistro). */
export function camion(x: number, y: number): string {
  return `
  <g transform="translate(${x},${y})">
    <rect x="0" y="-170" width="120" height="140" rx="6" fill="#c9b79c" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="10" y="-160" width="100" height="120" rx="3" fill="#7c6560" stroke="${INK}" stroke-width="3"/>
    <rect x="-4" y="-34" width="128" height="12" rx="3" fill="#8a7070" stroke="${INK}" stroke-width="3"/>
    <circle cx="96" cy="-10" r="18" fill="${COLORI.gomma}" stroke="${INK}" stroke-width="${LW}"/>
  </g>`;
}

/** Due paletti con nastro a strisce bianco-rosse tra x1 e x2. */
export function transenna(x1: number, x2: number, y: number): string {
  const paletto = (x: number) => `
    <rect x="${x - 6}" y="${y - 62}" width="12" height="62" rx="4" fill="${COLORI.bianco}" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M${x - 6} ${y - 48} h12 M${x - 6} ${y - 30} h12" stroke="${COLORI.rosso}" stroke-width="6"/>
    <ellipse cx="${x}" cy="${y}" rx="16" ry="6" fill="#8a7070" stroke="${INK}" stroke-width="3"/>`;
  const curva = `M${x1} ${y - 54} Q${(x1 + x2) / 2} ${y - 44} ${x2} ${y - 54}`;
  return `<g>
    <path d="${curva}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="${curva}" fill="none" stroke="url(#ss-strisce)" stroke-width="6"/>
    ${paletto(x1)}${paletto(x2)}
  </g>`;
}

/** Cartello triangolare di pericolo generico su palo. */
export function cartello(x: number, y: number, s = 1): string {
  return `
  <g transform="translate(${x},${y}) scale(${s})">
    <path d="M0 -4 V-60" stroke="${INK}" stroke-width="6"/>
    <path d="M0 -112 L30 -60 H-30 Z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M0 -96 V-76" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="0" cy="-67" r="3.5" fill="${INK}"/>
  </g>`;
}

// ---------------------------------------------------------------
//  Fumetti, simboli e segni grafici
// ---------------------------------------------------------------

/** Simboli dentro i fumetti: al posto delle parole. */
export const SIMBOLI: Record<string, string> = {
  spunta: `<circle r="17" fill="${COLORI.verde}" stroke="${INK}" stroke-width="3"/><path d="M-8 0 l6 6 l11 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  cuore: `<path d="M0 12 C-22 -2 -14 -20 0 -9 C14 -20 22 -2 0 12z" fill="${COLORI.rosso}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  chiave: `<g transform="translate(-6,0) rotate(-40)"><rect x="-4" y="-4" width="26" height="8" rx="3" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3"/><path d="M-6 -12 a12 12 0 1 0 0 24 l0 -7 l-6 -5 l6 -5 z" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>
    <g transform="translate(14,10) scale(0.55)"><circle r="17" fill="${COLORI.verde}" stroke="${INK}" stroke-width="4"/><path d="M-8 0 l6 6 l11 -12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`,
  orologio: `<circle r="17" fill="${COLORI.crema}" stroke="${INK}" stroke-width="3.5"/><path d="M0 -10 V0 L8 5" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M-21 -14 l-6 -6 M21 -14 l6 -6" stroke="${COLORI.rosso}" stroke-width="3.5" stroke-linecap="round"/>`,
  dubbio: `<path d="M-8 -8 q0 -12 9 -12 q10 0 10 10 q0 7 -9 11 v6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="2" cy="16" r="3.5" fill="${INK}"/>`,
  attenzione: `<path d="M0 -19 L19 15 H-19 Z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 -7 V4" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/><circle cx="0" cy="10" r="2.6" fill="${INK}"/>`,
  ahi: `<path d="M0 -20 L5 -7 L19 -11 L10 0 L19 11 L5 7 L0 20 L-5 7 L-19 11 L-10 0 L-19 -11 L-5 -7 Z" fill="${COLORI.rosso}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle r="5" fill="${COLORI.casco}"/>`,
  zzz: `<path d="M-14 -12 h10 l-10 10 h10 M2 -4 h12 l-12 12 h12" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`,
  telefono: `<rect x="-9" y="-17" width="18" height="34" rx="4" fill="#5c6f7d" stroke="${INK}" stroke-width="3"/><rect x="-5" y="-11" width="10" height="18" rx="1" fill="#e8eef2"/>
    <path d="M14 -12 q5 4 0 8 M19 -16 q9 8 0 16" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
  email: `<rect x="-18" y="-12" width="36" height="24" rx="3" fill="${COLORI.crema}" stroke="${INK}" stroke-width="3"/><path d="M-18 -10 L0 4 L18 -10" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 -20 l4 -6 M18 -16 l6 -2" stroke="${COLORI.rosso}" stroke-width="3" stroke-linecap="round"/>`,
  tempesta: `<path d="M-16 4 q-8 0 -8 -8 q0 -8 9 -8 q2 -10 14 -10 q12 0 13 10 q10 0 10 8 q0 8 -9 8 z" fill="#8f8a96" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 6 l-6 10 h6 l-4 10" fill="none" stroke="${COLORI.casco}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`,
  intesa: `<path d="M-20 4 l10 -10 h10 l8 6 l-6 6 l-6 -4" fill="${COLORI.pergamena}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 4 l-10 -10 h-6 l-12 10 q-2 4 2 6 l4 -2 l4 4 l4 -2 l4 4 l6 -4 z" fill="#d9a37e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-12 -14 l-4 -6 M0 -18 v-6 M12 -14 l4 -6" stroke="${COLORI.verde}" stroke-width="3" stroke-linecap="round"/>`,
  parla: `<path d="M-14 -8 h18 M-14 0 h24 M-14 8 h14" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
  ascolto: `<path d="M-4 14 q-10 0 -10 -10 q0 -4 3 -6 q-5 -6 -5 -12 q0 -10 12 -10 q12 0 12 12 q0 8 -6 12 q-4 4 -4 8" fill="#e5b38d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 -10 q5 6 0 12 M19 -15 q10 11 0 22" fill="none" stroke="${COLORI.verde}" stroke-width="2.5" stroke-linecap="round"/>`,
  bilancia: `<path d="M0 -18 V14 M-12 14 H12 M-20 -10 H20" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-20 -10 l-7 14 h14 z M20 -10 l-7 14 h14 z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  euro: `<circle r="17" fill="${COLORI.casco}" stroke="${INK}" stroke-width="3"/><path d="M8 -8 q-4 -5 -9 -5 q-9 0 -9 13 q0 13 9 13 q5 0 9 -5 M-14 -3 h14 M-14 4 h12" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  idea: `<path d="M-8 6 q-8 -6 -8 -14 q0 -12 16 -12 q16 0 16 12 q0 8 -8 14 v6 h-16 z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-6 16 h12" stroke="${INK}" stroke-width="3"/>`,
  maiuscolo: `<text x="0" y="8" text-anchor="middle" font-size="22" font-weight="700" font-family="Bitter, Georgia, serif" fill="${COLORI.rosso}">!!!</text>`,
};

/** Fumetto con un simbolo. (x, y) = punta della codina. */
export function fumetto(x: number, y: number, simbolo: string): string {
  const w = 70;
  const h = 58;
  return `
  <g transform="translate(${x},${y})" class="pezzo-fumetto">
    <path d="M${-w / 2 + 12} ${-h - 14} H${w / 2 - 12} q12 0 12 12 V-26 q0 12 -12 12 H8 l-12 14 l2 -14 H${-w / 2 + 12} q-12 0 -12 -12 V${-h - 2} q0 -12 12 -12z"
          fill="${COLORI.crema}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
    <g transform="translate(0,${-h / 2 - 14})">${SIMBOLI[simbolo] ?? SIMBOLI.dubbio}</g>
  </g>`;
}

/** Segni da fumetto intorno a un punto: gioia, movimento, agitazione, sudore. */
export function segni(x: number, y: number, tipo: string): string {
  const tratto = `fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"`;
  const disegni: Record<string, string> = {
    gioia: `<path d="M-60 -10 l-10 -8 M-66 22 h-14 M60 -10 l10 -8 M66 22 h14 M0 -62 v-12" ${tratto}/>`,
    movimento: `<path d="M-30 -20 h-30 M-24 0 h-40 M-30 20 h-26" ${tratto}/>`,
    agitazione: `<path d="M-22 0 q6 -10 12 0 t12 0 t12 0 t12 0" ${tratto}/><path d="M-30 18 l-8 -6 M30 18 l8 -6" ${tratto}/>`,
    sudore: `<path d="M0 -10 q-8 12 0 16 q8 -4 0 -16z M18 4 q-6 9 0 12 q6 -3 0 -12z" fill="#9cc6e0" stroke="${INK}" stroke-width="2.5"/>`,
    schegge: `<path d="M0 0 l16 -14 M4 6 l22 -2 M-2 -4 l4 -22" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M18 -16 l4 -2 l-1 4z M28 -4 l4 0 l-2 3z M2 -28 l3 -3 l1 4z" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="2"/>`,
    vapori: `<path d="M-16 0 q-8 -12 0 -22 q8 -10 0 -22 M0 0 q-8 -12 0 -22 q8 -10 0 -22 M16 0 q-8 -12 0 -22 q8 -10 0 -22" fill="none" stroke="#9bbf7a" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`,
    litigio: `<path d="M-24 0 l10 -10 l4 10 l10 -10 l4 10 l10 -10 l4 10" fill="none" stroke="${COLORI.rosso}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`,
    cuori: `<g transform="scale(0.6)">${'<path d="M0 12 C-22 -2 -14 -20 0 -9 C14 -20 22 -2 0 12z" fill="#d9675b" stroke="#6e4b4f" stroke-width="4"/>'}</g><g transform="translate(26,-14) scale(0.4)"><path d="M0 12 C-22 -2 -14 -20 0 -9 C14 -20 22 -2 0 12z" fill="#d9675b" stroke="#6e4b4f" stroke-width="5"/></g>`,
  };
  return `<g transform="translate(${x},${y})">${disegni[tipo] ?? ''}</g>`;
}

/** Stellina rossa da "botta": suggerisce l'infortunio senza mostrare nulla di cruento. */
export function botta(x: number, y: number): string {
  return `<g transform="translate(${x},${y}) scale(1.2)">${SIMBOLI.ahi}</g>`;
}

/** Definizioni condivise (motivo a strisce del nastro): da inserire una volta nella pagina. */
export const DEFINIZIONI_GLOBALI = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <pattern id="ss-strisce" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="16" height="16" fill="${COLORI.bianco}"/><rect width="8" height="16" fill="${COLORI.rosso}"/>
  </pattern>
</defs></svg>`;
