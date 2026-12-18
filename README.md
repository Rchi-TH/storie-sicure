# TRAMA.

**Ogni scelta intreccia una storia.**

Un puzzle narrativo a vignette sulla sicurezza e sul benessere al lavoro: componi la storia scegliendo e ordinando le carte, e scopri quale sequenza porta alla **storia più sicura**.

> Nome di lavorazione precedente: "Storie Sicure". Il repository, le cartelle e le chiavi di salvataggio mantengono il vecchio nome, così link e progressi restano validi.

> Ispirato alla meccanica dei puzzle narrativi a vignette, con grafica, personaggi e testi originali.

⚠️ **Nota importante:** il gioco è uno strumento di sensibilizzazione. Non sostituisce la formazione obbligatoria prevista dal D.Lgs. 81/2008 né il parere di un RSPP o di un consulente.

## Stato

Milestone attuale: **M4.5, identità TRAMA**. Il gioco ha un nuovo nome e una nuova veste (apertura, menu, intestazione, finestra del finale), mentre motore, livelli, vignette e carte sono rimasti identici. Si apre con una schermata di benvenuto (solo la prima volta) e poi con il menu diviso in **Sicurezza** e **Comportamenti**.

## I livelli

| Sezione | Livello | Ambiente | Temi |
|---|---|---|---|
| Sicurezza | Il camion delle 8 | Magazzino | DPI, area delimitata, carrello elevatore, movimentazione carichi |
| Sicurezza | Il tetto del capannone | Cantiere | Lavori in quota, parapetti, imbracatura, vento, preposto |
| Sicurezza | Il report del venerdì | Ufficio | Postazione al videoterminale, pause, riflessi, uscita di emergenza, cavi |
| Sicurezza | La pressa inceppata | Officina | Manutenzione, blocco dell'energia con lucchetto, DPI, protezioni, sensori |
| Sicurezza | Il travaso del solvente | Laboratorio | Scheda di sicurezza, DPI, cappa, etichette, niente cibo e bevande |
| Comportamenti | Il progetto in ritardo | Team | Gestione dei conflitti, canale di comunicazione giusto, ascolto, compiti chiari |
| Comportamenti | Il nuovo ruolo | Team | Parità di genere, interruzioni, battute discriminatorie, criteri di scelta, parità retributiva |

Le fonti normative di ogni livello sono in fondo al suo file JSON, alla voce `fonti`: **vanno fatte rivedere a un RSPP o a un consulente** prima di usare il gioco in azienda. Vedi [ROADMAP.md](ROADMAP.md).

## Come si gioca

Trascina le carte nelle vignette, oppure toccale. Ogni vignetta si disegna in base a quello che è successo nelle vignette precedenti: espressioni, fumetti con simboli e un timbro nell'angolo (✔ verde, ⚠ giallo, ✖ rosso) raccontano la storia senza parole. Quando tutte le vignette sono piene, scopri come finisce la storia e cosa si può imparare.

**Obiettivi.** In alto c'è l'obiettivo principale, con una casella che si spunta quando trovi la storia sicura. Sotto ci sono gli altri finali da scoprire, scritti come continuazione della frase (es. "…ma per poco non succede un incidente"). Un pallino vuoto e una sottolineatura tratteggiata indicano un finale ancora da scoprire; il pallino pieno, un finale già trovato. I progressi restano salvati nel browser e si possono azzerare dal link in fondo alla pagina.

**Il finale.** Quando completi una storia si apre una finestra: festa illustrata se la storia è sicura, altrimenti cosa è successo e "Cosa possiamo imparare". Chiusa la finestra, il pulsante "Rileggi il finale" la riapre.

## Identità visiva TRAMA

- **Token**: tutti i colori, i caratteri, gli spazi e i raggi sono variabili CSS in `src/ui/tema.css`. Per cambiare l'aspetto (anche per un'azienda, in M5) si modificano solo questi valori. I colori degli esiti (timbri verde, giallo, rosso) e quelli di vignette e carte sono token a parte (`--esito-*`, `--gioco-*`) e non vanno cambiati con il marchio.
- **Marchio**: `src/ui/marchio.ts` produce simbolo, wordmark "TRAMA." e payoff, tutti vettoriali. Il simbolo: linee orizzontali, due fili che si scambiano di posto al centro e un filo corto che finisce in un punto. L'SVG è anche in `public/assets/marchio/simbolo.svg`; l'icona dell'app (Intreccio a 3 fili per lato) è `public/assets/marchio/icona.svg`.
- **Linguaggio visivo** (dalla board): fili spessi e morbidi con nodi (`src/ui/fili.ts`) e icone a tratto nodi, bivio, intreccio, attenzione, spunta (`src/ui/icone.ts`).
- **Caratteri**: Manrope per marchio e interfaccia, Bitter per i testi del racconto (obiettivi, finali, lezioni). Entrambi inclusi nel progetto, nessun caricamento da servizi esterni.
- **Indirizzi**: `#/` apertura (solo al primo accesso), `#/livelli` menu, `#/livello/<id>` un livello, `#/galleria/<id>` galleria delle scene.
- **Screenshot prima/dopo** del restyling in `docs/screenshot/`.

⚠️ Il simbolo è una prima costruzione e non un marchio registrato: prima del rilascio pubblico va verificata con un consulente la disponibilità del nome "TRAMA" (banche dati UIBM/EUIPO).

## Come aggiungere, togliere o riordinare i livelli

L'elenco dei livelli del menu sta in `public/scenari/indice.json`: titolo del gioco, sezioni (con titolo e descrizione) e, per ogni sezione, gli `id` dei livelli nell'ordine in cui compaiono. Ogni `id` corrisponde a un file `public/scenari/<id>.json`. Per aggiungere un livello: crea il suo file JSON e scrivi il suo `id` nella sezione giusta.

## La galleria delle scene

In fondo a ogni livello c'è il link **Galleria delle scene** (indirizzo `#/galleria/<id>`). Mostra tutte le vignette possibili del livello e tutte le carte, ognuna con il nome di file suggerito per un'illustrazione. Serve per controllare un livello dopo averlo modificato ed è anche **l'elenco delle immagini da commissionare** a un illustratore.

## Come modificare un livello (senza programmare)

I livelli sono file di testo nella cartella `public/scenari/`. Su GitHub apri il file, clicca la matita ✏️, cambia i testi tra virgolette e salva con **Commit changes**. Dopo un paio di minuti il sito si aggiorna da solo.

Le parti principali di un livello:

- **titolo**, **obiettivo**: cosa vede il giocatore in alto.
- **statoIniziale**: gli "interruttori" della situazione all'inizio (es. `"dpi": false` = nessuno indossa i DPI).
- **ambientazione**: lo sfondo delle vignette (`magazzino`, `cantiere`, `ufficio`, `officina`, `laboratorio`, `riunione`).
- **personaggi**: l'aspetto di ogni personaggio. `pelle`, `capelli` (`corti`, `ricci`, `coda`, `lunghi`, `rasati`), `coloreCapelli`, `maglia`, `pantaloni`; facoltativi `barba`, `baffi`, `velo`. Per i DPI: `dpiTipo` (`cantiere` = casco e gilet, `laboratorio` = camice, occhiali e guanti, `officina` = occhiali e guanti) e `dpiSempre` (li indossa sempre) oppure `dpiFlag` (li indossa quando quell'interruttore è acceso).
- **carte**: ogni carta ha un `titolo` (il nome completo, letto dai lettori di schermo), un'`etichetta` (la parolina sotto la carta), un `aspetto` (badge con ritratto o tessera con icona), un `testo` (cosa succede di solito), degli `effetti` (quali interruttori accende o spegne) e delle `reazioni` ("**se** la situazione è questa, **allora** succede quest'altro"). Vale la prima reazione vera.
- **scena**: in ogni carta e in ogni reazione dice cosa disegnare nella vignetta, cioè quali pezzi del kit usare e dove. Pezzi disponibili: persona, fumetto, segni, botta, scatola, pallet · carrello, camion, transenna, cartello · tetto, parapetto, ancoraggio, fune, vento, ambulanza · postazione, finestra, cavi, uscita · macchina, sezionatore · bancone, flacone, cappa, caffe · tavolo, documento, portatile. Un pezzo con `"se"` compare solo se quella condizione è vera (per esempio, il parapetto solo se è stato montato).
- **regoleEsito**: ogni finale ha un `id` (nome breve e unico, serve a ricordare i finali scoperti), un `obiettivo` (la frase breve scritta sotto il titolo, es. "…ma Luca lavora senza DPI") e decide il finale guardando gli interruttori alla fine. Vale la prima regola vera, quindi l'ultima con `"se": {}` è il finale "di riserva".
- **fonti**: le norme citate, da far verificare a un RSPP.

## Come inserire illustrazioni vere (jpg, png, webp)

Ogni scena e ogni carta può mostrare un'illustrazione al posto del disegno del kit:

1. Carica l'immagine su GitHub nella cartella `public/assets/illustrazioni/`.
2. Nel file del livello, accanto alla `scena` che vuoi sostituire, aggiungi per esempio `"immagine": "assets/illustrazioni/sara-carrello.jpg",`. Per una carta, scrivi `"immagine"` dentro `aspetto`.
3. Salva: se l'immagine c'è, il gioco usa quella; se togli la riga, torna il disegno del kit.

Misure consigliate:

| Cosa | Proporzioni | Misura consigliata | Formato |
|---|---|---|---|
| Vignetta | 10 : 11 (quasi quadrata, un po' più alta) | 900 × 990 px | jpg o webp, sotto i 200 KB |
| Carta | 118 : 130 | 354 × 390 px | png o webp con sfondo trasparente |

Il bordo della vignetta e il timbro con l'esito vengono aggiunti dal gioco: l'illustrazione non deve averli. Se le proporzioni non coincidono, l'immagine viene ritagliata ai bordi.

Se un file contiene un errore, il gioco mostra un messaggio in italiano che spiega cosa non va.

## Per sviluppatori

Requisiti: [Node.js](https://nodejs.org/) 22 o più recente.

```bash
npm install      # installa le dipendenze (solo la prima volta)
npm run dev      # server di sviluppo su http://localhost:5173
npm run build    # controlla i tipi e crea la versione finale in dist/
```

## Struttura

```
src/
  main.ts                 punto di ingresso: sceglie la schermata (apertura, menu, livello, galleria) dall'indirizzo
  style.css               stile di cornice e gioco (solo variabili di tema.css)
  engine/tipi.ts          com'è fatto uno scenario
  engine/motore.ts        motore a stati: calcola la storia vignetta per vignetta
  engine/caricaScenario.ts scarica e controlla i file JSON
  engine/progressi.ts     tentativi e finali scoperti (salvati nel browser)
  engine/indice.ts        legge l'elenco dei livelli (indice.json)
  disegni/kit.ts          kit di disegno: personaggi, fumetti, simboli, oggetti del magazzino (SVG)
  disegni/oggetti.ts      oggetti di cantiere, ufficio, officina, laboratorio, riunione
  disegni/sfondi.ts       sfondi delle vignette, uno per ambiente
  disegni/scena.ts        compone le scene e le carte; usa le immagini se presenti
  disegni/premi.ts        casella e pallini degli obiettivi, medaglioni, scena della festa
  ui/tema.css             token TRAMA: colori, caratteri, spazi, raggi
  ui/marchio.ts           simbolo, wordmark e payoff
  ui/fili.ts              fili decorativi con nodi, separatore a filo, filo-progresso, filo dell'esito
  ui/icone.ts             icone del linguaggio visivo (nodi, bivio, intreccio, attenzione, spunta)
  ui/cornice.ts           intestazione e piè di pagina comuni
  ui/apertura.ts          schermata d'apertura
  ui/menu.ts              menu dei livelli con anteprime e progressi
  ui/tavolo.ts            un livello: obiettivi, vignette, mazzo, finale
  ui/galleria.ts          tutte le scene e le carte di un livello
  ui/testo.ts             funzioni comuni per i testi
  ui/trascina.ts          trascinamento con mouse, dito e tastiera
public/
  scenari/indice.json     elenco dei livelli e sezioni del menu
  scenari/*.json          un file per livello
  assets/font/            caratteri Manrope e Bitter (licenza libera SIL OFL)
  assets/marchio/         simbolo e icona dell'app (SVG)
  manifest.webmanifest    nome e icona per l'installazione su telefono
  assets/illustrazioni/   illustrazioni jpg/png/webp (facoltative)
.github/workflows/deploy.yml   pubblicazione automatica su GitHub Pages
```

## Pubblicazione

Ogni modifica caricata sul ramo `main` avvia la GitHub Action, che compila il progetto e lo pubblica su `https://<utente>.github.io/<nome-repo>/`.

## Crediti

- Carattere **Manrope** — Copyright 2019 The Manrope Project Authors, licenza SIL Open Font License 1.1 (`public/assets/font/OFL-Manrope.txt`).
- Carattere **Bitter** — licenza SIL Open Font License 1.1 (`public/assets/font/OFL-Bitter.txt`).
- Illustrazioni, personaggi e marchio: originali del progetto.
