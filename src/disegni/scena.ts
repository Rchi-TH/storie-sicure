// Trasforma la descrizione di una scena (dal JSON) in un disegno SVG.
// Gestisce anche il "doppio binario": se c'è un'immagine, si usa quella.

import { condizioneVera } from '../engine/motore';
import type {
  AspettoCarta,
  ElementoScena,
  EsitoVignetta,
  Personaggio,
  Scena,
  Stato,
} from '../engine/tipi';
import {
  ambulanza,
  ancoraggio,
  bancone,
  caffe,
  cappa,
  cavi,
  documento,
  finestra,
  flacone,
  fune,
  macchina,
  parapetto,
  portatile,
  postazione,
  sezionatore,
  tavolo,
  tetto,
  uscita,
  vento,
} from './oggetti';
import { sfondo } from './sfondi';
import {
  SIMBOLI,
  COLORI,
  INK,
  botta,
  camion,
  carrello,
  cartello,
  fumetto,
  pallet,
  persona,
  scatola,
  segni,
  testa,
  transenna,
} from './kit';

/** Colore di sfondo della vignetta in base all'esito. */
const COLORE_ESITO: Record<EsitoVignetta, string> = {
  ok: '#d8e7d6',
  quasi: '#f5e3b5',
  infortunio: '#f3d1c6',
  neutro: '#efdcc0',
};

/** Contorno irregolare della vignetta: sembra disegnato a mano. */
const CORNICE = 'M8 7 Q150 3 293 8 Q297 165 292 323 Q150 327 7 322 Q3 165 8 7Z';

/** Personaggio di riserva, se il JSON cita qualcuno che non esiste. */
const SCONOSCIUTO: Personaggio = {
  pelle: '#e0b08c', capelli: 'corti', coloreCapelli: '#5a4646', maglia: '#b7a99a', pantaloni: '#6d5a5a',
};

interface ContestoDisegno {
  personaggi: Record<string, Personaggio>;
  stato: Stato;
}

/**
 * Disegna una vignetta piena.
 * @param id identificativo unico (serve per i motivi SVG interni)
 * @param baseUrl prefisso dei percorsi delle immagini (import.meta.env.BASE_URL)
 */
export function disegnaVignetta(opzioni: {
  id: string;
  /** Ambiente del livello: decide lo sfondo se la scena non ne indica uno. */
  ambiente: string;
  scena?: Scena;
  immagine?: string;
  esito: EsitoVignetta;
  stato: Stato;
  personaggi: Record<string, Personaggio>;
  baseUrl: string;
}): string {
  const { id, scena, immagine, esito } = opzioni;

  // Binario 1: illustrazione vera (jpg/png/webp). Ha la precedenza.
  if (immagine) {
    // L'immagine sta dentro l'SVG: così viene ritagliata dalla cornice a qualunque dimensione.
    // "slice" = riempie tutta la vignetta, tagliando i bordi se le proporzioni non coincidono.
    return `
    <svg viewBox="0 0 300 330" aria-hidden="true">
      <clipPath id="taglio-${id}"><path d="${CORNICE}"/></clipPath>
      <rect width="300" height="330" fill="${COLORE_ESITO[esito]}" clip-path="url(#taglio-${id})"/>
      <image class="illustrazione" href="${attr(opzioni.baseUrl + immagine)}" width="300" height="330"
             preserveAspectRatio="xMidYMid slice" clip-path="url(#taglio-${id})"/>
      <path d="${CORNICE}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${timbro(esito)}
    </svg>`;
  }

  // Binario 2: composizione con il kit.
  const ctx: ContestoDisegno = { personaggi: opzioni.personaggi, stato: opzioni.stato };
  const colore = scena?.colore ?? COLORE_ESITO[esito];
  const pezzi = (scena?.elementi ?? [])
    .filter((el) => !el.se || condizioneVera(el.se, ctx.stato))
    .map((el, i) => `<g class="pezzo" style="--ritardo:${i * 90}ms">${disegnaElemento(el, ctx)}</g>`)
    .join('');

  return `
  <svg viewBox="0 0 300 330" aria-hidden="true">
    <clipPath id="taglio-${id}"><path d="${CORNICE}"/></clipPath>
    <g clip-path="url(#taglio-${id})">
      ${sfondo(scena?.sfondo ?? opzioni.ambiente, colore, id)}
      ${pezzi}
    </g>
    <path d="${CORNICE}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    ${timbro(esito)}
  </svg>`;
}

/** Vignetta ancora vuota: cornice tratteggiata. */
export function disegnaVignettaVuota(numero: number): string {
  return `
  <svg viewBox="0 0 300 330" aria-hidden="true">
    <path d="${CORNICE}" fill="rgba(255,250,240,0.35)" stroke="${INK}" stroke-width="4"
          stroke-dasharray="14 10" stroke-linejoin="round" opacity="0.55"/>
    <text x="150" y="180" text-anchor="middle" font-size="64" fill="${INK}" opacity="0.18"
          font-family="Bitter, Georgia, serif" font-weight="600">${numero}</text>
  </svg>`;
}

function disegnaElemento(el: ElementoScena, ctx: ContestoDisegno): string {
  const x = el.x ?? 150;
  const y = el.y ?? 292;
  switch (el.pezzo) {
    case 'persona': {
      const p = ctx.personaggi[el.chi ?? ''] ?? SCONOSCIUTO;
      return persona(p, {
        x, y, scala: el.scala, verso: el.verso, posa: el.posa, espressione: el.espressione,
        dpi: haDpi(el, p, ctx.stato),
        curvo: el.curvo, rotazione: el.rotazione, imbracatura: el.imbracatura,
      });
    }
    case 'carrello': {
      let autista = '';
      if (el.chi) {
        const p = ctx.personaggi[el.chi] ?? SCONOSCIUTO;
        // la testa di chi guida, rimpicciolita, dentro il tettuccio
        autista = `<g transform="translate(0,-96) scale(0.6)">${testa(p, {
          cx: 0, cy: 0, espressione: el.espressione ?? 'contento', casco: haDpi(el, p, ctx.stato),
        })}</g>`;
      }
      return carrello(x, y, el.carico ?? false, el.inclinato ?? false, autista);
    }
    case 'camion':
      return camion(x, y);
    case 'pallet':
      return pallet(x, y);
    case 'scatola':
      return scatola(x, y);
    case 'transenna':
      return transenna(x, el.x2 ?? x + 120, y);
    case 'cartello':
      return cartello(x, y, el.scala ?? 1);
    case 'fumetto':
      return fumetto(x, y, el.simbolo ?? 'dubbio');
    case 'segni':
      return segni(x, y, el.simbolo ?? 'gioia');
    case 'botta':
      return botta(x, y);
    // --- cantiere ---
    case 'tetto':
      return tetto(x, el.x2 ?? 300, y);
    case 'parapetto':
      return parapetto(x, el.x2 ?? x + 136, y);
    case 'ancoraggio':
      return ancoraggio(x, y);
    case 'fune':
      return fune(x, y, el.x2 ?? x + 60, el.y2 ?? y, el.tesa ?? false);
    case 'vento':
      return vento(x, y);
    case 'ambulanza':
      return ambulanza(x, y, el.scala ?? 1);
    // --- ufficio ---
    case 'postazione':
      return postazione(x, y, el.regolata ?? false);
    case 'finestra':
      return finestra(x, y, el.bagliore ?? false);
    case 'cavi':
      return cavi(x, el.x2 ?? x + 120, y, el.ordinati ?? false);
    case 'uscita':
      return uscita(x, y, el.ingombra ?? false);
    // --- officina ---
    case 'macchina':
      return macchina(x, y, el.protezione ?? true, el.accesa ?? false);
    case 'sezionatore':
      return sezionatore(x, y, el.bloccato ?? false);
    // --- laboratorio ---
    case 'bancone':
      return bancone(x, el.x2 ?? x + 160, y);
    case 'flacone':
      return flacone(x, y, el.etichetta ?? true, el.tinta, (el.scala ?? 1) > 1);
    case 'cappa':
      return cappa(x, y, el.accesa ?? false);
    case 'caffe':
      return caffe(x, y);
    // --- riunione ---
    case 'tavolo':
      return tavolo(x, el.x2 ?? x + 160, y);
    case 'documento':
      return documento(x, y);
    case 'portatile':
      return portatile(x, y);
    default:
      return '';
  }
}

/** Il personaggio indossa i DPI? Prima la scena, poi le regole del personaggio. */
function haDpi(el: ElementoScena, p: Personaggio, stato: Stato): boolean {
  if (el.dpi !== undefined) return el.dpi;
  if (p.dpiSempre) return true;
  if (p.dpiFlag) return stato[p.dpiFlag] ?? false;
  return false;
}

/** Timbro nell'angolo che riassume l'esito senza parole. */
function timbro(esito: EsitoVignetta): string {
  if (esito === 'neutro') return '';
  const simbolo = {
    ok: `<circle r="17" fill="${COLORI.verde}" stroke="${INK}" stroke-width="3.5"/><path d="M-8 0 l6 6 l11 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    quasi: `<path d="M0 -19 L19 15 H-19 Z" fill="${COLORI.casco}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 -7 V4" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/><circle cx="0" cy="10" r="2.6" fill="${INK}"/>`,
    infortunio: `<circle r="17" fill="${COLORI.rosso}" stroke="${INK}" stroke-width="3.5"/><path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  }[esito];
  // Il gruppo esterno posiziona, quello interno si anima: un'animazione CSS sostituirebbe
  // l'attributo transform e sposterebbe il timbro nell'angolo sbagliato.
  return `<g transform="translate(36,38) rotate(-8)"><g class="timbro">${simbolo}</g></g>`;
}

// ---------------------------------------------------------------
//  Carte del mazzo
// ---------------------------------------------------------------

/** Disegno di una carta: badge (personaggio) o tessera (icona), oppure immagine. */
export function disegnaCarta(
  aspetto: AspettoCarta,
  personaggi: Record<string, Personaggio>,
  baseUrl: string,
  id: string,
): string {
  if (aspetto.immagine) {
    return `<img class="carta-immagine" src="${attr(baseUrl + aspetto.immagine)}" alt="" draggable="false">`;
  }
  if (aspetto.forma === 'badge') {
    const p = personaggi[aspetto.chi ?? ''] ?? SCONOSCIUTO;
    // Nel ritratto, chi indossa sempre i DPI li mostra secondo il tipo di lavoro.
    const tipo = p.dpiTipo ?? 'cantiere';
    const conDpi = !!p.dpiSempre;
    const colorePetto = !conDpi ? p.maglia : tipo === 'cantiere' ? COLORI.altaVis : tipo === 'laboratorio' ? '#f7f4ee' : p.maglia;
    const ritratto =
      testa(p, {
        cx: 0, cy: -20, espressione: 'contento',
        casco: conDpi && tipo === 'cantiere',
        occhiali: conDpi && tipo !== 'cantiere',
      }) +
      `<path d="M-30 30 Q-30 14 0 14 Q30 14 30 30" fill="${colorePetto}" stroke="${INK}" stroke-width="4"/>`;
    const extra = aspetto.icona ? `<g transform="translate(92,96) scale(0.8)">${iconaPiccola(aspetto.icona)}</g>` : '';
    return `
    <svg viewBox="0 0 118 130" aria-hidden="true">
      <ellipse cx="59" cy="124" rx="38" ry="5" fill="${INK}" opacity="0.15"/>
      <path d="M44 0 L52 18 M74 0 L66 18" stroke="${COLORI.rosso}" stroke-width="6"/>
      <rect x="16" y="14" width="86" height="104" rx="12" fill="${COLORI.crema}" stroke="${INK}" stroke-width="4"/>
      <rect x="47" y="20" width="24" height="7" rx="3.5" fill="${COLORI.pergamena}" stroke="${INK}" stroke-width="2.5"/>
      <clipPath id="foto-${id}"><rect x="26" y="34" width="66" height="60" rx="6"/></clipPath>
      <rect x="26" y="34" width="66" height="60" rx="6" fill="#dfe4ec"/>
      <g clip-path="url(#foto-${id})"><g transform="translate(59,82) scale(0.7)">${ritratto}</g></g>
      <rect x="26" y="34" width="66" height="60" rx="6" fill="none" stroke="${INK}" stroke-width="3"/>
      <rect x="26" y="100" width="66" height="9" rx="4" fill="${p.maglia}" stroke="${INK}" stroke-width="2.5"/>
      ${extra}
    </svg>`;
  }
  return `
  <svg viewBox="0 0 118 130" aria-hidden="true">
    <ellipse cx="59" cy="124" rx="44" ry="5" fill="${INK}" opacity="0.15"/>
    <rect x="6" y="8" width="106" height="106" rx="16" fill="#f6e3c8" stroke="${INK}" stroke-width="4"/>
    <rect x="14" y="16" width="90" height="90" rx="10" fill="none" stroke="${INK}" stroke-width="2" opacity="0.35"/>
    <g transform="translate(59,61)">${iconaTessera(aspetto.icona ?? '')}</g>
  </svg>`;
}

/**
 * Icone grandi per le tessere. Si può usare:
 * - un'icona disegnata apposta (dpi, transenna, carrello, scatola, orologio, parapetto, imbracatura,
 *   tetto, postazione, finestra, uscita, sezionatore, macchina, occhiali, sensore, cappa, flacone, etichetta, documento, caffe, portatile);
 * - oppure il nome di un simbolo dei fumetti (telefono, email, tempesta, bilancia, euro, ascolto…).
 */
function iconaTessera(nome: string): string {
  switch (nome) {
    case 'dpi':
      return `<g transform="translate(0,6) scale(0.62)">
        <path d="M-34 44 Q-38 -18 0 -20 Q38 -18 34 44 Z" fill="${COLORI.altaVis}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M-34 10 H34 M-35 26 H35" stroke="${COLORI.bianco}" stroke-width="7"/>
        <path d="M-12 -20 L0 8 L12 -20" fill="${COLORI.pergamena}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-40 -32 Q-40 -72 0 -72 Q40 -72 40 -32 Z" transform="translate(0,-12) scale(0.8)" fill="${COLORI.casco}" stroke="${INK}" stroke-width="6"/>
        <path d="M-40 -38 H40" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`;
    case 'transenna':
      return `<g transform="translate(-36,40)">${transenna(0, 72, 0)}</g>`;
    case 'carrello':
      return `<g transform="translate(6,36) scale(0.34)">${carrello(40, 0, true, false)}</g>`;
    case 'scatola':
      return `<g transform="translate(-28,30)">${scatola(0, 0, 56, 46)}</g>
        <circle cx="-30" cy="0" r="8" fill="#9c6440" stroke="${INK}" stroke-width="3"/>
        <circle cx="30" cy="0" r="8" fill="#9c6440" stroke="${INK}" stroke-width="3"/>
        <path d="M-22 -26 l-6 -8 M22 -26 l6 -8 M0 -30 v-10" stroke="${COLORI.rosso}" stroke-width="4" stroke-linecap="round"/>`;
    case 'orologio':
      return `<g transform="scale(1.5)">${iconaPiccola('orologio')}</g>`;
    case 'parapetto':
      return `<g transform="translate(-40,36)">${parapetto(4, 76, 0)}</g>`;
    case 'imbracatura':
      return `<g transform="scale(0.9)">
        <path d="M-22 -36 L16 30 M22 -36 L-16 30" stroke="#b5452f" stroke-width="9" stroke-linecap="round"/>
        <path d="M-30 18 H30" stroke="#b5452f" stroke-width="10" stroke-linecap="round"/>
        <circle cx="0" cy="-6" r="7" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3"/>
        <path d="M0 -13 V-40" stroke="#d98b3a" stroke-width="5"/><circle cx="0" cy="-44" r="6" fill="none" stroke="${INK}" stroke-width="4"/></g>`;
    case 'tetto':
      // tetto con un martello
      return `<g transform="translate(-36,-14) scale(0.42)">${tetto(0, 150, 40).replace(/height="400"/, 'height="80"')}</g>
        <g transform="translate(14,-18) rotate(-35)">
          <rect x="-4" y="-6" width="8" height="46" rx="3" fill="${COLORI.legno}" stroke="${INK}" stroke-width="3.5"/>
          <rect x="-16" y="-18" width="32" height="14" rx="3" fill="${COLORI.metallo}" stroke="${INK}" stroke-width="3.5"/>
        </g>`;
    case 'vento':
      return `<g transform="translate(8,0) scale(0.62)">${vento(0, 0)}</g>`;
    case 'postazione':
      return `<g transform="translate(18,40) scale(0.45)">${postazione(0, 0, true)}</g>`;
    case 'finestra':
      return `<g transform="translate(-34,-38) scale(0.7)">${finestra(0, 0, true)}</g>`;
    case 'uscita':
      return `<g transform="translate(0,44) scale(0.48)">${uscita(0, 0, false)}</g>`;
    case 'sezionatore':
      return `<g transform="translate(-6,22) scale(1.05)">${sezionatore(0, 0, true)}</g>`;
    case 'macchina':
      return `<g transform="translate(0,42) scale(0.36)">${macchina(0, 0, true, false)}</g>`;
    case 'occhiali':
      return `<g transform="scale(1.3)">
        <path d="M-30 -4 h-8 M30 -4 h8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <rect x="-30" y="-14" width="26" height="20" rx="8" fill="rgba(200,230,250,0.7)" stroke="${INK}" stroke-width="4"/>
        <rect x="4" y="-14" width="26" height="20" rx="8" fill="rgba(200,230,250,0.7)" stroke="${INK}" stroke-width="4"/>
        <path d="M-4 -6 h8" stroke="${INK}" stroke-width="4"/>
        <path d="M-26 14 q-4 14 8 16 h8 v-14 z M26 14 q4 14 -8 16 h-8 v-14 z" fill="#8a7a6a" stroke="${INK}" stroke-width="3"/></g>`;
    case 'sensore':
      return `<rect x="-26" y="-22" width="52" height="40" rx="6" fill="#c9cfc4" stroke="${INK}" stroke-width="4"/>
        <path d="M-14 -2 q7 -10 14 0 t14 0" fill="none" stroke="${INK}" stroke-width="3.5"/>
        <path d="M-30 -30 L30 26 M30 -30 L-30 26" stroke="${COLORI.rosso}" stroke-width="7" stroke-linecap="round"/>`;
    case 'cappa':
      return `<g transform="translate(0,52) scale(0.42)">${cappa(0, 0, true)}</g>`;
    case 'flacone':
      return `<g transform="translate(-12,34)">${flacone(0, 0, true, '#d6a46a')}</g>
        <g transform="translate(18,34) scale(0.8)">${flacone(0, 0, true)}</g>`;
    case 'etichetta':
      return `<g transform="translate(0,36) scale(1.2)">${flacone(0, 0, true, '#8fc0a8')}</g>
        <path d="M14 -24 l14 -10" stroke="${COLORI.verde}" stroke-width="5" stroke-linecap="round"/>`;
    case 'documento':
      return `<g transform="scale(1.2)">${documento(0, 0)}</g>`;
    case 'caffe':
      return `<g transform="translate(0,18) scale(1.8)">${caffe(0, 0)}</g>`;
    case 'portatile':
      return `<g transform="translate(0,22) scale(1.2)">${portatile(0, 0)}</g>`;
    default:
      // Qualunque simbolo dei fumetti, ingrandito.
      return SIMBOLI[nome] ? `<g transform="scale(1.7)">${SIMBOLI[nome]}</g>` : iconaPiccola('dubbio');
  }
}

/** Icone piccole (le stesse dei fumetti), con un dischetto di sfondo. */
function iconaPiccola(nome: string): string {
  const icone: Record<string, string> = {
    orologio: `<circle r="17" fill="${COLORI.crema}" stroke="${INK}" stroke-width="3.5"/><path d="M0 -10 V0 L8 5" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M-21 -14 l-6 -6 M21 -14 l6 -6" stroke="${COLORI.rosso}" stroke-width="3.5" stroke-linecap="round"/>`,
    dubbio: `<circle r="17" fill="${COLORI.crema}" stroke="${INK}" stroke-width="3.5"/><path d="M-6 -6 q0 -9 7 -9 q8 0 8 8 q0 5 -7 8 v4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="2" cy="12" r="2.6" fill="${INK}"/>`,
  };
  return icone[nome] ?? icone.dubbio;
}

/** Protegge i valori messi dentro gli attributi HTML (es. nomi dei file immagine). */
function attr(testo: string): string {
  return testo.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}
