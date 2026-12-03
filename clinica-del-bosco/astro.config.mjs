// @ts-check
import { defineConfig } from 'astro/config';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, readFileSync } from 'node:fs';
import clinica from './src/data/clinica.json' with { type: 'json' };

/**
 * Schede dell'équipe ancora da validare. Il sito le pubblica con `noindex`
 * finché il medico non ha riletto il proprio testo e dato il consenso, e
 * vanno tolte anche dalla sitemap: dire a un motore «indicizza questa pagina»
 * e insieme «non indicizzarla» è una contraddizione, che Search Console
 * riporta come errore di indicizzazione. Chi guarda il rapporto vede decine
 * di pagine in errore e non distingue più un problema vero da questo.
 *
 * `daValidare` vale true anche quando il campo manca, come da schema: qui si
 * esclude quindi tutto ciò che non dichiara esplicitamente `false`.
 */
/**
 * Data di ultima revisione per le pagine che ne hanno una dichiarata. Finisce
 * nella sitemap come `lastmod`: è l'unico dei tre campi facoltativi che Google
 * dice di usare davvero — `changefreq` e `priority` li ignora da anni — e serve
 * a far ripassare il crawler quando un contenuto cambia.
 *
 * Solo date vere: una data inventata, o uguale per tutte le pagine, vale meno
 * di nessuna data, perché il motore smette di fidarsi del segnale.
 */
/**
 * @param {string} cartella - sottocartella di src/content
 * @param {string} prefissoUrl - percorso pubblico corrispondente
 * @returns {Array<[string, string]>} coppie percorso → data di revisione
 */
function revisioni(cartella, prefissoUrl) {
  /** @type {Array<[string, string]>} */
  const voci = [];
  for (const file of readdirSync(`./src/content/${cartella}`)) {
    if (!file.endsWith('.md')) continue;
    const testo = readFileSync(`./src/content/${cartella}/${file}`, 'utf8');
    const trovata = /^dataRevisione:\s*(\d{4}-\d{2}-\d{2})/m.exec(testo);
    const data = trovata?.[1];
    if (data) voci.push([`${prefissoUrl}/${file.replace(/\.md$/, '')}`, data]);
  }
  return voci;
}

const ULTIMA_REVISIONE = new Map([
  ...revisioni('servizi', '/servizi'),
  ...revisioni('articoli', '/magazine'),
  ...revisioni('campagne', '/campagne'),
]);

const EQUIPE_NON_INDICIZZABILE = new Set(
  readdirSync('./src/content/equipe')
    .filter((file) => file.endsWith('.md'))
    .filter(
      (file) =>
        !/^daValidare:\s*false\s*$/m.test(readFileSync(`./src/content/equipe/${file}`, 'utf8')),
    )
    .map((file) => `/equipe/${file.replace(/\.md$/, '')}`),
);

/**
 * Configurazione Astro — Clinica Veterinaria del Bosco.
 * Ogni scelta è motivata nel README (§ "Decisioni tecniche").
 */
export default defineConfig({
  // Dominio canonico unico (vedi redirects.map e TODO-DATI.md).
  site: clinica.dominio.canonico,
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file', // /servizi/chirurgia.html → URL /servizi/chirurgia (senza slash finale)
    // Foglio di stile esterno, non inline. Con la CSP nativa Astro calcola l'hash
    // dello <style> pagina per pagina: dopo una navigazione lato client del
    // ClientRouter resta in vigore la CSP del documento iniziale, che non
    // contiene l'hash della pagina di arrivo, e il browser rifiuta gli stili
    // lasciando la pagina senza formattazione. Un file esterno ricade su
    // 'self', vale per tutte le pagine e viene messo in cache una volta sola.
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  markdown: {
    // Nessun blocco di codice nei contenuti: disattivato per evitare stili inline incompatibili con la CSP.
    syntaxHighlight: false,
  },
  // Prefetch disattivato: la catena page.js → prefetch.js aggiungeva un round trip nel grafo LCP
  // simulato da Lighthouse; il ClientRouter mantiene comunque le transizioni di vista.
  prefetch: false,
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
    responsiveStyles: true,
    layout: 'constrained',
  },
  security: {
    // CSP con hash degli script e degli stili inline, generata da Astro ad ogni build.
    // Gli header HTTP (netlify.toml / vercel.json) aggiungono frame-ancestors e le altre direttive.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://plausible.io",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        'upgrade-insecure-requests',
      ],
      scriptDirective: {
        resources: ["'self'", 'https://plausible.io'],
      },
      styleDirective: {
        resources: ["'self'"],
      },
    },
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const percorso = new URL(page).pathname.replace(/\/$/, '');
        return !/\/(grazie|404)$/.test(percorso) && !EQUIPE_NON_INDICIZZABILE.has(percorso);
      },
      changefreq: 'weekly',
      priority: 0.7,
      serialize(item) {
        const percorso = new URL(item.url).pathname.replace(/\/$/, '');
        const revisione = ULTIMA_REVISIONE.get(percorso);
        if (revisione) item.lastmod = `${revisione}T00:00:00+01:00`;
        // Priorità più alta per le pagine commercialmente critiche.
        if (
          /\/(pronto-soccorso|prenota)$/.test(item.url) ||
          item.url === `${clinica.dominio.canonico}/`
        ) {
          item.priority = 1.0;
          item.changefreq = ChangeFreqEnum.DAILY;
        }
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
