// Oggetti del kit per cantiere, ufficio, officina, laboratorio e sala riunioni.
// Stesso stile del resto del kit: linee spesse color inchiostro, colori caldi.
// Coordinate della vignetta: 300×330, pavimento a y = 292.

import { COLORI, INK, scatola } from './kit';

const LW = 4;

// ---------------------------------------------------------------
//  Cantiere
// ---------------------------------------------------------------

/** Tetto piano visto di lato, con il muro dell'edificio sotto (fa capire l'altezza). */
export function tetto(x1: number, x2: number, y: number): string {
  return `<g>
    <rect x="${x1}" y="${y}" width="${x2 - x1}" height="400" fill="#dcc6a6" stroke="${INK}" stroke-width="${LW}"/>
    <g stroke="${INK}" stroke-width="2.5" opacity="0.25">
      ${Array.from({ length: 6 }, (_, i) => `<path d="M${x1} ${y + 40 + i * 28} H${x2}"/>`).join('')}
    </g>
    <rect x="${x1 + 20}" y="${y + 50}" width="34" height="30" rx="3" fill="#a9c6d6" stroke="${INK}" stroke-width="3"/>
    <rect x="${x1 - 6}" y="${y - 10}" width="${x2 - x1 + 12}" height="14" rx="3" fill="#b9705a" stroke="${INK}" stroke-width="${LW}"/>
  </g>`;
}

/** Parapetto (protezione collettiva): montanti, due correnti e tavola fermapiede. */
export function parapetto(x1: number, x2: number, y: number): string {
  const montanti = [];
  for (let x = x1; x <= x2; x += 34) {
    montanti.push(`<rect x="${x - 4}" y="${y - 62}" width="8" height="62" rx="2" fill="#e8a43a" stroke="${INK}" stroke-width="3"/>`);
  }
  return `<g>
    <path d="M${x1} ${y - 58} H${x2} M${x1} ${y - 32} H${x2}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M${x1} ${y - 58} H${x2} M${x1} ${y - 32} H${x2}" stroke="#e8a43a" stroke-width="4" stroke-linecap="round"/>
    ${montanti.join('')}
    <rect x="${x1 - 4}" y="${y - 14}" width="${x2 - x1 + 8}" height="12" rx="2" fill="${COLORI.legno}" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

/** Punto di ancoraggio della linea vita (paletto con anello). */
export function ancoraggio(x: number, y: number): string {
  return `<g>
    <rect x="${x - 5}" y="${y - 40}" width="10" height="40" rx="3" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3"/>
    <circle cx="${x}" cy="${y - 46}" r="8" fill="none" stroke="${INK}" stroke-width="4"/>
  </g>`;
}

/** Fune (cordino) tra due punti, con un po' di curva. */
export function fune(x1: number, y1: number, x2: number, y2: number, tesa = false): string {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + (tesa ? 0 : 24);
  return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#d98b3a" stroke-width="3" stroke-linecap="round"/>`;
}

/** Folata di vento: linee arricciate. */
export function vento(x: number, y: number): string {
  const t = `fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"`;
  return `<g transform="translate(${x},${y})" opacity="0.85">
    <path d="M-60 -20 H10 q16 0 16 -12 q0 -10 -10 -10 q-8 0 -8 8" ${t}/>
    <path d="M-80 4 H30 q18 0 18 14 q0 10 -10 10 q-8 0 -8 -8" ${t}/>
    <path d="M-50 26 H-6" ${t}/>
  </g>`;
}

/** Ambulanza stilizzata (senza emblemi): suggerisce l'infortunio senza mostrare nulla. */
export function ambulanza(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-60" y="-62" width="92" height="50" rx="6" fill="#f7f4ee" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M32 -50 H48 L62 -30 V-12 H32 Z" fill="#f7f4ee" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>
    <path d="M36 -46 H46 L56 -32 H36 Z" fill="#a9c6d6" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-60" y="-36" width="122" height="8" fill="#f08b3a"/>
    <rect x="-6" y="-72" width="18" height="10" rx="3" fill="#7fb2e0" stroke="${INK}" stroke-width="3"/>
    <circle cx="-34" cy="-10" r="11" fill="${COLORI.gomma}" stroke="${INK}" stroke-width="${LW}"/>
    <circle cx="38" cy="-10" r="11" fill="${COLORI.gomma}" stroke="${INK}" stroke-width="${LW}"/>
  </g>`;
}

// ---------------------------------------------------------------
//  Ufficio
// ---------------------------------------------------------------

/**
 * Postazione al videoterminale vista di lato: scrivania, schermo, sedia.
 * regolata = schermo all'altezza degli occhi e sedia con schienale; altrimenti schermo basso e sgabello.
 * La persona va disegnata a parte, seduta, con i piedi a (x - 50).
 */
export function postazione(x: number, y: number, regolata: boolean): string {
  const schermoY = regolata ? -150 : -118;
  return `<g transform="translate(${x},${y})">
    <!-- scrivania -->
    <rect x="-20" y="-84" width="110" height="10" rx="3" fill="${COLORI.legno}" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M-10 -74 V0 M80 -74 V0" stroke="${INK}" stroke-width="6"/>
    <!-- schermo -->
    <rect x="34" y="${schermoY}" width="12" height="${-84 - schermoY - 20}" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3"/>
    <rect x="22" y="${schermoY - 46}" width="18" height="${regolata ? 56 : 52}" rx="4" fill="#5c6f7d" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="26" y="-94" width="30" height="10" rx="2" fill="#5c6f7d" stroke="${INK}" stroke-width="3"/>
    <!-- tastiera -->
    <rect x="-12" y="-90" width="34" height="6" rx="2" fill="#d8d0c4" stroke="${INK}" stroke-width="2.5"/>
    <!-- sedia -->
    <g transform="translate(-74,0)">
      ${
        regolata
          ? `<rect x="-26" y="-48" width="50" height="10" rx="4" fill="#7d6f8a" stroke="${INK}" stroke-width="${LW}"/>
             <rect x="-34" y="-110" width="12" height="66" rx="5" fill="#7d6f8a" stroke="${INK}" stroke-width="${LW}"/>
             <path d="M0 -38 V-14 M-20 -6 L0 -14 L20 -6" stroke="${INK}" stroke-width="5" fill="none"/>
             <circle cx="-20" cy="-4" r="4" fill="${INK}"/><circle cx="20" cy="-4" r="4" fill="${INK}"/>`
          : `<rect x="-22" y="-48" width="44" height="10" rx="4" fill="#9a8a7a" stroke="${INK}" stroke-width="${LW}"/>
             <path d="M-14 -38 L-20 0 M14 -38 L20 0" stroke="${INK}" stroke-width="5"/>`
      }
    </g>
  </g>`;
}

/** Finestra sulla parete. bagliore = raggi di sole che abbagliano. */
export function finestra(x: number, y: number, bagliore = false): string {
  return `<g>
    <rect x="${x}" y="${y}" width="80" height="96" rx="4" fill="#cfe3f2" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M${x + 40} ${y} V${y + 96} M${x} ${y + 48} H${x + 80}" stroke="${INK}" stroke-width="4"/>
    ${
      bagliore
        ? `<circle cx="${x + 58}" cy="${y + 24}" r="13" fill="${COLORI.casco}" stroke="${INK}" stroke-width="3"/>
           <g stroke="#e8b830" stroke-width="5" stroke-linecap="round" opacity="0.9">
             <path d="M${x + 76} ${y + 50} l40 26 M${x + 70} ${y + 70} l34 40 M${x + 80} ${y + 30} l46 6"/>
           </g>`
        : ''
    }
  </g>`;
}

/** Cavi sul pavimento. ordinati = raccolti in una canalina lungo il muro. */
export function cavi(x1: number, x2: number, y: number, ordinati: boolean): string {
  if (ordinati) {
    return `<rect x="${x1}" y="${y - 10}" width="${x2 - x1}" height="9" rx="3" fill="#d8d0c4" stroke="${INK}" stroke-width="3"/>`;
  }
  const passo = (x2 - x1) / 4;
  let d = `M${x1} ${y - 4}`;
  for (let i = 0; i < 4; i++) {
    d += ` q${passo / 2} ${i % 2 ? 14 : -10} ${passo} 0`;
  }
  return `<g>
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#3d3d48" stroke-width="4" stroke-linecap="round"/>
    <rect x="${x2 - 6}" y="${y - 14}" width="28" height="12" rx="3" fill="#f7f4ee" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

/** Porta dell'uscita di emergenza con cartello verde. ingombra = scatoloni davanti. */
export function uscita(x: number, y: number, ingombra: boolean): string {
  return `<g transform="translate(${x},${y})">
    <rect x="-34" y="-150" width="68" height="150" rx="3" fill="#c9b79c" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="-26" y="-92" width="52" height="8" rx="3" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3"/>
    <!-- cartello verde generico: figura che corre verso una porta -->
    <rect x="-30" y="-186" width="60" height="28" rx="3" fill="#3f9a5c" stroke="${INK}" stroke-width="3"/>
    <circle cx="-8" cy="-178" r="3.5" fill="#fff"/>
    <path d="M-10 -174 l-2 9 l-6 6 M-12 -165 l6 6 M-10 -172 l7 3 M-11 -172 l-7 2" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
    <rect x="6" y="-182" width="14" height="20" fill="none" stroke="#fff" stroke-width="2.5"/>
    ${ingombra ? scatola(-44, 0, 50, 40) + scatola(4, 0, 46, 44) + scatola(-24, -40, 48, 34) : ''}
  </g>`;
}

// ---------------------------------------------------------------
//  Officina
// ---------------------------------------------------------------

/** Pressa industriale. protezione = carter trasparente davanti; accesa = spia verde. */
export function macchina(x: number, y: number, protezione: boolean, accesa: boolean): string {
  return `<g transform="translate(${x},${y})">
    <rect x="-60" y="-34" width="120" height="34" rx="4" fill="#7f8f8a" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="-52" y="-200" width="20" height="170" rx="4" fill="#8fa09a" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="32" y="-200" width="20" height="170" rx="4" fill="#8fa09a" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="-62" y="-218" width="124" height="26" rx="5" fill="#6f7f7a" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="-8" y="-192" width="16" height="60" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3"/>
    <rect x="-30" y="-134" width="60" height="22" rx="3" fill="#5f6f6a" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="-36" y="-52" width="72" height="18" rx="3" fill="#5f6f6a" stroke="${INK}" stroke-width="3"/>
    <circle cx="44" cy="-205" r="7" fill="${accesa ? COLORI.verde : '#8a7070'}" stroke="${INK}" stroke-width="3"/>
    ${
      protezione
        ? `<rect x="-34" y="-112" width="68" height="62" rx="4" fill="rgba(190,220,235,0.45)" stroke="${INK}" stroke-width="${LW}"/>
           <path d="M-34 -96 H34 M-34 -80 H34 M-34 -64 H34" stroke="${INK}" stroke-width="2" opacity="0.4"/>`
        : ''
    }
  </g>`;
}

/** Quadro elettrico con sezionatore. bloccato = leva giù, lucchetto e cartellino (procedura di blocco). */
export function sezionatore(x: number, y: number, bloccato: boolean): string {
  return `<g transform="translate(${x},${y})">
    <rect x="-24" y="-60" width="48" height="60" rx="4" fill="#c9cfc4" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M-16 -50 l6 -10 l-4 0 l6 -10" stroke="${COLORI.casco}" stroke-width="3" fill="none" transform="translate(0,14)"/>
    <rect x="-6" y="-40" width="12" height="24" rx="3" fill="#5f6f6a" stroke="${INK}" stroke-width="3"/>
    <path d="M0 -28 L${bloccato ? 0 : 0} ${bloccato ? -8 : -48}" stroke="${bloccato ? '#b5452f' : COLORI.verde}" stroke-width="7" stroke-linecap="round"/>
    ${
      bloccato
        ? `<path d="M-6 6 q0 -12 10 -12 q10 0 10 12" fill="none" stroke="${INK}" stroke-width="4"/>
           <rect x="-8" y="4" width="24" height="18" rx="3" fill="${COLORI.rosso}" stroke="${INK}" stroke-width="3"/>
           <circle cx="4" cy="12" r="2.5" fill="${INK}"/>
           <path d="M18 14 l12 6 l-4 22 l-16 -4 z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
           <path d="M20 26 l6 2" stroke="${INK}" stroke-width="2.5"/>`
        : ''
    }
  </g>`;
}

// ---------------------------------------------------------------
//  Laboratorio
// ---------------------------------------------------------------

/** Bancone da laboratorio. */
export function bancone(x1: number, x2: number, y: number): string {
  return `<g>
    <rect x="${x1}" y="${y - 96}" width="${x2 - x1}" height="12" rx="3" fill="#e9e4da" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="${x1 + 8}" y="${y - 84}" width="${x2 - x1 - 16}" height="84" rx="3" fill="#b7c4c8" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M${(x1 + x2) / 2} ${y - 84} V${y}" stroke="${INK}" stroke-width="3"/>
    <circle cx="${(x1 + x2) / 2 - 10}" cy="${y - 50}" r="3" fill="${INK}"/><circle cx="${(x1 + x2) / 2 + 10}" cy="${y - 50}" r="3" fill="${INK}"/>
  </g>`;
}

/** Flacone. etichetta = etichetta bianca con pittogramma di pericolo (rombo rosso). */
export function flacone(x: number, y: number, etichetta: boolean, colore = '#8fc0a8', grande = false): string {
  const s = grande ? 1.4 : 1;
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-14 0 V-40 Q-14 -50 -6 -52 V-62 H6 V-52 Q14 -50 14 -40 V0 Z" fill="${colore}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="-8" y="-70" width="16" height="9" rx="2" fill="#5f6f6a" stroke="${INK}" stroke-width="3"/>
    ${
      etichetta
        ? `<rect x="-11" y="-36" width="22" height="26" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>
           <path d="M0 -33 L8 -23 L0 -13 L-8 -23 Z" fill="#fff" stroke="${COLORI.rosso}" stroke-width="2.5"/>
           <path d="M0 -27 v5" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-19" r="1.2" fill="${INK}"/>`
        : ''
    }
  </g>`;
}

/** Cappa aspirante. accesa = frecce del flusso d'aria verso l'alto. */
export function cappa(x: number, y: number, accesa: boolean): string {
  return `<g transform="translate(${x},${y})">
    <rect x="-70" y="-230" width="140" height="134" rx="6" fill="#d7dcd6" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="-58" y="-200" width="116" height="104" fill="rgba(200,225,235,0.6)" stroke="${INK}" stroke-width="3"/>
    <rect x="-58" y="-200" width="116" height="40" fill="rgba(200,225,235,0.9)" stroke="${INK}" stroke-width="3"/>
    <rect x="-30" y="-250" width="60" height="22" rx="3" fill="#bfc6bf" stroke="${INK}" stroke-width="${LW}"/>
    <circle cx="52" cy="-216" r="6" fill="${accesa ? COLORI.verde : '#8a7070'}" stroke="${INK}" stroke-width="2.5"/>
    ${
      accesa
        ? `<g stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.55">
             <path d="M-20 -110 q-6 -20 0 -40 M0 -110 q6 -20 0 -40 M20 -110 q-6 -20 0 -40"/>
             <path d="M-26 -146 l6 -8 l6 8 M-6 -146 l6 -8 l6 8 M14 -146 l6 -8 l6 8"/>
           </g>`
        : ''
    }
  </g>`;
}

/** Tazza di caffè fumante. */
export function caffe(x: number, y: number): string {
  return `<g transform="translate(${x},${y})">
    <path d="M-10 0 V-18 H10 V0 Z" fill="#f7f4ee" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M10 -14 q8 0 8 6 q0 6 -8 6" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-4 -24 q-4 -6 0 -12 M4 -24 q-4 -6 0 -12" fill="none" stroke="${INK}" stroke-width="2.5" opacity="0.6"/>
  </g>`;
}

// ---------------------------------------------------------------
//  Sala riunioni / comportamenti
// ---------------------------------------------------------------

/** Tavolo da riunione visto di lato. */
export function tavolo(x1: number, x2: number, y: number): string {
  return `<g>
    <rect x="${x1}" y="${y - 70}" width="${x2 - x1}" height="12" rx="4" fill="${COLORI.legno}" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M${x1 + 14} ${y - 58} V${y} M${x2 - 14} ${y - 58} V${y}" stroke="${INK}" stroke-width="6"/>
  </g>`;
}

/** Fogli/documento condiviso con le righe dei compiti e le spunte. */
export function documento(x: number, y: number): string {
  return `<g transform="translate(${x},${y}) rotate(-4)">
    <rect x="-26" y="-34" width="52" height="66" rx="4" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
    ${[0, 1, 2].map((i) => `
      <rect x="-18" y="${-24 + i * 18}" width="9" height="9" rx="2" fill="none" stroke="${INK}" stroke-width="2"/>
      <path d="M-17 ${-20 + i * 18} l3 3 l5 -6" stroke="${COLORI.verde}" stroke-width="2.5" fill="none"/>
      <path d="M-4 ${-19 + i * 18} H18" stroke="${INK}" stroke-width="2.5" opacity="0.5"/>`).join('')}
  </g>`;
}

/** Schermo di un portatile con una email/chat aperta (vista frontale piccola). */
export function portatile(x: number, y: number): string {
  return `<g transform="translate(${x},${y})">
    <rect x="-30" y="-44" width="60" height="40" rx="4" fill="#5c6f7d" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-24" y="-38" width="48" height="28" rx="2" fill="#e8eef2"/>
    <path d="M-18 -30 H18 M-18 -22 H8" stroke="${INK}" stroke-width="2.5" opacity="0.5"/>
    <path d="M-38 0 H38 L30 -6 H-30 Z" fill="#a9a19a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  </g>`;
}
