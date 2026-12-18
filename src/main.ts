// Punto di ingresso di TRAMA.
// Decide quale schermata mostrare in base all'indirizzo (la parte dopo #):
//   #/                    → apertura (solo la prima volta; poi si va dritti ai livelli)
//   #/livelli             → menu dei livelli
//   #/livello/<id>        → un livello
//   #/galleria/<id>       → tutte le scene di un livello (per chi scrive e chi illustra)
// Usare l'indirizzo permette di tornare indietro con il pulsante del browser
// e di condividere il link diretto a un livello.

import './ui/tema.css';
import './style.css';
import { caricaIndice, type Indice } from './engine/indice';
import { caricaScenario } from './engine/caricaScenario';
import type { Scenario } from './engine/tipi';
import { aperturaGiaVista, montaApertura } from './ui/apertura';
import { montaGalleria } from './ui/galleria';
import { simbolo, NOME, PAYOFF } from './ui/marchio';
import { montaMenu } from './ui/menu';
import { montaTavolo } from './ui/tavolo';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  // Se manca il contenitore, meglio un errore chiaro in console che una pagina bianca muta.
  throw new Error('Elemento #app non trovato in index.html');
}
const radice: HTMLElement = app;

const TITOLO_BASE = `${NOME} — ${PAYOFF}`;

// Livelli già scaricati: non serve scaricarli di nuovo a ogni cambio di schermata.
const scenari = new Map<string, Scenario>();
const errori = new Map<string, string>();
let indice: Indice | null = null;
// Ogni schermata riceve un "segnale": quando si cambia schermata lo interrompiamo
// e tutti gli ascoltatori della schermata precedente si staccano da soli.
let controllore = new AbortController();

async function livello(id: string): Promise<Scenario> {
  const giaPronto = scenari.get(id);
  if (giaPronto) return giaPronto;
  const scenario = await caricaScenario(`${id}.json`);
  scenari.set(id, scenario);
  return scenario;
}

/** Caricamento: il simbolo si disegna linea per linea. */
function mostraCaricamento(testo: string): void {
  radice.innerHTML = `
    <div class="caricamento" role="status">
      ${simbolo('simbolo', true, true)}
      <p>${testo}</p>
    </div>`;
}

/** Fa ripartire la dissolvenza di 200 ms a ogni cambio di schermata. */
function dissolvenza(): void {
  radice.classList.remove('schermata');
  void radice.offsetWidth; // forza il browser a "dimenticare" l'animazione precedente
  radice.classList.add('schermata');
}

async function mostra(): Promise<void> {
  controllore.abort();
  controllore = new AbortController();
  const segnale = controllore.signal;
  window.scrollTo(0, 0);

  const [, schermata, idGrezzo] = location.hash.split('/');
  const id = idGrezzo ? decodeURIComponent(idGrezzo) : '';

  try {
    if ((schermata === 'livello' || schermata === 'galleria') && id) {
      mostraCaricamento('Sto preparando la storia…');
      const scenario = await livello(id);
      if (segnale.aborted) return; // nel frattempo il giocatore ha cambiato schermata
      document.title = `${scenario.titolo} · ${NOME}`;
      dissolvenza();
      if (schermata === 'galleria') montaGalleria(radice, scenario);
      else montaTavolo(radice, scenario, segnale);
      return;
    }

    // Apertura: solo al primo accesso. Dopo, #/ porta direttamente ai livelli.
    if (schermata !== 'livelli') {
      if (!aperturaGiaVista()) {
        document.title = TITOLO_BASE;
        dissolvenza();
        montaApertura(radice, segnale);
        return;
      }
      history.replaceState(null, '', '#/livelli');
    }

    // Menu: scarica l'indice e tutti i livelli (servono anteprime e progressi).
    mostraCaricamento('Sto aprendo le storie…');
    indice ??= await caricaIndice();
    const ids = indice.sezioni.flatMap((s) => s.livelli);
    await Promise.all(
      ids.map((idLivello) =>
        livello(idLivello).catch((e: unknown) => {
          errori.set(idLivello, e instanceof Error ? e.message : String(e));
        }),
      ),
    );
    if (segnale.aborted) return;
    document.title = TITOLO_BASE;
    dissolvenza();
    montaMenu(radice, indice, scenari, errori);
  } catch (errore) {
    mostraErrore(errore);
  }
}

/** Mostriamo l'errore anche sulla pagina: chi modifica i JSON deve capire cosa non va. */
function mostraErrore(errore: unknown): void {
  const messaggio = errore instanceof Error ? errore.message : String(errore);
  radice.innerHTML = `
    <div class="errore">
      <h1>Ops, qualcosa non va</h1>
      <p></p>
      <p><a class="link" href="#/livelli">Torna ai livelli</a></p>
    </div>`;
  radice.querySelector('.errore p')!.textContent = messaggio;
  console.error(errore);
}

window.addEventListener('hashchange', () => void mostra());
void mostra();
