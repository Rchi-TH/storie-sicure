// Trascinamento delle carte con i Pointer Events: funziona con mouse, dito e penna.
//
// Come funziona:
// - premi su una carta → se muovi il puntatore di qualche pixel parte il trascinamento
//   e appare un "fantasma" della carta che segue il dito;
// - lasci → la carta va dove l'hai lasciata (una vignetta o il mazzo);
// - se invece tocchi senza muovere → è un "tocco" (la carta va nella prima vignetta libera
//   o torna nel mazzo). Utile su schermi piccoli e da tastiera (Invio o Spazio).

export type Destinazione = { tipo: 'vignetta'; indice: number } | { tipo: 'mazzo' } | null;

export interface OpzioniTrascina {
  suRilascio: (idCarta: string, destinazione: Destinazione) => void;
  suTocco: (idCarta: string) => void;
}

/** Quanti pixel bisogna muoversi perché un tocco diventi un trascinamento. */
const SOGLIA_PX = 6;

interface Trascinamento {
  idCarta: string;
  elemento: HTMLElement;
  pointerId: number;
  inizioX: number;
  inizioY: number;
  /** Distanza tra il punto premuto e l'angolo della carta, così il fantasma non "salta". */
  scartoX: number;
  scartoY: number;
  fantasma: HTMLElement | null;
}

/**
 * @param segnale quando viene "abortito" (si cambia schermata) tutti gli ascoltatori si staccano da soli
 */
export function attivaTrascinamento(
  radice: HTMLElement,
  opzioni: OpzioniTrascina,
  segnale?: AbortSignal,
): void {
  const conSegnale = { signal: segnale };
  let attivo: Trascinamento | null = null;
  let evidenziato: Element | null = null;

  // Ascoltiamo sulla radice (delega): le carte vengono ridisegnate spesso,
  // così non serve riattaccare i listener ogni volta.
  radice.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || attivo) return;
    const elemento = (e.target as Element).closest<HTMLElement>('[data-carta]');
    if (!elemento) return;

    e.preventDefault(); // evita selezione del testo e scroll durante il trascinamento
    const r = elemento.getBoundingClientRect();
    attivo = {
      idCarta: elemento.dataset.carta!,
      elemento,
      pointerId: e.pointerId,
      inizioX: e.clientX,
      inizioY: e.clientY,
      scartoX: e.clientX - r.left,
      scartoY: e.clientY - r.top,
      fantasma: null,
    };
  }, conSegnale);

  window.addEventListener('pointermove', (e) => {
    if (!attivo || e.pointerId !== attivo.pointerId) return;

    // Crea il fantasma solo quando il movimento supera la soglia.
    if (!attivo.fantasma) {
      const distanza = Math.hypot(e.clientX - attivo.inizioX, e.clientY - attivo.inizioY);
      if (distanza < SOGLIA_PX) return;
      attivo.fantasma = creaFantasma(attivo.elemento);
      attivo.elemento.classList.add('in-trascinamento');
    }

    attivo.fantasma.style.left = `${e.clientX - attivo.scartoX}px`;
    attivo.fantasma.style.top = `${e.clientY - attivo.scartoY}px`;

    // Evidenzia la zona sotto il dito.
    const zona = zonaSotto(e.clientX, e.clientY);
    if (zona !== evidenziato) {
      evidenziato?.classList.remove('sopra');
      zona?.classList.add('sopra');
      evidenziato = zona;
    }
  }, conSegnale);

  window.addEventListener('pointerup', (e) => {
    if (!attivo || e.pointerId !== attivo.pointerId) return;
    const { idCarta, fantasma } = attivo;
    const eraTrascinamento = fantasma !== null;
    const destinazione = eraTrascinamento ? destinazioneSotto(e.clientX, e.clientY) : null;
    pulisci();
    if (eraTrascinamento) opzioni.suRilascio(idCarta, destinazione);
    else opzioni.suTocco(idCarta);
  }, conSegnale);

  // Il sistema può annullare il gesto (es. arriva una notifica): annulliamo tutto.
  window.addEventListener('pointercancel', (e) => {
    if (attivo && e.pointerId === attivo.pointerId) pulisci();
  }, conSegnale);

  // Tastiera: Invio o Spazio su una carta equivalgono a un tocco.
  radice.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const elemento = (e.target as Element).closest<HTMLElement>('[data-carta]');
    if (!elemento) return;
    e.preventDefault();
    opzioni.suTocco(elemento.dataset.carta!);
  }, conSegnale);

  function pulisci(): void {
    attivo?.fantasma?.remove();
    attivo?.elemento.classList.remove('in-trascinamento');
    evidenziato?.classList.remove('sopra');
    evidenziato = null;
    attivo = null;
  }
}

/** Copia visiva della carta che segue il puntatore. Non riceve eventi (pointer-events: none). */
function creaFantasma(originale: HTMLElement): HTMLElement {
  const r = originale.getBoundingClientRect();
  const fantasma = originale.cloneNode(true) as HTMLElement;
  fantasma.classList.add('fantasma');
  fantasma.removeAttribute('data-carta');
  fantasma.style.width = `${r.width}px`;
  fantasma.style.height = `${r.height}px`;
  document.body.appendChild(fantasma);
  return fantasma;
}

/** La zona (vignetta o mazzo) sotto il punto indicato. */
function zonaSotto(x: number, y: number): Element | null {
  const el = document.elementFromPoint(x, y);
  return el?.closest('[data-vignetta], [data-mazzo]') ?? null;
}

function destinazioneSotto(x: number, y: number): Destinazione {
  const zona = zonaSotto(x, y) as HTMLElement | null;
  if (!zona) return null;
  if (zona.dataset.vignetta !== undefined) {
    return { tipo: 'vignetta', indice: Number(zona.dataset.vignetta) };
  }
  return { tipo: 'mazzo' };
}
