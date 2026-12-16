// Il "tavolo da gioco": titolo, taccuino dei progressi, striscia di vignette illustrate,
// mazzo di carte, finale e festa quando si trova la storia sicura.
// Ogni volta che il giocatore sposta una carta, ricalcoliamo la storia col motore
// e ridisegniamo: le vignette reagiscono subito a ciò che c'è prima di loro.

import { valutaStoria } from '../engine/motore';
import {
  azzeraProgressi,
  calcolaStelle,
  leggiProgressi,
  progressiVuoti,
  salvaProgressi,
} from '../engine/progressi';
import type { Carta, RisultatoStoria, Scenario } from '../engine/tipi';
import { DEFINIZIONI_GLOBALI } from '../disegni/kit';
import { medaglione, scenaFesta, stella } from '../disegni/premi';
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
  // La sequenza è ciò che il giocatore compone: per ogni vignetta l'id della carta, o null.
  let sequenza: (string | null)[] = Array(scenario.vignette).fill(null);
  // Cosa mostrava ogni vignetta l'ultima volta: serve per animare solo quelle che cambiano.
  let firmePrecedenti: string[] = [];
  // Progressi salvati nel browser (tentativi, finali scoperti).
  let progressi = leggiProgressi(scenario.id);
  // Ultima storia completa contata come tentativo: la stessa storia non si conta due volte di fila.
  let ultimaStoriaContata: string | null = null;
  // Il finale appena scoperto per la prima volta (per mostrare "Nuovo finale!").
  let finaleNuovo: string | null = null;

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
        <div class="taccuino" aria-live="polite"></div>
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
    <div class="festa" hidden></div>
  `;

  const taccuino = radice.querySelector<HTMLElement>('.taccuino')!;
  const striscia = radice.querySelector<HTMLElement>('.striscia')!;
  const mazzo = radice.querySelector<HTMLElement>('.mazzo')!;
  const finale = radice.querySelector<HTMLElement>('.finale')!;
  const festa = radice.querySelector<HTMLElement>('.festa')!;

  // Pulsanti ridisegnati spesso: li ascoltiamo con la delega su tutta la radice.
  radice.addEventListener('click', (e) => {
    const azione = (e.target as Element).closest<HTMLElement>('[data-azione]')?.dataset.azione;
    if (azione === 'ricomincia') {
      sequenza = Array(scenario.vignette).fill(null);
      disegna();
    } else if (azione === 'chiudi-festa') {
      chiudiFesta();
    } else if (azione === 'azzera') {
      // Primo tocco: chiede conferma. Secondo tocco: azzera davvero.
      const pulsante = (e.target as Element).closest<HTMLElement>('[data-azione]')!;
      if (pulsante.dataset.conferma !== 'si') {
        pulsante.dataset.conferma = 'si';
        pulsante.textContent = 'Sicuro? Tocca di nuovo per cancellare tutto';
        return;
      }
      azzeraProgressi(scenario.id);
      progressi = progressiVuoti();
      ultimaStoriaContata = null;
      finaleNuovo = null;
      sequenza = Array(scenario.vignette).fill(null);
      chiudiFesta();
      disegna();
    }
  });

  // Clic sullo sfondo scuro o tasto Esc: chiude la festa.
  festa.addEventListener('click', (e) => {
    if (e.target === festa) chiudiFesta();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !festa.hidden) chiudiFesta();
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
    const appenaTrovataSicura = registraTentativo(storia);
    disegnaTaccuino();
    disegnaVignette(storia);
    disegnaMazzo();
    disegnaFinale(storia);
    // La festa parte dopo l'animazione delle vignette, così si vede la storia completarsi.
    if (appenaTrovataSicura) window.setTimeout(apriFesta, 1100);
  }

  /**
   * Se la storia è completa ed è diversa dall'ultima contata, è un nuovo tentativo.
   * @returns true se questo tentativo ha una storia sicura (per aprire la festa)
   */
  function registraTentativo(storia: RisultatoStoria): boolean {
    finaleNuovo = null;
    if (!storia.completa || !storia.finale) return false;

    const chiave = sequenza.join('|');
    if (chiave === ultimaStoriaContata) return false;
    ultimaStoriaContata = chiave;

    progressi.tentativi += 1;
    const { id, esito } = storia.finale;
    if (!progressi.finali.includes(id)) {
      progressi.finali.push(id);
      finaleNuovo = id;
    }
    if (esito === 'sicura' && progressi.sicuraAlTentativo === null) {
      progressi.sicuraAlTentativo = progressi.tentativi;
    }
    salvaProgressi(scenario.id, progressi);
    return esito === 'sicura';
  }

  /** Riga sotto il titolo: stelle, tentativi, finali scoperti. */
  function disegnaTaccuino(): void {
    const stelle = calcolaStelle(scenario, progressi);
    const quante = stelle.filter(Boolean).length;
    const medaglioni = scenario.regoleEsito
      .map((r) => {
        const scoperto = progressi.finali.includes(r.id);
        return `<span class="medaglione ${r.id === finaleNuovo ? 'appena' : ''}"
                      title="${scoperto ? esc(r.titolo) : 'Finale da scoprire'}">${medaglione(r.esito, scoperto)}</span>`;
      })
      .join('');
    taccuino.innerHTML = `
      <span class="gruppo" title="Stelle: ${quante} su 3" aria-label="Stelle: ${quante} su 3">
        ${stelle.map((s) => stella(s, 30)).join('')}
      </span>
      <span class="gruppo tentativi">Tentativi: <strong>${progressi.tentativi}</strong></span>
      <span class="gruppo" aria-label="Finali scoperti: ${progressi.finali.length} su ${scenario.regoleEsito.length}">
        <span class="etichetta-taccuino">Finali</span> ${medaglioni}
      </span>`;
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
    mazzo.innerHTML = scenario.carte.map((c) => htmlCarta(c, sequenza.includes(c.id))).join('');
  }

  function disegnaFinale(storia: RisultatoStoria): void {
    if (!storia.completa || !storia.finale) {
      finale.className = 'finale in-attesa';
      finale.innerHTML = '';
      return;
    }

    const { id, esito, titolo, feedback } = storia.finale;
    // Le lezioni delle vignette andate male (o "troppo tardi"), senza doppioni.
    const lezioni = [
      ...new Set(
        storia.vignette.filter((v) => v.lezione && v.esito !== 'ok').map((v) => v.lezione!),
      ),
    ];
    const daScoprire = scenario.regoleEsito.length - progressi.finali.length;

    finale.className = `finale esito-${esito}`;
    finale.innerHTML = `
      ${id === finaleNuovo ? '<p class="nastro">Nuovo finale scoperto!</p>' : ''}
      <h2>${ICONE_FINALE[esito]} ${esc(titolo)}</h2>
      <p>${esc(feedback)}</p>
      ${
        lezioni.length
          ? `<h3>Cosa possiamo imparare</h3><ul>${lezioni.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
          : ''
      }
      ${
        esito !== 'sicura'
          ? '<p class="suggerimento">Sposta le carte e riprova: le vignette cambiano subito.</p>'
          : daScoprire > 0
            ? `<p class="suggerimento">Ti mancano ${daScoprire} ${daScoprire === 1 ? 'finale' : 'finali'} da scoprire: cosa succede se cambi l'ordine?</p>`
            : ''
      }
      <button type="button" class="pulsante" data-azione="ricomincia">Svuota le vignette</button>
    `;
  }

  /** Finestra di festa con la scena illustrata e le stelle guadagnate. */
  function apriFesta(): void {
    const stelle = calcolaStelle(scenario, progressi);
    const totFinali = scenario.regoleEsito.length;
    const spiegazioni = [
      'Hai trovato la storia sicura',
      `Trovata entro ${scenario.stelle.tentativiMax} tentativi (ce ne sono voluti ${progressi.sicuraAlTentativo})`,
      `Tutti i finali scoperti (${progressi.finali.length} su ${totFinali})`,
    ];
    const finaleSicuro = scenario.regoleEsito.find((r) => r.esito === 'sicura')!;

    festa.innerHTML = `
      <div class="festa-finestra" role="dialog" aria-modal="true" aria-labelledby="festa-titolo">
        <h2 id="festa-titolo">${esc(finaleSicuro.titolo)}</h2>
        ${scenaFesta(scenario.personaggi)}
        <ul class="festa-stelle">
          ${stelle
            .map(
              (s, i) => `
            <li class="${s ? 'presa' : 'mancante'}" style="--i:${i}">
              ${stella(s, 52)}
              <span>${esc(spiegazioni[i])}</span>
            </li>`,
            )
            .join('')}
        </ul>
        <p class="festa-messaggio">${esc(finaleSicuro.feedback)}</p>
        <div class="festa-pulsanti">
          <button type="button" class="pulsante principale" data-azione="chiudi-festa">
            ${stelle[2] ? 'Torna al livello' : 'Continua a esplorare'}
          </button>
          <button type="button" class="pulsante secondario" data-azione="azzera">Azzera i progressi</button>
        </div>
      </div>`;
    festa.hidden = false;
    festa.querySelector<HTMLButtonElement>('.principale')?.focus();
  }

  function chiudiFesta(): void {
    if (festa.hidden) return;
    festa.hidden = true;
    festa.innerHTML = '';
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
