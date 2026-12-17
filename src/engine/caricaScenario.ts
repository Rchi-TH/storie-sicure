// Scarica un file scenario JSON e controlla che sia scritto bene.
// Se un'azienda modifica il file e sbaglia qualcosa, deve ricevere un messaggio chiaro
// in italiano, non una pagina bianca.

import type { Scenario } from './tipi';

export async function caricaScenario(nomeFile: string): Promise<Scenario> {
  // BASE_URL è "./" (vedi vite.config.ts): il percorso funziona sia in locale sia su GitHub Pages.
  const url = `${import.meta.env.BASE_URL}scenari/${nomeFile}`;

  let risposta: Response;
  try {
    risposta = await fetch(url);
  } catch {
    throw new Error(`Non riesco a scaricare lo scenario "${nomeFile}". Controlla la connessione.`);
  }
  if (!risposta.ok) {
    throw new Error(`Scenario "${nomeFile}" non trovato (errore ${risposta.status}).`);
  }

  let dati: unknown;
  try {
    dati = await risposta.json();
  } catch {
    throw new Error(
      `Il file "${nomeFile}" non è un JSON valido: controlla virgole, virgolette e parentesi.`,
    );
  }

  return validaScenario(dati, nomeFile);
}

/** Controlli essenziali. Non sono completi: in M6 l'editor farà controlli più fini. */
function validaScenario(dati: unknown, nomeFile: string): Scenario {
  const problemi: string[] = [];
  const s = dati as Partial<Scenario>;

  if (typeof s !== 'object' || s === null) {
    throw new Error(`Il file "${nomeFile}" è vuoto o non è uno scenario.`);
  }
  if (!s.id) problemi.push('manca "id"');
  if (!s.titolo) problemi.push('manca "titolo"');
  if (typeof s.vignette !== 'number' || s.vignette < 3 || s.vignette > 6) {
    problemi.push('"vignette" deve essere un numero da 3 a 6');
  }
  if (!Array.isArray(s.carte) || s.carte.length === 0) problemi.push('"carte" è vuoto');
  if (!Array.isArray(s.regoleEsito) || s.regoleEsito.length === 0) {
    problemi.push('"regoleEsito" è vuoto');
  }

  const ids = new Set<string>();
  for (const carta of s.carte ?? []) {
    if (!carta.id) problemi.push('una carta non ha "id"');
    else if (ids.has(carta.id)) problemi.push(`l'id "${carta.id}" è usato due volte`);
    else ids.add(carta.id);
    if (!carta.aspetto) problemi.push(`la carta "${carta.id}" non ha "aspetto"`);
    if (carta.aspetto?.chi && !s.personaggi?.[carta.aspetto.chi]) {
      problemi.push(`la carta "${carta.id}" ritrae "${carta.aspetto.chi}", che non è tra i "personaggi"`);
    }
  }
  const idFinali = new Set<string>();
  for (const regola of s.regoleEsito ?? []) {
    if (!regola.id) problemi.push(`il finale "${regola.titolo}" non ha "id"`);
    else if (idFinali.has(regola.id)) problemi.push(`l'id di finale "${regola.id}" è usato due volte`);
    else idFinali.add(regola.id);
    if (!regola.obiettivo) problemi.push(`il finale "${regola.id}" non ha "obiettivo" (la frase scritta sotto il titolo)`);
  }
  if (!s.regoleEsito?.some((r) => r.esito === 'sicura')) {
    problemi.push('serve almeno un finale con "esito": "sicura"');
  }
  for (const id of s.soluzioneMigliore ?? []) {
    if (!ids.has(id)) problemi.push(`"soluzioneMigliore" cita la carta "${id}" che non esiste`);
  }

  if (problemi.length > 0) {
    throw new Error(`Problemi nello scenario "${nomeFile}": ${problemi.join('; ')}.`);
  }
  return {
    statoIniziale: {},
    personaggi: {},
    soluzioneMigliore: [],
    ...s,
  } as Scenario;
}
