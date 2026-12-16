// Progressi del giocatore: tentativi, finali scoperti, stelle.
// Si salvano nel browser (localStorage), sempre dentro try/catch:
// in navigazione privata o con la memoria piena il salvataggio può fallire,
// e in quel caso il gioco funziona lo stesso, solo senza ricordare i progressi.

import type { Scenario } from './tipi';

export interface Progressi {
  /** Quante storie complete diverse ha composto il giocatore. */
  tentativi: number;
  /** Gli id dei finali già visti. */
  finali: string[];
  /** Al tentativo numero quanto ha trovato la storia sicura la prima volta (null = mai). */
  sicuraAlTentativo: number | null;
}

const PREFISSO = 'storie-sicure:progressi:';

export function progressiVuoti(): Progressi {
  return { tentativi: 0, finali: [], sicuraAlTentativo: null };
}

export function leggiProgressi(idScenario: string): Progressi {
  try {
    const testo = localStorage.getItem(PREFISSO + idScenario);
    if (!testo) return progressiVuoti();
    const dati = JSON.parse(testo) as Partial<Progressi>;
    // Controlli minimi: se qualcosa è strano, si riparte puliti.
    return {
      tentativi: typeof dati.tentativi === 'number' ? dati.tentativi : 0,
      finali: Array.isArray(dati.finali) ? dati.finali.filter((f) => typeof f === 'string') : [],
      sicuraAlTentativo: typeof dati.sicuraAlTentativo === 'number' ? dati.sicuraAlTentativo : null,
    };
  } catch {
    return progressiVuoti();
  }
}

export function salvaProgressi(idScenario: string, progressi: Progressi): void {
  try {
    localStorage.setItem(PREFISSO + idScenario, JSON.stringify(progressi));
  } catch {
    // Salvataggio non riuscito: pazienza, i progressi restano validi finché la pagina è aperta.
  }
}

export function azzeraProgressi(idScenario: string): void {
  try {
    localStorage.removeItem(PREFISSO + idScenario);
  } catch {
    // niente da fare
  }
}

/**
 * Le tre stelle del livello.
 * 1ª: hai trovato la storia sicura.
 * 2ª: l'hai trovata entro il numero di tentativi indicato nello scenario.
 * 3ª: hai scoperto tutti i finali (anche quelli brutti: servono a capire i rischi).
 */
export function calcolaStelle(scenario: Scenario, p: Progressi): [boolean, boolean, boolean] {
  const prima = p.sicuraAlTentativo !== null;
  const seconda = prima && p.sicuraAlTentativo! <= scenario.stelle.tentativiMax;
  const terza = scenario.regoleEsito.every((r) => p.finali.includes(r.id));
  return [prima, seconda, terza];
}
