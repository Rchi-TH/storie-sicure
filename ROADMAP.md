# Roadmap — Storie Sicure

Legenda: ✅ fatto · 🔨 in corso · ⏳ da fare

> Ordine cambiato il 17/12/2026: la grafica illustrata è stata anticipata prima di stelle e punteggi.

| | Milestone | Contenuto |
|---|---|---|
| ✅ | **M0** | Setup repo, Vite + TypeScript, deploy su GitHub Pages con pagina "Hello" |
| ✅ | **M1** | Motore a stati + un livello JSON + vignette e carte drag & drop |
| ✅ | **M2** | Grafica illustrata: kit SVG, vignette senza testo, carte illustrate, animazioni, doppio binario immagini |
| 🔨 | **M3** | Stelle, tentativi, finali da scoprire, festa illustrata, salvataggio progressi del livello |
| ⏳ | M4 | 5 livelli in ambientazioni diverse, menu di selezione, salvataggio progressi |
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
- [x] Tentativi: ogni storia completa diversa dalla precedente
- [x] Finali con `id`; medaglioni dei finali sotto il titolo, "Nuovo finale scoperto!" nel riquadro finale
- [x] 3 stelle: storia sicura · entro `stelle.tentativiMax` tentativi · tutti i finali
- [x] Festa illustrata con tutti i personaggi del livello, coriandoli, stelle animate e spiegazione di ogni stella
- [x] "Azzera i progressi" con conferma in due tocchi; Esc o clic fuori chiudono la festa
- [x] Provato: partita completa, ricarica della pagina, 3 stelle, telefono
- [ ] Caricato su GitHub e verificato online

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
- La terza stella premia chi scopre tutti i finali, anche quelli con infortunio: esplorare le conseguenze fa parte dell'apprendimento.
- Doppio binario immagini: se c'è `immagine` si usa quella, altrimenti il kit. Misure consigliate: vignette 900×990 px (jpg/webp), carte 354×390 px (png/webp trasparente).
