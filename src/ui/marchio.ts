// Marchio TRAMA: simbolo "Five Lines", wordmark "TRAMA." e payoff.
// Tutto vettoriale e in testo vivo, nessuna immagine raster.
// Il simbolo usa stroke="currentColor", quindi prende il colore del testo intorno
// (Ink di norma, Paper su sfondo scuro).

export const NOME = 'TRAMA.';
export const PAYOFF = 'Ogni scelta intreccia una storia.';

/**
 * Simbolo TRAMA (versione rifinita, 18/12/2026, su richiesta del titolare del progetto).
 * Stessa idea del simbolo del brief — linee orizzontali, un intreccio, un'estremità libera —
 * con un gesto solo e leggibile: due fili si scambiano di posto al centro (uno passa sopra l'altro)
 * e il filo corto in basso finisce in un punto, come il punto di "TRAMA.".
 * Monocromatico (currentColor); il nodo può diventare Amber solo nella versione grande dell'apertura.
 * Non ridisegnare: è il riferimento unico, uguale a public/assets/marchio/simbolo.svg.
 */
export const SIMBOLO_MASTER = `<svg viewBox="0 0 120 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Simbolo TRAMA: linee intrecciate, un filo libero che finisce in un punto">
  <g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 12 H110"/>
    <path d="M10 30 H38 Q46 30 51 34.5"/>
    <path d="M69 43.5 Q74 48 82 48 H110"/>
    <path d="M10 48 H38 Q46 48 51 43.5 L69 34.5 Q74 30 82 30 H110"/>
    <path d="M10 66 H110"/>
    <path d="M10 84 H56"/>
  </g>
  <circle class="nodo" cx="71" cy="84" r="6.5" fill="currentColor"/>
</svg>`;

/**
 * Simbolo dentro un contenitore con una classe, per dimensionarlo da CSS.
 * @param decorativo true quando accanto c'è già il nome in chiaro: il lettore di schermo non lo ripete
 * @param animato true per disegnare le linee una dopo l'altra (apertura e caricamento)
 */
export function simbolo(classe = 'simbolo', decorativo = false, animato = false): string {
  return `<span class="${classe}${animato ? ' simbolo-animato' : ''}"${decorativo ? ' aria-hidden="true"' : ''}>${SIMBOLO_MASTER}</span>`;
}

/** Wordmark "TRAMA." in testo vivo. puntoAmber = punto colorato, solo nella versione grande dell'apertura. */
export function wordmark(puntoAmber = false): string {
  return `<span class="wordmark">TRAMA<span class="wordmark-punto${puntoAmber ? ' amber' : ''}">.</span></span>`;
}

/** Marchio orizzontale per l'intestazione: simbolo + TRAMA., è un link al menu dei livelli. */
export function marchioOrizzontale(href = '#/livelli'): string {
  return `
    <a class="marchio-orizzontale" href="${href}" aria-label="TRAMA. — vai ai livelli">
      ${simbolo('simbolo', true)}
      <span aria-hidden="true">${wordmark()}</span>
    </a>`;
}

/** Marchio verticale: simbolo + TRAMA. + payoff (apertura, firma nella finestra "tutto scoperto"). */
export function marchioVerticale(opzioni: { grande?: boolean; animato?: boolean } = {}): string {
  const { grande = false, animato = false } = opzioni;
  return `
    <div class="marchio-verticale${grande ? ' grande' : ''}">
      ${simbolo('simbolo', true, animato)}
      <p class="marchio-nome">${wordmark(grande)}</p>
      <p class="payoff">${PAYOFF}</p>
    </div>`;
}
