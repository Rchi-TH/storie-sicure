# Roadmap — Storie Sicure

Legenda: ✅ fatto · 🔨 in corso · ⏳ da fare

| | Milestone | Contenuto |
|---|---|---|
| 🔨 | **M0** | Setup repo, Vite + TypeScript, deploy su GitHub Pages con pagina "Hello" |
| ⏳ | M1 | Motore a stati + un livello JSON + vignette e carte drag & drop (grafica segnaposto) |
| ⏳ | M2 | Esiti, feedback educativo, schermata finale con stelle |
| ⏳ | M3 | Grafica SVG originale e animazioni delle vignette |
| ⏳ | M4 | 5 livelli in ambientazioni diverse, menu di selezione, salvataggio progressi |
| ⏳ | M5 | Personalizzazione aziendale (tema, logo, testi) tramite file di configurazione |
| ⏳ | M6 | Editor di scenari nel browser con esportazione JSON |
| ⏳ | M7 | Accessibilità (tastiera, contrasto, testi leggibili), audio, test con utenti reali |

## M0 — checklist

- [x] Progetto Vite 8 + TypeScript 7
- [x] Pagina "Hello" con vignetta SVG segnaposto
- [x] Workflow GitHub Actions per GitHub Pages
- [ ] Repository creato su GitHub e primo push
- [ ] GitHub Pages attivato (sorgente: GitHub Actions)
- [ ] Sito online verificato

## Decisioni prese

- `base: './'` in `vite.config.ts`: percorsi relativi, il sito funziona con qualunque nome di repository.
- Node 24 LTS nella Action; in locale va bene Node 22+.
- Nessuna dipendenza oltre a Vite e TypeScript.
