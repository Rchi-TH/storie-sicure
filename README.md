# Storie Sicure

Un puzzle narrativo a vignette sulla sicurezza sul lavoro: componi la storia scegliendo e ordinando le carte, e scopri quale sequenza porta alla **storia più sicura**.

> Ispirato alla meccanica dei puzzle narrativi a vignette, con grafica, personaggi e testi originali.

⚠️ **Nota importante:** il gioco è uno strumento di sensibilizzazione. Non sostituisce la formazione obbligatoria prevista dal D.Lgs. 81/2008 né il parere di un RSPP o di un consulente.

## Stato

Milestone attuale: **M0** — progetto Vite + TypeScript e deploy automatico su GitHub Pages. Vedi [ROADMAP.md](ROADMAP.md).

## Requisiti

- [Node.js](https://nodejs.org/) 22 o superiore (consigliato 24 LTS)
- Git

## Avvio in locale

```bash
npm install      # installa le dipendenze (solo la prima volta)
npm run dev      # avvia il server di sviluppo su http://localhost:5173
npm run build    # controlla i tipi e crea la versione finale in dist/
npm run preview  # prova in locale la versione di dist/
```

## Struttura

```
src/
  main.ts         punto di ingresso
  style.css       stili globali e palette
  engine/         motore a stati (M1)
  ui/             vignette, carte, drag & drop (M1)
  scenes/         schermate: menu, livello, finale (M2+)
public/
  scenari/        livelli in JSON, modificabili senza toccare il codice (M1+)
  assets/         immagini SVG
.github/workflows/deploy.yml   pubblicazione automatica su GitHub Pages
```

## Pubblicazione

Ogni `git push` sul ramo `main` avvia la GitHub Action che compila il progetto e lo pubblica su GitHub Pages all'indirizzo `https://<utente>.github.io/<nome-repo>/`.
