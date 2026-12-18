// Menu dei livelli (#/livelli): titolo, sezioni (Sicurezza, Comportamenti) e schede dei livelli.
// Ogni scheda mostra l'anteprima illustrata (dal kit, invariata), l'obiettivo e il filo-progresso.

import { valutaStoria } from '../engine/motore';
import { leggiProgressi } from '../engine/progressi';
import type { Indice } from '../engine/indice';
import type { Scenario } from '../engine/tipi';
import { DEFINIZIONI_GLOBALI, persona } from '../disegni/kit';
import { disegnaVignetta } from '../disegni/scena';
import { intestazione, piede } from './cornice';
import { filiDecorativi, filoProgresso, separatoreFilo } from './fili';
import { icona, iconaSezione } from './icone';
import { PAYOFF } from './marchio';
import { esc } from './testo';

const BASE = import.meta.env.BASE_URL;

/** Nomi leggibili degli ambienti. */
const NOMI_AMBIENTI: Record<string, string> = {
  magazzino: 'Magazzino',
  cantiere: 'Cantiere',
  ufficio: 'Ufficio',
  officina: 'Officina',
  laboratorio: 'Laboratorio',
  riunione: 'Team',
};

export function nomeAmbiente(ambiente: string): string {
  return NOMI_AMBIENTI[ambiente] ?? ambiente;
}

/** Colore del separatore a filo per ogni sezione, a rotazione. */
const COLORI_SEZIONE = ['amber', 'sage', 'terracotta'] as const;

/**
 * @param scenari i livelli caricati, per id (quelli che non si sono caricati mancano)
 * @param errori messaggi per i livelli che non si sono caricati
 */
export function montaMenu(
  radice: HTMLElement,
  indice: Indice,
  scenari: Map<string, Scenario>,
  errori: Map<string, string>,
): void {
  radice.innerHTML = `
    ${DEFINIZIONI_GLOBALI}
    ${intestazione()}
    <main class="menu">
      <header class="menu-testata">
        ${filiDecorativi('', 'scuro')}
        <div class="menu-testata-testo">
          <h1>Scegli una storia</h1>
          <p>${esc(PAYOFF)}</p>
        </div>
        ${personaggiTestata(indice, scenari)}
      </header>
      ${indice.sezioni
        .map(
          (sezione, i) => `
        <section class="sezione" aria-labelledby="sez-${esc(sezione.id)}">
          <h2 id="sez-${esc(sezione.id)}">${icona(iconaSezione(sezione.id), 'icona icona-sezione')}${esc(sezione.titolo)}</h2>
          ${separatoreFilo(COLORI_SEZIONE[i % COLORI_SEZIONE.length])}
          <p class="sezione-descrizione">${esc(sezione.descrizione)}</p>
          <div class="griglia-livelli">
            ${sezione.livelli.map((id) => schedaLivello(id, scenari.get(id), errori.get(id))).join('')}
          </div>
        </section>`,
        )
        .join('')}
    </main>
    ${piede()}`;
}

/**
 * Due personaggi del primo livello del menu, in piedi nella testata (come i lavoratori del banner della board).
 * Disegnati con il kit, senza modificarlo. Se il livello non c'è, la testata resta senza personaggi.
 */
function personaggiTestata(indice: Indice, scenari: Map<string, Scenario>): string {
  const primo = scenari.get(indice.sezioni[0]?.livelli[0] ?? '');
  const coppia = primo ? Object.values(primo.personaggi).slice(0, 2) : [];
  if (coppia.length < 2) return '';
  return `
    <svg class="menu-testata-persone" viewBox="0 0 240 200" aria-hidden="true" focusable="false">
      ${persona(coppia[0], { x: 78, y: 196, scala: 0.92, dpi: true, posa: 'su', espressione: 'felice' })}
      ${persona(coppia[1], { x: 168, y: 196, scala: 0.92, dpi: true, verso: 'sx', espressione: 'contento' })}
    </svg>`;
}

function schedaLivello(id: string, scenario: Scenario | undefined, errore: string | undefined): string {
  if (!scenario) {
    return `
      <div class="scheda-livello guasta">
        <p><strong>${esc(id)}</strong></p>
        <p>${esc(errore ?? 'Livello non disponibile.')}</p>
      </div>`;
  }
  const progressi = leggiProgressi(scenario.id);
  const principale = scenario.regoleEsito.find((r) => r.esito === 'sicura');
  const fatto = !!principale && progressi.finali.includes(principale.id);
  const scoperti = scenario.regoleEsito.filter((r) => progressi.finali.includes(r.id)).length;

  return `
    <a class="scheda-livello" href="#/livello/${encodeURIComponent(scenario.id)}">
      <div class="anteprima">${anteprima(scenario)}</div>
      <div class="scheda-testo">
        <p class="etichetta-maiuscola">${esc(nomeAmbiente(scenario.ambientazione))}</p>
        <h3>${esc(scenario.titolo)}</h3>
        <p class="scheda-obiettivo">${esc(scenario.obiettivo)}</p>
        ${fatto ? '<p class="stato-fatto">✓ Storia sicura trovata</p>' : ''}
        ${filoProgresso(scoperti, scenario.regoleEsito.length)}
      </div>
    </a>`;
}

/** Anteprima: la prima vignetta della storia migliore, così com'è disegnata nel gioco. */
function anteprima(scenario: Scenario): string {
  const prima = scenario.soluzioneMigliore[0] ?? scenario.carte[0]?.id;
  if (!prima) return '';
  const sequenza: (string | null)[] = [prima, ...Array(scenario.vignette - 1).fill(null)];
  const v = valutaStoria(scenario, sequenza).vignette[0];
  return disegnaVignetta({
    id: `anteprima-${scenario.id}`,
    ambiente: scenario.ambientazione,
    scena: v.scena,
    immagine: v.immagine,
    esito: 'neutro',
    stato: v.statoDopo,
    personaggi: scenario.personaggi,
    baseUrl: BASE,
  });
}
