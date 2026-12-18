// Il "tavolo da gioco": obiettivi scritti, striscia di vignette illustrate, mazzo di carte
// e una finestra (pop-up) con il finale ogni volta che si completa una storia.
// Ogni volta che il giocatore sposta una carta, ricalcoliamo la storia col motore
// e ridisegniamo: le vignette reagiscono subito a ciò che c'è prima di loro.

import { valutaStoria } from '../engine/motore';
import {
  azzeraProgressi,
  leggiProgressi,
  progressiVuoti,
  salvaProgressi,
} from '../engine/progressi';
import type { Carta, RegolaEsito, RisultatoStoria, Scenario } from '../engine/tipi';
import { DEFINIZIONI_GLOBALI } from '../disegni/kit';
import { casella, medaglione, pallino, scenaFesta } from '../disegni/premi';
import { disegnaCarta, disegnaVignetta, disegnaVignettaVuota } from '../disegni/scena';
import { intestazione, piede } from './cornice';
import { filiDecorativi, filoEsito } from './fili';
import { icona } from './icone';
import { marchioVerticale } from './marchio';
import { nomeAmbiente } from './menu';
import { esc } from './testo';
import { attivaTrascinamento, type Destinazione } from './trascina';

const BASE = import.meta.env.BASE_URL;

/** Dopo quanto si apre il pop-up: il tempo di vedere le vignette animarsi. */
const RITARDO_POPUP_MS = 1100;

/** Descrizione a parole dell'esito, per il lettore di schermo. */
const ESITO_A_PAROLE = {
  ok: 'tutto bene',
  quasi: 'per poco, quasi-incidente',
  infortunio: 'infortunio',
  neutro: '',
} as const;

/**
 * Mostra un livello.
 * @param segnale quando viene "abortito" (si torna al menu) tutti gli ascoltatori si staccano da soli
 */
export function montaTavolo(radice: HTMLElement, scenario: Scenario, segnale: AbortSignal): void {
  const conSegnale = { signal: segnale };
  segnale.addEventListener('abort', () => window.clearTimeout(timerPopup));
  // La sequenza è ciò che il giocatore compone: per ogni vignetta l'id della carta, o null.
  let sequenza: (string | null)[] = Array(scenario.vignette).fill(null);
  // Cosa mostrava ogni vignetta l'ultima volta: serve per animare solo quelle che cambiano.
  let firmePrecedenti: string[] = [];
  // Progressi salvati nel browser (tentativi, finali scoperti = obiettivi raggiunti).
  let progressi = leggiProgressi(scenario.id);
  // Ultima storia completa contata: la stessa storia non si conta (né si mostra) due volte di fila.
  let ultimaStoriaContata: string | null = null;
  // L'obiettivo appena raggiunto per la prima volta (per evidenziarlo).
  let obiettivoNuovo: string | null = null;
  // L'ultima storia valutata: serve al pulsante "Rileggi il finale".
  let storiaAttuale: RisultatoStoria | null = null;
  // Timer del pop-up in attesa (si annulla se il giocatore cambia la storia nel frattempo).
  let timerPopup = 0;

  // Il finale "storia sicura" è l'obiettivo principale; gli altri sono le varianti da scoprire.
  const finalePrincipale = scenario.regoleEsito.find((r) => r.esito === 'sicura')!;
  const varianti = scenario.regoleEsito.filter((r) => r !== finalePrincipale);

  radice.innerHTML = `
    ${DEFINIZIONI_GLOBALI}
    ${intestazione({ href: '#/livelli', testo: '← Tutti i livelli' })}
    <main class="tavolo">
      <!-- Cartiglio d'introduzione: si riduce a una riga dopo che la prima carta è stata posata -->
      <section class="cartiglio" aria-labelledby="titolo-livello">
        <p class="etichetta-maiuscola">${esc(nomeAmbiente(scenario.ambientazione))}</p>
        <h1 id="titolo-livello">${esc(scenario.titolo)}</h1>
        <p class="cartiglio-testo">Componi la storia: trascina o tocca le carte per riempire le vignette.</p>
        <svg class="cartiglio-filo" viewBox="0 0 40 36" aria-hidden="true" focusable="false">
          <path d="M20 2 V14 Q20 20 26 20 H28 Q34 20 34 26 V34" fill="none" stroke="var(--trama-amber)"
                stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </section>
      <section class="pannello-obiettivi" aria-live="polite" aria-label="Obiettivi del livello"></section>

      <section class="striscia" aria-label="Le vignette della storia"
               style="--colonne:${scenario.vignette}"></section>

      <div class="azioni-storia"></div>

      <section class="mazzo-zona" aria-label="Le tue carte">
        <div class="mazzo" data-mazzo></div>
      </section>

    </main>
    ${piede(scenario.id)}
    <div class="popup" hidden></div>
  `;

  const pannelloObiettivi = radice.querySelector<HTMLElement>('.pannello-obiettivi')!;
  const cartiglio = radice.querySelector<HTMLElement>('.cartiglio')!;
  const striscia = radice.querySelector<HTMLElement>('.striscia')!;
  const azioni = radice.querySelector<HTMLElement>('.azioni-storia')!;
  const mazzo = radice.querySelector<HTMLElement>('.mazzo')!;
  const popup = radice.querySelector<HTMLElement>('.popup')!;

  // Pulsanti ridisegnati spesso: li ascoltiamo con la delega su tutta la radice.
  radice.addEventListener('click', (e) => {
    const pulsante = (e.target as Element).closest<HTMLElement>('[data-azione]');
    switch (pulsante?.dataset.azione) {
      case 'svuota':
        chiudiPopup();
        sequenza = Array(scenario.vignette).fill(null);
        disegna();
        break;
      case 'chiudi':
        chiudiPopup();
        break;
      case 'rileggi':
        if (storiaAttuale?.completa) apriPopup(storiaAttuale);
        break;
      case 'azzera':
        // Primo tocco: chiede conferma. Secondo tocco: azzera davvero.
        if (pulsante!.dataset.conferma !== 'si') {
          pulsante!.dataset.conferma = 'si';
          pulsante!.textContent = 'Sicuro? Tocca di nuovo per cancellare tutto';
          return;
        }
        azzeraProgressi(scenario.id);
        progressi = progressiVuoti();
        ultimaStoriaContata = null;
        obiettivoNuovo = null;
        sequenza = Array(scenario.vignette).fill(null);
        chiudiPopup();
        disegna();
        pulsante!.dataset.conferma = '';
        pulsante!.textContent = 'Azzera i progressi';
        break;
    }
  }, conSegnale);

  // Clic sullo sfondo scuro o tasto Esc: chiude il pop-up.
  popup.addEventListener('click', (e) => {
    if (e.target === popup) chiudiPopup();
  }, conSegnale);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popup.hidden) chiudiPopup();
  }, conSegnale);

  attivaTrascinamento(
    radice,
    {
      suRilascio: (id, destinazione) => sposta(id, destinazione),
      suTocco: (id) => {
        if (sequenza.includes(id)) {
          sposta(id, { tipo: 'mazzo' }); // toccata in una vignetta → torna nel mazzo
        } else {
          const libera = sequenza.indexOf(null);
          if (libera >= 0) sposta(id, { tipo: 'vignetta', indice: libera });
        }
      },
    },
    segnale,
  );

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
    storiaAttuale = storia;
    const nuovaStoria = registraTentativo(storia);
    // Il cartiglio si riduce quando la prima carta è già posata, non mentre la si trascina:
    // così le vignette non si spostano sotto il dito durante il gesto.
    if (sequenza.some((id) => id !== null)) cartiglio.classList.add('chiuso');
    disegnaObiettivi();
    disegnaVignette(storia);
    disegnaAzioni(storia);
    disegnaMazzo();

    // Nuova storia completa: il pop-up si apre dopo l'animazione delle vignette.
    window.clearTimeout(timerPopup);
    if (nuovaStoria) {
      const chiave = sequenza.join('|');
      timerPopup = window.setTimeout(() => {
        // Se nel frattempo il giocatore ha cambiato la storia, non apriamo nulla.
        if (sequenza.join('|') === chiave) apriPopup(storia);
      }, RITARDO_POPUP_MS);
    }
  }

  /**
   * Se la storia è completa ed è diversa dall'ultima contata, è un nuovo tentativo.
   * @returns true se è una nuova storia completa (per aprire il pop-up)
   */
  function registraTentativo(storia: RisultatoStoria): boolean {
    if (!storia.completa || !storia.finale) return false;

    const chiave = sequenza.join('|');
    if (chiave === ultimaStoriaContata) return false;
    ultimaStoriaContata = chiave;

    obiettivoNuovo = null;
    progressi.tentativi += 1;
    const { id, esito } = storia.finale;
    if (!progressi.finali.includes(id)) {
      progressi.finali.push(id);
      obiettivoNuovo = id;
    }
    if (esito === 'sicura' && progressi.sicuraAlTentativo === null) {
      progressi.sicuraAlTentativo = progressi.tentativi;
    }
    salvaProgressi(scenario.id, progressi);
    return true;
  }

  /** Pannello obiettivi: l'obiettivo principale con la casella, sotto i finali da scoprire con i pallini. */
  function disegnaObiettivi(): void {
    const principaleFatto = progressi.finali.includes(finalePrincipale.id);
    pannelloObiettivi.innerHTML = `
      <div class="blocco-obiettivo">
        <p class="etichetta-maiuscola">${icona('spunta')}Obiettivo</p>
        <p class="obiettivo-principale ${principaleFatto ? 'raggiunto' : ''} ${obiettivoNuovo === finalePrincipale.id ? 'appena' : ''}">
          ${casella(principaleFatto)}
          <span class="testo-racconto">${esc(scenario.obiettivo)}</span>
          ${principaleFatto ? '<span class="stato-fatto">fatto</span>' : '<span class="solo-lettori">(da raggiungere)</span>'}
        </p>
      </div>
      <div class="blocco-finali">
        <p class="etichetta-maiuscola" id="etichetta-finali">${icona('bivio')}Altri finali da scoprire</p>
        <ul class="obiettivi" aria-labelledby="etichetta-finali">
          ${varianti.map((r) => htmlObiettivo(r)).join('')}
        </ul>
      </div>`;
  }

  function htmlObiettivo(r: RegolaEsito): string {
    const raggiunto = progressi.finali.includes(r.id);
    return `
      <li class="${raggiunto ? 'raggiunto' : ''} ${r.id === obiettivoNuovo ? 'appena' : ''}">
        ${pallino(r.esito, raggiunto)}
        <span>${esc(r.obiettivo)}</span>
        <span class="solo-lettori">${raggiunto ? '(scoperto)' : '(da scoprire)'}</span>
      </li>`;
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
                ambiente: scenario.ambientazione,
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

  /** Sotto le vignette, quando la storia è completa: rileggere il finale o svuotare. */
  function disegnaAzioni(storia: RisultatoStoria): void {
    azioni.innerHTML = storia.completa
      ? `<button type="button" class="pulsante secondario" data-azione="rileggi">Rileggi il finale</button>
         <button type="button" class="pulsante secondario" data-azione="svuota">Svuota le vignette</button>`
      : '';
  }

  function disegnaMazzo(): void {
    mazzo.innerHTML = scenario.carte.map((c) => htmlCarta(c, sequenza.includes(c.id))).join('');
  }

  /** Il pop-up del finale: festa se la storia è sicura, altrimenti spiegazione e lezioni. */
  function apriPopup(storia: RisultatoStoria): void {
    if (!storia.finale) return;
    const { id, esito, titolo, feedback, obiettivo } = storia.finale;
    const nuovo = id === obiettivoNuovo;
    const daScoprire = scenario.regoleEsito.length - progressi.finali.length;
    const tuttiScoperti = daScoprire === 0;

    // Le lezioni delle vignette andate male (o "troppo tardi"), senza doppioni.
    const lezioni = [
      ...new Set(
        storia.vignette.filter((v) => v.lezione && v.esito !== 'ok').map((v) => v.lezione!),
      ),
    ];

    const invito = tuttiScoperti
      ? '<p class="invito">Hai scoperto tutti i finali di questo livello: ottimo lavoro!</p>'
      : esito === 'sicura'
        ? `<p class="invito">Ti ${daScoprire === 1 ? 'manca 1 finale' : `mancano ${daScoprire} finali`} da scoprire: cosa succede se cambi le carte?</p>`
        : '<p class="invito">Sposta le carte e riprova: le vignette cambiano subito.</p>';

    const contenuto =
      esito === 'sicura'
        ? `
        <h2 id="popup-titolo">${esc(titolo)}</h2>
        ${scenaFesta(scenario.personaggi)}
        <p class="popup-messaggio testo-racconto">${esc(feedback)}</p>
        <div class="popup-obiettivi">
          <p class="obiettivo-riepilogo raggiunto">${casella(true)} <span class="testo-racconto">${esc(scenario.obiettivo)}</span> <span class="stato-fatto">fatto</span></p>
          <ul class="obiettivi">${varianti.map((r) => htmlObiettivo(r)).join('')}</ul>
        </div>
        ${invito}
        <div class="popup-pulsanti">
          <button type="button" class="pulsante principale" data-azione="chiudi">
            ${tuttiScoperti ? 'Torna al livello' : 'Continua a esplorare'}
          </button>
        </div>`
        : `
        ${nuovo ? '<p class="nastro">Nuovo finale scoperto!</p>' : ''}
        <div class="popup-testata">
          ${medaglione(esito, 56)}
          <div>
            <h2 id="popup-titolo">${esc(titolo)}</h2>
            <p class="frase-obiettivo">${pallino(esito, true)} <span class="testo-racconto">${esc(obiettivo)}</span></p>
          </div>
        </div>
        <p class="popup-messaggio testo-racconto">${esc(feedback)}</p>
        ${
          lezioni.length
            ? `<h3>Cosa possiamo imparare</h3><ul class="lezioni testo-racconto">${lezioni.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
            : ''
        }
        ${invito}
        <div class="popup-pulsanti">
          <button type="button" class="pulsante principale" data-azione="chiudi">Riprova</button>
          <button type="button" class="pulsante secondario" data-azione="svuota">Svuota le vignette</button>
        </div>`;

    // Testata con il filo del colore dell'esito; se tutti i finali sono scoperti,
    // fili decorativi sullo sfondo e il marchio come firma.
    popup.innerHTML = `
      <div class="popup-finestra esito-${esito}${tuttiScoperti ? ' tutto-scoperto' : ''}" role="dialog" aria-modal="true" aria-labelledby="popup-titolo">
        ${tuttiScoperti ? filiDecorativi() : ''}
        <div class="popup-filo">${filoEsito(esito)}</div>
        <button type="button" class="popup-x" data-azione="chiudi" aria-label="Chiudi">×</button>
        ${contenuto}
        ${tuttiScoperti ? `<div class="popup-firma">${marchioVerticale()}</div>` : ''}
      </div>`;
    popup.hidden = false;
    popup.querySelector<HTMLButtonElement>('.principale')?.focus();
  }

  function chiudiPopup(): void {
    window.clearTimeout(timerPopup);
    if (popup.hidden) return;
    popup.hidden = true;
    popup.innerHTML = '';
    // Riporta il focus sul gioco, per chi usa la tastiera.
    azioni.querySelector<HTMLButtonElement>('[data-azione="rileggi"]')?.focus();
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
