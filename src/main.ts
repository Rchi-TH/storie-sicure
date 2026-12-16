// Punto di ingresso del gioco.
// In M0 mostra solo una pagina "Hello" per verificare build e deploy.
import './style.css';

// Vite imposta import.meta.env.MODE: "development" con npm run dev, "production" con npm run build.
// Lo mostriamo in fondo alla pagina per capire al volo quale versione stiamo guardando.
const modalita = import.meta.env.MODE === 'production' ? 'online' : 'sviluppo';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  // Se manca il contenitore, meglio un errore chiaro in console che una pagina bianca muta.
  throw new Error('Elemento #app non trovato in index.html');
}

app.innerHTML = `
  <main class="hello">
    <!-- Vignetta segnaposto: cornice "a mano" con un casco giallo che entra in scena -->
    <svg class="vignetta" viewBox="0 0 320 220" role="img"
         aria-label="Una vignetta con un casco giallo da cantiere">
      <path d="M14 18 Q160 8 306 16 Q312 110 304 204 Q160 214 16 206 Q8 110 14 18 Z"
            fill="var(--pastello-blu)" stroke="var(--inchiostro)" stroke-width="4"
            stroke-linejoin="round" />
      <path d="M40 176 Q160 168 280 176" fill="none" stroke="var(--inchiostro)"
            stroke-width="3" stroke-linecap="round" opacity="0.4" />
      <g class="casco">
        <path d="M100 150 Q100 80 160 78 Q220 80 220 150 Z"
              fill="var(--pericolo)" stroke="var(--inchiostro)" stroke-width="4"
              stroke-linejoin="round" />
        <path d="M88 150 L232 150" stroke="var(--inchiostro)" stroke-width="8"
              stroke-linecap="round" />
        <path d="M160 80 L160 148" stroke="var(--inchiostro)" stroke-width="3"
              opacity="0.35" />
        <circle cx="160" cy="118" r="10" fill="var(--sicuro)"
                stroke="var(--inchiostro)" stroke-width="3" />
      </g>
    </svg>

    <h1>Storie Sicure</h1>
    <p class="sottotitolo">Ciao! Il cantiere è aperto: presto qui potrai comporre la tua storia più sicura.</p>

    <p class="nota">
      Questo gioco è uno strumento di sensibilizzazione e non sostituisce
      la formazione obbligatoria sulla sicurezza sul lavoro.
    </p>
    <p class="versione">M0 · ${modalita}</p>
  </main>
`;
