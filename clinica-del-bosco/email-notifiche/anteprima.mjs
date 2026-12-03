/**
 * Genera le anteprime dei modelli con dati di esempio, per rileggerle nel
 * browser prima di metterle in produzione. I nomi sono inventati: nessun dato
 * reale di clienti finisce in un file del progetto.
 *
 *   node email-notifiche/anteprima.mjs [cartella]
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { componi } from './modello.mjs';

const ESEMPI = [
  [
    'prenotazione-visita',
    'prenotazione',
    {
      specie: 'cane',
      'nome-animale': 'Nina',
      'eta-animale': '8-12',
      motivo: 'check-up',
      dettagli: 'Negli ultimi giorni mangia meno e beve molto.',
      fascia: 'mattina',
      'data-1': '2026-12-11',
      'data-2': '2026-12-14',
      nome: 'Giulia Esposito',
      telefono: '+39 333 1234567',
      email: 'giulia.esposito@example.it',
      note: 'Preferirei non il lunedì.\nHo già fatto le analisi a settembre, posso portarle.',
      'consenso-gestione': 'si',
      'consenso-marketing': '',
    },
  ],
  [
    'prenotazione-urgenza',
    'prenotazione',
    {
      specie: 'gatto',
      'nome-animale': 'Otto',
      'eta-animale': '1-3',
      motivo: 'urgenza',
      fascia: 'sera',
      'data-1': '2026-12-04',
      nome: 'Paolo Ricciardi',
      telefono: '+39 340 7654321',
      note: 'Respira male da stanotte.',
      'consenso-gestione': 'si',
      'consenso-marketing': '',
    },
  ],
  [
    'caso-collega',
    'caso-collega',
    {
      medico: 'Dott.ssa Elena Marino',
      struttura: 'Ambulatorio Veterinario San Giorgio',
      telefono: '+39 081 1122334',
      email: 'elena.marino@example.it',
      specie: 'Cane',
      segnalamento: 'Meticcio, maschio castrato, 9 anni, 24 kg',
      prestazione: 'TC total body',
      urgenza: 'prioritaria',
      quesito:
        'Sospetta massa splenica, riscontro ecografico del 1/12. Emocromo nella norma, PT e aPTT in corso. Il paziente è stabile, in terapia con gastroprotettore.',
      'consenso-trattamento': 'si',
    },
  ],
  [
    'candidatura',
    'candidatura',
    {
      nome: 'Marco Serra',
      email: 'marco.serra@example.it',
      telefono: '+39 328 9988776',
      ruolo: 'Medico veterinario, pronto soccorso notturno',
      ordine: 'Napoli n. 0000',
      messaggio:
        'Lavoro da quattro anni in pronto soccorso e cerco una struttura con terapia intensiva. Sono disponibile per turni notturni e festivi.',
      consenso: 'si',
    },
  ],
];

const cartella = process.argv[2] ?? 'anteprime-email';
mkdirSync(cartella, { recursive: true });

const ricevuta = '3 dicembre 2026 alle 12:41';
for (const [file, modulo, dati] of ESEMPI) {
  const { oggetto, html } = componi(modulo, dati, ricevuta);
  writeFileSync(join(cartella, `${file}.html`), html);
  console.log(`${file}.html  →  oggetto: ${oggetto}`);
}
