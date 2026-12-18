// Fili TRAMA: elementi grafici di brand per la cornice.
// - fili decorativi: linee morbide con nodi, solo in apertura, testata del menu e finestra "tutto scoperto";
// - separatore a filo: una linea con una deviazione ad angolo retto, ripresa dal simbolo;
// - filo-progresso: quanti finali sono stati scoperti, sempre accompagnato da testo.
// I tracciati sono fissi (non casuali): la grafica è uguale a ogni caricamento.
// Colori solo da token CSS (var(--trama-…)).

/**
 * Fili decorativi in stile board: fili spessi e morbidi che si incrociano, con nodi alle estremità.
 * Puramente decorativi (aria-hidden). Tracciati fissi, uguali a ogni caricamento.
 * @param tono "chiaro" su Paper (nodi Ink), "scuro" sulla testata scura (nodi Paper)
 * L'opacità è decisa in CSS: al massimo 35% su Paper, più piena solo ai bordi della testata scura.
 */
export function filiDecorativi(classe = '', tono: 'chiaro' | 'scuro' = 'chiaro'): string {
  const nodo = tono === 'scuro' ? 'var(--trama-paper)' : 'var(--trama-ink)';
  return `
  <svg class="fili-decorativi ${classe} ${tono}" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g class="fili" fill="none" stroke-width="16" stroke-linecap="round">
      <!-- gruppo a destra -->
      <path class="filo f1" d="M760 640 C860 640 880 470 990 470 S1120 300 1240 300" stroke="var(--trama-amber)"/>
      <path class="filo f2" d="M860 640 C960 640 980 540 1080 540 H1240" stroke="var(--trama-sage)"/>
      <path class="filo f3" d="M820 90 H930 C1030 90 1040 230 1140 230 H1240" stroke="var(--trama-terracotta)"/>
      <path class="filo f4" d="M1000 -40 C1000 40 1080 60 1150 60 H1240" stroke="var(--trama-amber)"/>
      <path class="filo f5" d="M930 300 C1010 300 1030 400 1120 400 H1240" stroke="var(--trama-sage)"/>
      ${
        // Il gruppo di sinistra solo su Paper: sulla testata scura a sinistra c'è il titolo.
        tono === 'chiaro'
          ? `<path class="filo f6" d="M-40 140 H60 C150 140 170 280 270 280" stroke="var(--trama-amber)"/>
      <path class="filo f7" d="M-40 470 C60 470 90 380 190 380 H230" stroke="var(--trama-terracotta)"/>
      <path class="filo f8" d="M-40 300 C40 300 60 230 130 230" stroke="var(--trama-sage)"/>`
          : ''
      }
    </g>
    <g class="nodi" fill="${nodo}">
      <circle cx="990" cy="470" r="15"/>
      <circle cx="930" cy="90" r="15"/>
      <circle cx="930" cy="300" r="15"/>
      <circle cx="1150" cy="60" r="12"/>
      ${tono === 'chiaro' ? `<circle cx="270" cy="280" r="15"/>
      <circle cx="230" cy="380" r="15"/>
      <circle cx="130" cy="230" r="12"/>` : ''}
    </g>
  </svg>`;
}

/** Separatore a filo: linea con una deviazione ortogonale. Solo decorazione. */
export function separatoreFilo(colore: 'amber' | 'sage' | 'terracotta' = 'amber'): string {
  return `
  <svg class="separatore-filo" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M2 6 H150 Q158 6 158 12 V12 Q158 18 166 18 H238" fill="none"
          stroke="var(--trama-${colore})" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
          vector-effect="non-scaling-stroke"/>
  </svg>`;
}

/**
 * Filo-progresso: linea Taupe, tratto Sage per la parte fatta, pallino all'estremo.
 * Sempre affiancato dal testo ("2 di 5 finali scoperti"): mai solo colore.
 */
export function filoProgresso(fatti: number, totale: number): string {
  const quota = totale > 0 ? fatti / totale : 0;
  const x = 5 + quota * 90; // da 5 a 95 nel viewBox 0..100
  return `
  <span class="filo-progresso">
    <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M5 6 H95" stroke="var(--trama-taupe)" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      ${fatti > 0 ? `<path d="M5 6 H${x.toFixed(1)}" stroke="var(--trama-sage)" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
    </svg>
    <span class="filo-progresso-nodo${fatti > 0 ? ' pieno' : ''}" style="left:calc(5% + ${(quota * 90).toFixed(1)}%)" aria-hidden="true"></span>
    <span class="filo-progresso-testo">${fatti} di ${totale} finali scoperti</span>
  </span>`;
}

/**
 * Filo teso della testata della finestra del finale, nel colore (semantico) dell'esito.
 * Si "tende" da sinistra a destra con un'animazione CSS di 400 ms.
 */
export function filoEsito(esito: string): string {
  return `
  <svg class="filo-esito" viewBox="0 0 400 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M4 6 H396" fill="none" stroke="var(--esito-${esito})" stroke-width="6" stroke-linecap="round"
          pathLength="100" vector-effect="non-scaling-stroke"/>
  </svg>`;
}
