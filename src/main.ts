// Punto di ingresso del gioco.
// M1: carica il primo livello (magazzino) e prepara il tavolo da gioco.
import './style.css';
import { caricaScenario } from './engine/caricaScenario';
import { montaTavolo } from './ui/tavolo';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  // Se manca il contenitore, meglio un errore chiaro in console che una pagina bianca muta.
  throw new Error('Elemento #app non trovato in index.html');
}

app.innerHTML = '<p class="caricamento">Sto preparando il magazzino…</p>';

caricaScenario('magazzino-01.json')
  .then((scenario) => montaTavolo(app, scenario))
  .catch((errore: unknown) => {
    // Mostriamo l'errore anche sulla pagina: chi modifica i JSON deve capire cosa non va.
    const messaggio = errore instanceof Error ? errore.message : String(errore);
    app.innerHTML = `
      <div class="errore">
        <h1>Ops, qualcosa non va</h1>
        <p></p>
      </div>`;
    app.querySelector('.errore p')!.textContent = messaggio;
    console.error(errore);
  });
