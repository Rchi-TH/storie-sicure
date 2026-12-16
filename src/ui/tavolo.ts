// Il "tavolo da gioco": titolo, striscia di vignette illustrate, mazzo di carte e finale.
// Ogni volta che il giocatore sposta una carta, ricalcoliamo la storia col motore
// e ridisegniamo: le vignette reagiscono subito a ciò che c'è prima di loro.

import { valutaStoria } from '../engine/motore';
import type { Carta, RisultatoStoria, Scenario } from '../engine/tipi';
import { DEFINIZIONI_GLOBALI } from '../disegni/kit';
import { disegnaCarta, disegnaVignetta, disegnaVignettaVuota } from '../disegni/scena';
import { attivaTrascinamento, type Destinazione } from './trascina';

const BASE = import.meta.env.BASE_URL;

/** Descrizione a parole dell'esito, per il lettore di schermo. */
const ESITO_A_PAROLE = {
  ok: 'tutto bene',
  quasi: 'per poco, quasi-incidente',
  infortunio: 'infortunio',
  neutro: '',
} as const;

const ICONE_FINALE = {
  sicura: '✅',
  quasi: '⚠️',
  infortunio: '❌',
  incompleta: '📋',
} as const;

export function montaTavolo(radice: HTMLElement, scenario: Scenario): void {
  // La sequenza è l'unica cosa che cambia: per ogni vignetta l'id della carta, o null.
  let sequenza: (string | null)[] = Array(scenario.vignette).fill(null);
  // Cosa mostrava ogni vignetta l'ultima volta: serve per animare solo quelle che cambiano.
  let firmePrecedenti: string[] = [];

  radice.innerHTML = `
    ${DEFINIZIONI_GLOBALI}
    <main class="tavolo">
      <header class="intestazione">
        <h1>
          <svg class="portablocco" viewBox="0 0 42 48" aria-hidden="true">
            <rect x="3" y="6" width="36" height="40" rx="5" fill="#f7ecd6" stroke="#6e4b4f" stroke-width="3"/>
            <rect x="13" y="2" width="16" height="9" rx="3" fill="#c99a6a" stroke="#6e4b4f" stroke-width="3"/>
            <rect x="11" y="20" width="20" height="18" rx="3" fill="none" stroke="#6e4b4f" stroke-width="3"/>
          </svg>
          <span>${esc(scenario.obiettivo)}</span>
        </h1>
      </header>

      <section class="striscia" aria-label="Le vignette della storia"
               style="--colonne:${scenario.vignette}"></section>

      <section class="mazzo-zona" aria-label="Le tue carte">
        <div class="mazzo" data-mazzo></div>
      </section>

      <section class="finale" aria-live="polite"></section>

      <footer class="piede">
        Questo gioco è uno strumento di sensibilizzazione e non sostituisce
        la formazione obbligatoria sulla sicurezza sul lavoro.
      </footer>
    </main>
  `;

  const striscia = radice.querySelector<HTMLElement>('.striscia')!;
  const mazzo = radice.querySelector<HTMLElement>('.mazzo')!;
  const finale = radice.querySelector<HTMLElement>('.finale')!;

  // Il pulsante "Ricomincia" viene ridisegnato spesso: lo ascoltiamo con la delega.
  finale.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-azione="ricomincia"]')) {
      sequenza = Array(scenario.vignette).fill(null);
      disegna();
    }
  });

  attivaTrascinamento(radice, {
    suRilascio: (id, destinazione) => sposta(id, destinazione),
    suTocco: (id) => {
      if (sequenza.includes(id)) {
        sposta(id, { tipo: 'mazzo' }); // toccata in una vignetta → torna nel mazzo
      } else {
        const libera = sequenza.indexOf(null);
        if (libera >= 0) sposta(id, { tipo: 'vignetta', indice: libera });
      }
    },
  });

  disegna();

  /** Sposta una carta e ridisegna. Se la vignetta è occupata, le due carte si scambiano. */
  function sposta(id: string, destinazione: Destinazione): void {
    if (!destinazione) return; // lasciata nel vuoto: la carta torna dov'era
    const da = sequenza.indexOf(id);

    if (destinazione.tipo === 'mazzo') {
      if (da >= 0) sequenza[da] = null;
    } else {
      const a = destinazione.indice;
      const occupante = sequenza[a];
      sequenza[a] = id;
      // Se la carta veniva da un'altra vignetta, l'eventuale occupante prende il suo posto.
      // Se veniva dal mazzo, l'occupante torna nel mazzo da solo (non è più nella sequenza).
      if (da >= 0 && da !== a) sequenza[da] = occupante;
    }
    disegna();
  }

  function disegna(): void {
    const storia = valutaStoria(scenario, sequenza);
    disegnaVignette(storia);
    disegnaMazzo();
    disegnaFinale(storia);
  }

  function disegnaVignette(storia: RisultatoStoria): void {
    // La "firma" riassume cosa mostra una vignetta: se cambia, la animiamo.
    const firme = storia.vignette.map((v) =>
      v.carta ? `${v.carta.id}|${v.testo}|${JSON.stringify(v.statoDopo)}` : '',
    );

    striscia.innerHTML = storia.vignette
      .map((v, i) => {
        if (!v.carta) {
          return `
            <div class="vignetta vuota" data-vignetta="${i}" aria-label="Vignetta ${i + 1}, vuota">
              ${disegnaVignettaVuota(i + 1)}
            </div>`;
        }
        const nuova = firme[i] !== firmePrecedenti[i];
        const descrizione = `Vignetta ${i + 1}: ${v.testo}${ESITO_A_PAROLE[v.esito] ? ` (${ESITO_A_PAROLE[v.esito]})` : ''}`;
        return `
          <div class="vignetta piena esito-${v.esito} ${nuova ? 'nuova' : ''}" data-vignetta="${i}">
            <div class="scena" data-carta="${esc(v.carta.id)}" tabindex="0" role="button"
                 aria-label="${esc(descrizione)}. Tocca per rimettere la carta nel mazzo."
                 title="${esc(v.testo)}">
              ${disegnaVignetta({
                id: `v${i}`,
                scena: v.scena,
                immagine: v.immagine,
                esito: v.esito,
                stato: v.statoDopo,
                personaggi: scenario.personaggi,
                baseUrl: BASE,
              })}
            </div>
          </div>`;
      })
      .join('');

    firmePrecedenti = firme;
  }

  function disegnaMazzo(): void {
    mazzo.innerHTML = scenario.carte
      .map((c) => htmlCarta(c, sequenza.includes(c.id)))
      .join('');
  }

  function disegnaFinale(storia: RisultatoStoria): void {
    if (!storia.completa || !storia.finale) {
      finale.className = 'finale in-attesa';
      finale.innerHTML = '';
      return;
    }

    const { esito, titolo, feedback } = storia.finale;
    // Le lezioni delle vignette andate male (o "troppo tardi"), senza doppioni.
    const lezioni = [
      ...new Set(
        storia.vignette.filter((v) => v.lezione && v.esito !== 'ok').map((v) => v.lezione!),
      ),
    ];

    finale.className = `finale esito-${esito}`;
    finale.innerHTML = `
      <h2>${ICONE_FINALE[esito]} ${esc(titolo)}</h2>
      <p>${esc(feedback)}</p>
      ${
        lezioni.length
          ? `<h3>Cosa possiamo imparare</h3><ul>${lezioni.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
          : ''
      }
      <button type="button" class="pulsante" data-azione="ricomincia">Ricomincia</button>
    `;
  }

  /**
   * Una carta del mazzo. Le carte usate restano al loro posto ma sbiadite e non si possono prendere:
   * così il mazzo non "salta" e si vede subito cosa resta.
   */
  function htmlCarta(carta: Carta, usata: boolean): string {
    const disegno = disegnaCarta(carta.aspetto, scenario.personaggi, BASE, carta.id);
    if (usata) {
      return `
        <div class="carta usata" aria-hidden="true">
          ${disegno}
          <span class="etichetta">${esc(carta.etichetta)}</span>
        </div>`;
    }
    return `
      <div class="carta tipo-${carta.tipo}" data-carta="${esc(carta.id)}" tabindex="0" role="button"
           aria-label="Carta: ${esc(carta.titolo)}">
        ${disegno}
        <span class="etichetta">${esc(carta.etichetta)}</span>
      </div>`;
  }
}

/**
 * Evita che un testo dello scenario venga interpretato come HTML.
 * Importante perché i file JSON li modificheranno le aziende.
 */
function esc(testo: string): string {
  return testo
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
