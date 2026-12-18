// Galleria delle scene di un livello: tutte le vignette possibili, una per carta e per reazione.
// Serve a chi scrive i livelli (per controllarle tutte) e a chi illustra
// (è l'elenco completo delle immagini da disegnare, con un nome di file suggerito).
// Si apre con l'indirizzo #/galleria/<id-livello>.

import type { Scenario, Stato } from '../engine/tipi';
import { DEFINIZIONI_GLOBALI } from '../disegni/kit';
import { disegnaCarta, disegnaVignetta } from '../disegni/scena';
import { intestazione, piede } from './cornice';
import { esc } from './testo';

const BASE = import.meta.env.BASE_URL;

export function montaGalleria(radice: HTMLElement, scenario: Scenario): void {
  const voci: string[] = [];
  let n = 0;

  for (const carta of scenario.carte) {
    // Caso base della carta + una voce per ogni reazione.
    const casi = [
      { quando: 'normalmente', testo: carta.testo, esito: carta.esito ?? 'ok', scena: carta.scena, immagine: carta.immagine, se: {}, effetti: {} },
      ...(carta.reazioni ?? []).map((r) => ({
        quando: Object.entries(r.se).map(([f, v]) => `${f} = ${v ? 'sì' : 'no'}`).join(', ') || 'sempre',
        testo: r.testo, esito: r.esito, scena: r.scena, immagine: r.immagine, se: r.se, effetti: r.effetti ?? {},
      })),
    ];
    casi.forEach((caso, i) => {
      n += 1;
      // Stato plausibile per disegnare la scena: iniziale + condizione + effetti.
      const stato: Stato = { ...scenario.statoIniziale, ...caso.se, ...carta.effetti, ...caso.effetti };
      const nomeFile = `assets/illustrazioni/${scenario.id}/${carta.id}${i === 0 ? '' : `-${i}`}.jpg`;
      voci.push(`
        <figure class="voce-galleria">
          ${disegnaVignetta({
            id: `g${n}`, ambiente: scenario.ambientazione, scena: caso.scena, immagine: caso.immagine,
            esito: caso.esito, stato, personaggi: scenario.personaggi, baseUrl: BASE,
          })}
          <figcaption>
            <strong>${n}. ${esc(carta.titolo)}</strong> <em>(${esc(caso.quando)})</em><br>
            ${esc(caso.testo)}<br>
            <code>${esc(caso.immagine ?? nomeFile)}</code>${caso.immagine ? ' ✔' : ''}
          </figcaption>
        </figure>`);
    });
  }

  const carte = scenario.carte
    .map((c) => `
      <figure class="voce-carta">
        ${disegnaCarta(c.aspetto, scenario.personaggi, BASE, `gc-${c.id}`)}
        <figcaption><strong>${esc(c.etichetta)}</strong><br><code>${esc(c.aspetto.immagine ?? `assets/illustrazioni/${scenario.id}/carta-${c.id}.png`)}</code></figcaption>
      </figure>`)
    .join('');

  radice.innerHTML = `
    ${DEFINIZIONI_GLOBALI}
    ${intestazione({ href: `#/livello/${encodeURIComponent(scenario.id)}`, testo: '← Torna al livello' })}
    <main class="galleria">
      <p class="etichetta-maiuscola">Galleria delle scene</p>
      <h1>${esc(scenario.titolo)}</h1>
      <p class="galleria-intro">Tutte le vignette possibili del livello (${n}) e le carte (${scenario.carte.length}).
      Sotto ogni scena c'è il nome di file suggerito per un'illustrazione: vignette 900×990 px (jpg o webp),
      carte 354×390 px (png o webp con sfondo trasparente).</p>
      <h2>Vignette</h2>
      <div class="griglia-galleria">${voci.join('')}</div>
      <h2>Carte</h2>
      <div class="griglia-carte">${carte}</div>
    </main>
    ${piede()}`;
}
