// Punto di ingresso del gioco.
// Decide quale schermata mostrare in base all'indirizzo (la parte dopo #):
//   #/                    → menu dei livelli
//   #/livello/<id>        → un livello
//   #/galleria/<id>       → tutte le scene di un livello (per chi scrive e chi illustra)
// Usare l'indirizzo permette di tornare indietro con il pulsante del browser
// e di condividere il link diretto a un livello.

import './style.css';
import { caricaIndice, type Indice } from './engine/indice';
import { caricaScenario } from './engine/caricaScenario';
import type { Scenario } from './engine/tipi';
import { montaGalleria } from './ui/galleria';
import { montaMenu } from './ui/menu';
import { montaTavolo } from './ui/tavolo';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  // Se manca il contenitore, meglio un errore chiaro in console che una pagina bianca muta.
  throw new Error('Elemento #app non trovato in index.html');
}
const radice: HTMLElement = app;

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

async function mostra(): Promise<void> {
  controllore.abort();
  controllore = new AbortController();
  const segnale = controllore.signal;
  window.scrollTo(0, 0);

  const [, schermata, idGrezzo] = location.hash.split('/');
  const id = idGrezzo ? decodeURIComponent(idGrezzo) : '';

  try {
    if ((schermata === 'livello' || schermata === 'galleria') && id) {
      radice.innerHTML = '<p class="caricamento">Sto preparando il livello…</p>';
      const scenario = await livello(id);
      if (segnale.aborted) return; // nel frattempo il giocatore ha cambiato schermata
      document.title = `${scenario.titolo} · Storie Sicure`;
      if (schermata === 'galleria') montaGalleria(radice, scenario);
      else montaTavolo(radice, scenario, segnale);
      return;
    }

    // Menu: scarica l'indice e tutti i livelli (servono anteprime e progressi).
    radice.innerHTML = '<p class="caricamento">Sto aprendo il libro delle storie…</p>';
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
    document.title = indice.titolo;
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
      <p><a href="#/">Torna al menu</a></p>
    </div>`;
  radice.querySelector('.errore p')!.textContent = messaggio;
  console.error(errore);
}

window.addEventListener('hashchange', () => void mostra());
void mostra();
