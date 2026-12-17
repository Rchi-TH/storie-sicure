// Tipi di dati del gioco.
// Descrivono com'è fatto un file scenario (public/scenari/*.json)
// e cosa restituisce il motore dopo aver "letto" la storia composta dal giocatore.

/** Lo stato del mondo: un elenco di interruttori acceso/spento (es. dpi: true). */
export type Stato = Record<string, boolean>;

/** Una condizione: tutti gli interruttori elencati devono avere quel valore. {} è sempre vera. */
export type Condizione = Record<string, boolean>;

/** Come va una singola vignetta. "neutro" = non succede nulla di rilevante. */
export type EsitoVignetta = 'ok' | 'quasi' | 'infortunio' | 'neutro';

/** Come finisce l'intera storia. */
export type EsitoStoria = 'sicura' | 'quasi' | 'infortunio' | 'incompleta';

export type TipoCarta = 'azione' | 'personaggio' | 'oggetto' | 'scena';

// ---------------------------------------------------------------
//  Grafica: personaggi, scene e aspetto delle carte
// ---------------------------------------------------------------

/** Aspetto di un personaggio. Un'azienda può cambiare colori e capelli dal JSON. */
export interface Personaggio {
  pelle: string;
  capelli: 'ricci' | 'coda' | 'corti' | 'lunghi' | 'rasati';
  coloreCapelli: string;
  maglia: string;
  pantaloni: string;
  baffi?: boolean;
  barba?: boolean;
  /** Velo che copre i capelli (hijab). */
  velo?: boolean;
  /** Che DPI indossa: cantiere (casco e gilet), laboratorio (camice, occhiali, guanti), officina (occhiali e guanti). */
  dpiTipo?: 'cantiere' | 'laboratorio' | 'officina';
  /** Indossa sempre i DPI (es. la carrellista). */
  dpiSempre?: boolean;
  /** Nome dell'interruttore che dice se indossa i DPI (es. "dpi"). */
  dpiFlag?: string;
}

export type Espressione = 'felice' | 'contento' | 'preoccupato' | 'arrabbiato' | 'triste' | 'sorpreso';

/** Un pezzo del kit da mettere in una vignetta. Coordinate: vignetta 300×330, pavimento a y=292. */
export interface ElementoScena {
  /**
   * Il pezzo da disegnare. Persone e oggetti generici: persona, fumetto, segni, botta, scatola, pallet.
   * Magazzino: carrello, camion, transenna, cartello. Cantiere: tetto, parapetto, ancoraggio, fune, vento, ambulanza.
   * Ufficio: postazione, finestra, cavi, uscita. Officina: macchina, sezionatore.
   * Laboratorio: bancone, flacone, cappa, caffe. Riunione: tavolo, documento, portatile.
   */
  pezzo:
    | 'persona' | 'fumetto' | 'segni' | 'botta' | 'scatola' | 'pallet'
    | 'carrello' | 'camion' | 'transenna' | 'cartello'
    | 'tetto' | 'parapetto' | 'ancoraggio' | 'fune' | 'vento' | 'ambulanza'
    | 'postazione' | 'finestra' | 'cavi' | 'uscita'
    | 'macchina' | 'sezionatore'
    | 'bancone' | 'flacone' | 'cappa' | 'caffe'
    | 'tavolo' | 'documento' | 'portatile';
  x?: number;
  y?: number;
  scala?: number;
  /** Il pezzo compare solo se la condizione è vera sullo stato dopo la vignetta. */
  se?: Condizione;
  /** Per "persona": chi è (chiave di "personaggi"). Per "carrello": chi guida. */
  chi?: string;
  posa?: 'normale' | 'su' | 'porta' | 'seduto' | 'indica';
  espressione?: Espressione;
  verso?: 'dx' | 'sx';
  /** Forza DPI sì/no. Se manca, decide il personaggio (dpiSempre / dpiFlag). */
  dpi?: boolean;
  /** Persona: schiena curva (postura sbagliata). */
  curvo?: boolean;
  /** Persona: rotazione in gradi (es. chi scivola). */
  rotazione?: number;
  /** Persona: indossa l'imbracatura anticaduta. */
  imbracatura?: boolean;
  /** Carrello: porta un pallet carico? */
  carico?: boolean;
  /** Carrello: il carico si inclina pericolosamente. */
  inclinato?: boolean;
  /** Fumetto: simbolo dentro (spunta, cuore, chiave, orologio, dubbio, attenzione, ahi, zzz, telefono, email, tempesta, intesa, parla, ascolto, bilancia, euro, idea, maiuscolo). Segni: gioia, movimento, agitazione, sudore, schegge, vapori, litigio, cuori. */
  simbolo?: string;
  /** Transenna, tetto, parapetto, cavi, bancone, tavolo: punto di arrivo orizzontale. Fune: punto di arrivo. */
  x2?: number;
  y2?: number;
  /** Postazione: schermo e sedia regolati. */
  regolata?: boolean;
  /** Finestra: raggi di sole che abbagliano. */
  bagliore?: boolean;
  /** Cavi: raccolti nella canalina. */
  ordinati?: boolean;
  /** Uscita di emergenza: bloccata da scatoloni. */
  ingombra?: boolean;
  /** Macchina: carter di protezione montato. */
  protezione?: boolean;
  /** Macchina, cappa: accesa. */
  accesa?: boolean;
  /** Sezionatore: bloccato con lucchetto e cartellino. */
  bloccato?: boolean;
  /** Flacone: ha l'etichetta con il pittogramma di pericolo. */
  etichetta?: boolean;
  /** Flacone: colore del liquido. */
  tinta?: string;
  /** Fune: tesa (trattiene qualcuno). */
  tesa?: boolean;
}

export interface Scena {
  /** Colore di sfondo. Se manca, dipende dall'esito della vignetta. */
  colore?: string;
  /** Ambiente dello sfondo (magazzino, cantiere, ufficio, officina, laboratorio, riunione). Se manca, quello del livello. */
  sfondo?: string;
  elementi: ElementoScena[];
}

/** Come appare una carta nel mazzo. */
export interface AspettoCarta {
  /** "badge" = cartellino aziendale con ritratto; "tessera" = icona. */
  forma: 'badge' | 'tessera';
  /** Per badge: chi è ritratto. */
  chi?: string;
  /** Per tessera: dpi | transenna | carrello | scatola | orologio. Per badge: simbolo aggiuntivo. */
  icona?: string;
  /** Immagine al posto del disegno (png/webp con sfondo trasparente). */
  immagine?: string;
}

// ---------------------------------------------------------------
//  Carte e regole
// ---------------------------------------------------------------

/**
 * Una reazione: "se lo stato è questo, allora la carta fa quest'altro".
 * Il motore usa la PRIMA reazione la cui condizione è vera.
 */
export interface Reazione {
  se: Condizione;
  /** Descrizione a parole: non si vede nella vignetta, la legge il lettore di schermo. */
  testo: string;
  esito: EsitoVignetta;
  /** Si applicano DOPO gli effetti base della carta e possono sovrascriverli. */
  effetti?: Stato;
  /** Breve spiegazione educativa mostrata a fine storia. */
  lezione?: string;
  /** Disegno della vignetta composto con il kit. */
  scena?: Scena;
  /** Illustrazione (jpg/png/webp) al posto della scena. Ha la precedenza. */
  immagine?: string;
}

export interface Carta {
  id: string;
  tipo: TipoCarta;
  /** Nome completo: per il lettore di schermo e per l'editor. */
  titolo: string;
  /** Parolina scritta sotto la carta. */
  etichetta: string;
  aspetto: AspettoCarta;
  /** Cosa succede se nessuna reazione si attiva (descrizione a parole). */
  testo: string;
  esito?: EsitoVignetta;
  /** Effetti base, applicati sempre. */
  effetti?: Stato;
  lezione?: string;
  scena?: Scena;
  immagine?: string;
  reazioni?: Reazione[];
}

/** Regola che decide il finale. Il motore usa la PRIMA regola vera sullo stato finale. */
export interface RegolaEsito {
  /** Nome breve e unico del finale: serve per ricordare quali finali sono stati scoperti. */
  id: string;
  se: Condizione;
  esito: EsitoStoria;
  titolo: string;
  feedback: string;
  /**
   * L'obiettivo scritto, come continuazione dell'obiettivo principale
   * (es. "…ma per poco non succede un incidente"). Compare sotto il titolo del livello.
   */
  obiettivo: string;
}

export interface Scenario {
  id: string;
  titolo: string;
  obiettivo: string;
  ambientazione: string;
  /** Numero di vignette da riempire (da 3 a 6). */
  vignette: number;
  statoIniziale: Stato;
  personaggi: Record<string, Personaggio>;
  carte: Carta[];
  regoleEsito: RegolaEsito[];
  /** Una sequenza di esempio che porta alla storia più sicura. */
  soluzioneMigliore: string[];
  /** Norme e fonti citate nei testi, da far verificare a un RSPP. */
  fonti?: string[];
}

/** Il risultato di una vignetta dopo che il motore l'ha "letta". */
export interface RisultatoVignetta {
  carta: Carta | null;
  testo: string;
  esito: EsitoVignetta;
  lezione?: string;
  scena?: Scena;
  immagine?: string;
  statoDopo: Stato;
}

/** Il risultato dell'intera storia. */
export interface RisultatoStoria {
  vignette: RisultatoVignetta[];
  statoFinale: Stato;
  /** true se tutte le vignette sono piene. */
  completa: boolean;
  /** La regola di finale scelta (null se la storia non è completa). */
  finale: RegolaEsito | null;
}
