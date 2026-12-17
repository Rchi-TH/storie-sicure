// Schermata iniziale: titolo del gioco e livelli divisi per sezione (Sicurezza, Comportamenti).
// Ogni livello mostra un'anteprima illustrata, l'obiettivo e i finali già scoperti.

import { valutaStoria } from '../engine/motore';
import { leggiProgressi } from '../engine/progressi';
import type { Indice } from '../engine/indice';
import type { Scenario } from '../engine/tipi';
import { DEFINIZIONI_GLOBALI } from '../disegni/kit';
import { casella, pallino } from '../disegni/premi';
import { disegnaVignetta } from '../disegni/scena';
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
    <main class="menu">
      <header class="menu-testata">
        <h1>${esc(indice.titolo)}</h1>
        <p>${esc(indice.sottotitolo)}</p>
      </header>
      ${indice.sezioni
        .map(
          (sezione) => `
        <section class="sezione" aria-labelledby="sez-${esc(sezione.id)}">
          <h2 id="sez-${esc(sezione.id)}">${esc(sezione.titolo)}</h2>
          <p class="sezione-descrizione">${esc(sezione.descrizione)}</p>
          <div class="griglia-livelli">
            ${sezione.livelli.map((id) => schedaLivello(id, scenari.get(id), errori.get(id))).join('')}
          </div>
        </section>`,
        )
        .join('')}
      <footer class="piede">
        <p>Questo gioco è uno strumento di sensibilizzazione e non sostituisce
        la formazione obbligatoria sulla sicurezza sul lavoro.</p>
      </footer>
    </main>`;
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
  const varianti = scenario.regoleEsito.filter((r) => r !== principale);
  const scoperti = scenario.regoleEsito.filter((r) => progressi.finali.includes(r.id)).length;

  return `
    <a class="scheda-livello" href="#/livello/${encodeURIComponent(scenario.id)}">
      <div class="anteprima">${anteprima(scenario)}</div>
      <div class="scheda-testo">
        <p class="ambiente">${esc(nomeAmbiente(scenario.ambientazione))}</p>
        <h3>${esc(scenario.titolo)}</h3>
        <p class="scheda-obiettivo">${casella(fatto)}<span>${esc(scenario.obiettivo)}</span></p>
        <p class="scheda-finali" aria-label="Finali scoperti: ${scoperti} su ${scenario.regoleEsito.length}">
          ${varianti.map((r) => pallino(r.esito, progressi.finali.includes(r.id))).join('')}
          <span>${scoperti} su ${scenario.regoleEsito.length} finali</span>
        </p>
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
