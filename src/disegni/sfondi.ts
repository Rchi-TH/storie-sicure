// Sfondi delle vignette, uno per ambiente. Disegnati con tratto leggero
// (bassa opacità) per non rubare la scena ai personaggi.
// Tutti condividono: colore pieno, retino a puntini in un angolo, linea del pavimento.

import { INK } from './kit';

export type Ambiente = 'magazzino' | 'cantiere' | 'ufficio' | 'officina' | 'laboratorio' | 'riunione';

export const AMBIENTI: Ambiente[] = ['magazzino', 'cantiere', 'ufficio', 'officina', 'laboratorio', 'riunione'];

export function sfondo(ambiente: string, colore: string, id: string): string {
  return `
    <defs>
      <pattern id="retino-${id}" width="9" height="9" patternUnits="userSpaceOnUse">
        <circle cx="4.5" cy="4.5" r="1.6" fill="${INK}" opacity="0.13"/>
      </pattern>
      <linearGradient id="sfuma-${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <mask id="maschera-${id}"><rect width="300" height="330" fill="url(#sfuma-${id})"/></mask>
    </defs>
    <rect width="300" height="330" fill="${colore}" class="sfondo-colore"/>
    <rect width="300" height="330" fill="url(#retino-${id})" mask="url(#maschera-${id})"/>
    <g stroke="${INK}" stroke-width="3" opacity="0.16" fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${DETTAGLI[ambiente as Ambiente] ?? DETTAGLI.magazzino}
    </g>
    <path d="M0 262 H300" stroke="${INK}" stroke-width="3" opacity="0.3"/>`;
}

const DETTAGLI: Record<Ambiente, string> = {
  // scaffalature
  magazzino: `
    <path d="M20 40 V250 M120 40 V250 M180 40 V250 M280 40 V250"/>
    <path d="M20 100 H120 M20 170 H120 M180 100 H280 M180 170 H280"/>`,
  // cielo con nuvole, gru e palazzo in costruzione in lontananza
  cantiere: `
    <path d="M30 60 q0 -14 16 -14 q4 -12 20 -10 q14 -6 22 8 q14 0 14 12 z"/>
    <path d="M200 40 q0 -10 12 -10 q4 -10 16 -8 q10 -4 16 6 q10 0 10 10 z"/>
    <path d="M232 262 V70 M220 262 V70 M220 70 H300 M150 70 H232 M226 70 L190 98 M226 70 L262 98"/>
    <path d="M226 74 l-6 12 h12 z M150 70 v30"/>
    <path d="M40 262 V170 H120 V262 M40 200 H120 M40 230 H120 M66 170 V262 M94 170 V262"/>`,
  // finestra, quadro, pianta
  ufficio: `
    <rect x="186" y="40" width="80" height="90" rx="3"/><path d="M226 40 V130 M186 85 H266"/>
    <rect x="34" y="60" width="54" height="40" rx="2"/><path d="M42 92 l14 -16 l10 10 l8 -6 l10 12"/>
    <path d="M270 262 V226 H250 V262 M260 226 q-20 -16 -6 -38 M260 226 q16 -20 6 -40 M260 226 q4 -24 18 -30"/>`,
  // pannello porta-attrezzi con sagome
  officina: `
    <rect x="24" y="40" width="252" height="110" rx="4"/>
    <path d="M60 60 v50 M52 60 h16 M56 110 h8"/>
    <path d="M110 60 l20 50 M116 60 l-12 6 M134 100 l-8 14"/>
    <circle cx="190" cy="80" r="16"/><path d="M190 96 v24"/>
    <path d="M236 60 h20 v14 h-20 z M246 74 v40"/>
    <path d="M0 250 l20 -12 M40 250 l20 -12 M80 250 l20 -12 M120 250 l20 -12 M160 250 l20 -12 M200 250 l20 -12 M240 250 l20 -12 M280 250 l20 -12"/>`,
  // piastrelle e mensola con vetreria
  laboratorio: `
    <path d="M0 160 H300 M0 200 H300 M0 240 H300 M40 160 V262 M100 160 V262 M160 160 V262 M220 160 V262 M280 160 V262"/>
    <path d="M30 96 H270"/>
    <path d="M60 96 V70 q0 -8 8 -8 q8 0 8 8 V96 M120 96 l-14 -30 h28 z M120 66 v-14 M190 96 V58 h14 V96 M240 96 q-14 0 -14 -16 q0 -14 14 -16 V48 h6 v16 q14 2 14 16 q0 16 -14 16 z"/>`,
  // lavagna con un grafico e finestra
  riunione: `
    <rect x="30" y="44" width="130" height="86" rx="3"/>
    <path d="M44 116 l26 -22 l22 12 l30 -36 l24 14"/>
    <path d="M90 130 v18 M70 148 h40"/>
    <rect x="200" y="40" width="70" height="90" rx="3"/><path d="M235 40 V130 M200 85 H270"/>`,
};
