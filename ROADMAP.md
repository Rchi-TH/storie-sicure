# Roadmap — Storie Sicure

Legenda: ✅ fatto · 🔨 in corso · ⏳ da fare

> Ordine cambiato il 17/12/2026: la grafica illustrata è stata anticipata prima di obiettivi e finali.

| | Milestone | Contenuto |
|---|---|---|
| ✅ | **M0** | Setup repo, Vite + TypeScript, deploy su GitHub Pages con pagina "Hello" |
| ✅ | **M1** | Motore a stati + un livello JSON + vignette e carte drag & drop |
| ✅ | **M2** | Grafica illustrata: kit SVG, vignette senza testo, carte illustrate, animazioni, doppio binario immagini |
| ✅ | **M3** | Obiettivi scritti, finali da scoprire, finale in finestra pop-up, festa illustrata, salvataggio progressi |
| 🔨 | **M4** | 7 livelli (5 Sicurezza + 2 Comportamenti), menu di selezione, galleria delle scene |
| ⏳ | M5 | Personalizzazione aziendale (tema, logo, testi) tramite file di configurazione |
| ⏳ | M6 | Editor di scenari nel browser con esportazione JSON |
| ⏳ | M7 | Accessibilità (tastiera, contrasto, testi leggibili), audio, test con utenti reali |

## M2 — checklist

- [x] Kit di disegno SVG (`src/disegni/kit.ts`): personaggi chibi con 4 espressioni e DPI, carrello, camion, pallet, transenna, cartello, fumetti con 8 simboli, segni da fumetto
- [x] Scene descritte nel JSON (`scena.elementi`), con pezzi che compaiono solo se una condizione è vera (`se`)
- [x] Personaggi definiti nel JSON (colori, capelli); i DPI di Luca seguono lo stato della storia
- [x] Carte senza testo: badge aziendali per i personaggi, tessere con icona per azioni e scene, parolina sotto
- [x] Timbro con l'esito nell'angolo di ogni vignetta; descrizione a parole per i lettori di schermo
- [x] Animazioni: i pezzi entrano uno dopo l'altro, il timbro "batte"
- [x] Doppio binario: `immagine` (jpg/png/webp) al posto della scena o della carta, verificato
- [x] Carattere Bitter incluso nel progetto (licenza SIL OFL)
- [x] Provato su computer e telefono (tocco e trascinamento con il dito)
- [x] Caricato su GitHub e verificato online
- [ ] Fonti normative del livello riviste da un RSPP

## M3 — checklist

- [x] Progressi salvati nel browser (`src/engine/progressi.ts`, localStorage sempre in try/catch)
- [x] Obiettivi scritti al posto di stelle e "?": obiettivo principale con casella + finali come frasi brevi ("…ma qualcuno si fa male") con pallino
- [x] Ogni finale nel JSON ha `id` e `obiettivo`
- [x] Finale in una finestra pop-up per ogni storia completa: festa se sicura, altrimenti spiegazione e lezioni
- [x] "Rileggi il finale" e "Svuota le vignette" sotto le vignette; Esc, × o clic fuori chiudono la finestra
- [x] "Azzera i progressi" in fondo alla pagina, con conferma in due tocchi
- [x] Provato: partita completa, ricarica della pagina, telefono
- [x] Caricato su GitHub e verificato online

## M4 — checklist

- [x] Kit ampliato: sfondi per cantiere, ufficio, officina, laboratorio, riunione; 19 oggetti nuovi; persona seduta, curva, che scivola; DPI per tipo di lavoro; imbracatura; occhiali; barba, velo, capelli lunghi e rasati; espressioni triste e sorpreso; 10 simboli nuovi per i fumetti
- [x] Tratti del viso più contrastati sulla pelle scura
- [x] Livelli nuovi: cantiere, ufficio, officina, laboratorio (Sicurezza); comunicazione, rischi invisibili (Comportamenti)
- [x] Verifica automatica di ogni livello: tutte le storie possibili, finali tutti raggiungibili, almeno una storia sicura
- [x] Menu con sezioni da `indice.json`, anteprime illustrate e progressi per livello
- [x] Navigazione con indirizzo (#/livello/…), tasto indietro del browser, "← Tutti i livelli"
- [x] Galleria delle scene (#/galleria/…): elenco delle illustrazioni da commissionare
- [x] Provato su computer e telefono
- [ ] Caricato su GitHub e verificato online
- [ ] Testi e fonti dei 6 livelli nuovi rivisti da un RSPP (e da un consulente per i livelli Comportamenti)

## Decisioni prese

- `base: './'` in `vite.config.ts`: percorsi relativi, il sito funziona con qualunque nome di repository.
- Node 24 LTS nella Action; in locale va bene Node 22+.
- Nessuna dipendenza oltre a Vite e TypeScript.
- Flusso di lavoro semplificato: i file si caricano dal browser su GitHub; spiegazioni in linguaggio non tecnico.
- Schema scenario: ogni carta ha una lista di **reazioni** (`se` → testo, esito, effetti, lezione, scena, immagine). Vince la prima reazione vera; se nessuna è vera vale il comportamento base della carta.
- Il motore accende da solo i flag `infortunio` e `quasi` quando una vignetta va male.
- Esito aggiuntivo `incompleta`: storia senza rischi ma obiettivo non raggiunto.
- Direzione artistica: carta invecchiata, palette calda polverosa, linee marrone-prugna spesse e morbide, retino da fumetto, cornici irregolari. Ispirazione d'atmosfera, nessun elemento copiato.
- Racconto senza testo nelle vignette: disegni, espressioni, fumetti con simboli. Le lezioni educative restano scritte nel finale.
- Carte personaggio = badge aziendali con ritratto; azioni e scene = tessere con pittogramma.
- (18/12/2026) Niente stelle: obiettivi scritti, più chiari sul compito da svolgere. Scoprire anche i finali con infortunio fa parte del gioco: esplorare le conseguenze aiuta a imparare.
- Il riquadro con il finale è una finestra pop-up che si apre poco dopo aver completato la storia, il tempo di vedere le vignette animarsi.
- (18/12/2026) Sezione **Comportamenti** accanto a **Sicurezza**: comunicazione e benessere, parità e rispetto. Nei livelli Comportamenti gli esiti sono gli stessi (timbro verde, giallo, rosso), ma i titoli dei finali parlano di rapporti ("Il team si spacca", "Una ferita che non si vede").
- I livelli sui comportamenti mostrano soprattutto i gesti positivi (dare la parola, intervenire davanti a una battuta, criteri chiari), per non insegnare per sottrazione.
- Ogni livello ha 4 o 5 vignette e 6 carte, con almeno una carta "trappola" credibile.
- Doppio binario immagini: se c'è `immagine` si usa quella, altrimenti il kit. Misure consigliate: vignette 900×990 px (jpg/webp), carte 354×390 px (png/webp trasparente).
