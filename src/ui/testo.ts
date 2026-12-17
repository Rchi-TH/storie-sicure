// Piccole funzioni per i testi, condivise da tutte le schermate.

/**
 * Evita che un testo dello scenario venga interpretato come HTML.
 * Importante perché i file JSON li modificheranno le aziende.
 */
export function esc(testo: string): string {
  return String(testo)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
