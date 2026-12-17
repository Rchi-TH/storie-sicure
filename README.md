# Storie Sicure

Un puzzle narrativo a vignette sulla sicurezza sul lavoro: componi la storia scegliendo e ordinando le carte, e scopri quale sequenza porta alla **storia più sicura**.

> Ispirato alla meccanica dei puzzle narrativi a vignette, con grafica, personaggi e testi originali.

⚠️ **Nota importante:** il gioco è uno strumento di sensibilizzazione. Non sostituisce la formazione obbligatoria prevista dal D.Lgs. 81/2008 né il parere di un RSPP o di un consulente.

## Stato

Milestone attuale: **M3, obiettivi e finali**. Il primo livello, "Il camion delle 8" (magazzino), è giocabile con vignette disegnate, carte senza testo, obiettivi scritti e una finestra con il finale. Vedi [ROADMAP.md](ROADMAP.md).

## Come si gioca

Trascina le carte nelle vignette, oppure toccale. Ogni vignetta si disegna in base a quello che è successo nelle vignette precedenti: espressioni, fumetti con simboli e un timbro nell'angolo (✔ verde, ⚠ giallo, ✖ rosso) raccontano la storia senza parole. Quando tutte le vignette sono piene, scopri come finisce la storia e cosa si può imparare.

**Obiettivi.** In alto c'è l'obiettivo principale, con una casella che si spunta quando trovi la storia sicura. Sotto ci sono gli altri finali da scoprire, scritti come continuazione della frase (es. "…ma per poco non succede un incidente"). Un pallino vuoto e una sottolineatura tratteggiata indicano un finale ancora da scoprire; il pallino pieno, un finale già trovato. I progressi restano salvati nel browser e si possono azzerare dal link in fondo alla pagina.

**Il finale.** Quando completi una storia si apre una finestra: festa illustrata se la storia è sicura, altrimenti cosa è successo e "Cosa possiamo imparare". Chiusa la finestra, il pulsante "Rileggi il finale" la riapre.

## Come modificare un livello (senza programmare)

I livelli sono file di testo nella cartella `public/scenari/`. Su GitHub apri il file, clicca la matita ✏️, cambia i testi tra virgolette e salva con **Commit changes**. Dopo un paio di minuti il sito si aggiorna da solo.

Le parti principali di un livello:

- **titolo**, **obiettivo**: cosa vede il giocatore in alto.
- **statoIniziale**: gli "interruttori" della situazione all'inizio (es. `"dpi": false` = nessuno indossa i DPI).
- **personaggi**: l'aspetto di ogni personaggio (pelle, capelli, colori dei vestiti). Si possono cambiare liberamente.
- **carte**: ogni carta ha un `titolo` (il nome completo, letto dai lettori di schermo), un'`etichetta` (la parolina sotto la carta), un `aspetto` (badge con ritratto o tessera con icona), un `testo` (cosa succede di solito), degli `effetti` (quali interruttori accende o spegne) e delle `reazioni` ("**se** la situazione è questa, **allora** succede quest'altro"). Vale la prima reazione vera.
- **scena**: in ogni carta e in ogni reazione dice cosa disegnare nella vignetta, cioè quali pezzi del kit usare e dove (persona, carrello, camion, pallet, transenna, cartello, fumetto con simbolo…).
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
  main.ts                 punto di ingresso: carica il livello e monta il tavolo
  style.css               stili globali e palette
  engine/tipi.ts          com'è fatto uno scenario
  engine/motore.ts        motore a stati: calcola la storia vignetta per vignetta
  engine/caricaScenario.ts scarica e controlla i file JSON
  engine/progressi.ts     tentativi e finali scoperti (salvati nel browser)
  disegni/kit.ts          kit di disegno: personaggi, oggetti, fumetti, simboli (SVG)
  disegni/scena.ts        compone le scene e le carte; usa le immagini se presenti
  disegni/premi.ts        casella e pallini degli obiettivi, medaglioni, scena della festa
  ui/tavolo.ts            vignette, mazzo e finale
  ui/trascina.ts          trascinamento con mouse, dito e tastiera
public/
  scenari/                livelli in JSON
  assets/font/            carattere Bitter (licenza libera SIL OFL)
  assets/illustrazioni/   illustrazioni jpg/png/webp (facoltative)
.github/workflows/deploy.yml   pubblicazione automatica su GitHub Pages
```

## Pubblicazione

Ogni modifica caricata sul ramo `main` avvia la GitHub Action, che compila il progetto e lo pubblica su `https://<utente>.github.io/<nome-repo>/`.
