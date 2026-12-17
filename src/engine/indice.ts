// L'indice dei livelli (public/scenari/indice.json): sezioni e ordine dei livelli nel menu.
// Un'azienda può aggiungere, togliere o riordinare i livelli modificando solo questo file.

export interface Sezione {
  id: string;
  titolo: string;
  descrizione: string;
  /** Id dei livelli: ognuno corrisponde al file public/scenari/<id>.json */
  livelli: string[];
}

export interface Indice {
  titolo: string;
  sottotitolo: string;
  sezioni: Sezione[];
}

export async function caricaIndice(): Promise<Indice> {
  const url = `${import.meta.env.BASE_URL}scenari/indice.json`;
  let dati: Partial<Indice>;
  try {
    const risposta = await fetch(url);
    if (!risposta.ok) throw new Error(`errore ${risposta.status}`);
    dati = (await risposta.json()) as Partial<Indice>;
  } catch (e) {
    throw new Error(
      `Non riesco a leggere l'elenco dei livelli (scenari/indice.json): ${e instanceof Error ? e.message : e}. ` +
        'Controlla che il file esista e che virgole e parentesi siano a posto.',
    );
  }
  if (!Array.isArray(dati.sezioni) || dati.sezioni.length === 0) {
    throw new Error('Nel file scenari/indice.json manca l\'elenco "sezioni".');
  }
  return {
    titolo: dati.titolo ?? 'Storie Sicure',
    sottotitolo: dati.sottotitolo ?? '',
    sezioni: dati.sezioni.map((s) => ({
      id: s.id,
      titolo: s.titolo,
      descrizione: s.descrizione ?? '',
      livelli: Array.isArray(s.livelli) ? s.livelli : [],
    })),
  };
}
