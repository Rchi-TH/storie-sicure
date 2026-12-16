// Il motore a stati: legge le vignette da sinistra a destra e calcola cosa succede.
// Non sa nulla di grafica: riceve dati, restituisce dati. Così è facile da testare
// e lo potremo riusare anche nell'editor di scenari (M6).

import type {
  Carta,
  Condizione,
  EsitoVignetta,
  RisultatoStoria,
  RisultatoVignetta,
  Scenario,
  Stato,
} from './tipi';

/** Vero se tutti gli interruttori della condizione hanno il valore richiesto. Un flag mai visto vale false. */
export function condizioneVera(se: Condizione, stato: Stato): boolean {
  return Object.entries(se).every(([flag, valore]) => (stato[flag] ?? false) === valore);
}

/**
 * Calcola la storia.
 * @param sequenza un id di carta per ogni vignetta, oppure null se la vignetta è vuota.
 */
export function valutaStoria(scenario: Scenario, sequenza: (string | null)[]): RisultatoStoria {
  let stato: Stato = { ...scenario.statoIniziale };

  const vignette: RisultatoVignetta[] = sequenza.map((idCarta) => {
    // Vignetta vuota: non succede nulla, lo stato non cambia.
    if (idCarta === null) {
      return { carta: null, testo: '', esito: 'neutro', statoDopo: { ...stato } };
    }

    const carta = trovaCarta(scenario, idCarta);

    // La prima reazione compatibile con lo stato attuale "vince".
    const reazione = carta.reazioni?.find((r) => condizioneVera(r.se, stato));

    const esito: EsitoVignetta = reazione?.esito ?? carta.esito ?? 'ok';
    const testo = reazione?.testo ?? carta.testo;
    const lezione = reazione ? reazione.lezione : carta.lezione;
    // Grafica: se la reazione ne ha una sua usa quella, altrimenti quella base della carta.
    const scena = reazione ? reazione.scena : carta.scena;
    const immagine = reazione ? reazione.immagine : carta.immagine;

    // Prima gli effetti base della carta, poi quelli della reazione (che possono sovrascriverli).
    stato = { ...stato, ...carta.effetti, ...reazione?.effetti };

    // Interruttori automatici: così le regole di finale sanno se è successo qualcosa di brutto.
    if (esito === 'infortunio') stato.infortunio = true;
    if (esito === 'quasi') stato.quasi = true;

    return { carta, testo, esito, lezione, scena, immagine, statoDopo: { ...stato } };
  });

  const completa = sequenza.every((id) => id !== null);
  const finale = completa
    ? scenario.regoleEsito.find((regola) => condizioneVera(regola.se, stato)) ?? null
    : null;

  return { vignette, statoFinale: stato, completa, finale };
}

function trovaCarta(scenario: Scenario, id: string): Carta {
  const carta = scenario.carte.find((c) => c.id === id);
  if (!carta) throw new Error(`Carta "${id}" non trovata nello scenario "${scenario.id}"`);
  return carta;
}
