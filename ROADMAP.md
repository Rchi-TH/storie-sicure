# Roadmap — Storie Sicure

Legenda: ✅ fatto · 🔨 in corso · ⏳ da fare

> Ordine cambiato il 17/12/2026: la grafica illustrata è stata anticipata prima di obiettivi e finali.

| | Milestone | Contenuto |
|---|---|---|
| ✅ | **M0** | Setup repo, Vite + TypeScript, deploy su GitHub Pages con pagina "Hello" |
| ✅ | **M1** | Motore a stati + un livello JSON + vignette e carte drag & drop |
| ✅ | **M2** | Grafica illustrata: kit SVG, vignette senza testo, carte illustrate, animazioni, doppio binario immagini |
| ✅ | **M3** | Obiettivi scritti, finali da scoprire, finale in finestra pop-up, festa illustrata, salvataggio progressi |
| ✅ | **M4** | 7 livelli (5 Sicurezza + 2 Comportamenti), menu di selezione, galleria delle scene |
| 🔨 | **M4.5** | Identità TRAMA: nome, marchio, token, caratteri, apertura, cornice ridisegnata (gioco invariato) |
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
- [x] Caricato su GitHub e verificato online
- [ ] Testi e fonti dei 6 livelli nuovi rivisti da un RSPP (e da un consulente per i livelli Comportamenti)

## M4.5 — Identità TRAMA (checklist di accettazione)

Il gioco funziona come prima
- [x] Verifica automatica dei livelli: stessi risultati di prima (stesse storie, finali e storie sicure)
- [x] Motore, kit di disegno, trascinamento e livelli JSON identici byte per byte a M4
- [x] I progressi salvati prima del restyling sono ancora lì (stesse chiavi `storie-sicure:progressi:*`)
- [x] Trascinamento con mouse e con il dito invariato; tasto indietro, Esc, × e clic fuori funzionano

L'identità è applicata
- [x] "TRAMA." e payoff in apertura, intestazione, piè di pagina
- [x] Simbolo riconoscibile a 24 px e in un solo colore (simbolo rifinito il 18/12, vedi Decisioni)
- [x] Nessun colore o carattere fuori da `tema.css` nel foglio di stile (eccezioni inevitabili: `theme-color` in index.html, manifest e i due file SVG del marchio)
- [x] Logo solo vettoriale; avviso "non sostituisce la formazione obbligatoria" visibile

Accessibilità e resa
- [x] Contrasti conformi ai token (verificati con la formula WCAG 2.1); hover del pulsante principale scelto per restare a 4,64:1
- [x] Focus visibile (anello Ink) e navigazione da tastiera nella cornice; bersagli di almeno 44 px
- [x] Provato a 360, 768 e 1280 px; animazioni immediate con movimento ridotto
- [x] Screenshot prima/dopo in `docs/screenshot/`

Da verificare con terzi
- [ ] Testo dell'avviso e fonti normative rivisti dall'RSPP
- [ ] Disponibilità del nome e del simbolo TRAMA verificata con un consulente marchi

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
- (18/12/2026) Identità TRAMA (istruzioni "TRAMA — Istruzioni per il restyling UX/UI"): scelte proposte confermate. Manrope per marchio e interfaccia, Bitter per i testi del racconto; simbolo Five Lines come marchio, Intreccio (#) come icona; "TRAMA." in testo vivo; 6 colori del brief + 3 varianti scure per i testi. Il nome cambia solo nei testi visibili.
- (18/12/2026) Revisione dalla board "TRAMA – storie intrecciate", su richiesta del titolare: il simbolo mantiene l'idea (linee orizzontali, intreccio, estremità libera) ma con linee rifinite e riconoscibili. Due fili si scambiano di posto al centro, il filo corto finisce in un punto (Amber solo nell'apertura), il tratto è più spesso per reggere a 24 px. Sostituisce l'SVG master del brief.
- Dalla board: fili spessi e morbidi con nodi; testata del menu scura con due personaggi del primo livello; icona Intreccio 3×3; icone nodi, bivio, intreccio, attenzione, spunta accanto a sezioni ed etichette; filo-progresso con nodo pieno.
- Fili decorativi: al massimo 35% su Paper dietro i contenuti. In apertura arrivano al 60% e sulla testata scura sono quasi pieni, perché lì stanno solo ai bordi, lontano dai testi. Su telefono nella testata vengono nascosti.
- Restano le scelte del brief per i caratteri (Manrope e Bitter, non Space Grotesk e DM Sans della board) e per i valori della palette (l'Impact della board è più arancio del Terracotta del brief).
- Il cartiglio d'introduzione si riduce a una riga dopo che la prima carta è stata posata, non al primo trascinamento: così le vignette non si spostano sotto il dito durante il gesto.
- L'anello di focus su carte e vignette passa da verde a Ink: il verde non raggiungeva il contrasto 3:1 richiesto per gli elementi grafici.
- Doppio binario immagini: se c'è `immagine` si usa quella, altrimenti il kit. Misure consigliate: vignette 900×990 px (jpg/webp), carte 354×390 px (png/webp trasparente).
