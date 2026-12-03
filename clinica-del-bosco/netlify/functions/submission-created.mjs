/**
 * Netlify chiama questa funzione da sola a ogni richiesta inviata da un modulo
 * del sito: il nome del file è l'evento (`submission-created`), non serve
 * configurare nulla nel pannello.
 *
 * Qui dentro succede una cosa sola: la richiesta diventa l'email che la
 * reception deve leggere, usando gli stessi modelli del progetto. L'invio vero
 * lo fa n8n, che ha le credenziali della casella e tiene il registro: a questa
 * funzione basta consegnargli l'email già composta.
 *
 * Perché la composizione sta qui e non dentro n8n: il modello vive nel
 * repository, dove si rilegge, si prova e si versiona. Tenerne una copia
 * incollata in un nodo significherebbe due verità che prima o poi divergono.
 *
 * Se qualcosa non funziona — variabile mancante, n8n irraggiungibile — la
 * funzione lo scrive nei log e risponde comunque 200: la richiesta è già
 * salvata nell'archivio Netlify, e un errore qui non deve farla sparire né
 * far ritentare l'invio all'infinito.
 */
import { componi, dataIt, leggibile } from '../../email-notifiche/modello.mjs';

/** Le colonne del registro: le stesse per i tre moduli, così si legge un foglio solo. */
function riga(modulo, d, ricevuta, urgente) {
  const riferimento =
    modulo === 'prenotazione'
      ? [leggibile('specie', d.specie), d['nome-animale']].filter(Boolean).join(' ')
      : modulo === 'caso-collega'
        ? (d.struttura ?? '')
        : (d.ruolo ?? '');
  const richiesta =
    modulo === 'prenotazione'
      ? leggibile('motivo', d.motivo)
      : modulo === 'caso-collega'
        ? (d.prestazione ?? '')
        : 'Candidatura';
  const preferenza =
    modulo === 'prenotazione'
      ? [leggibile('fascia', d.fascia), dataIt(d['data-1']), dataIt(d['data-2'])]
          .filter(Boolean)
          .join(' · ')
      : modulo === 'caso-collega'
        ? leggibile('urgenza', d.urgenza)
        : '';
  return {
    Ricevuta: ricevuta,
    Modulo: modulo,
    Chi: d.nome ?? d.medico ?? '',
    Telefono: d.telefono ?? '',
    Email: d.email ?? '',
    Riferimento: riferimento,
    Richiesta: richiesta,
    Preferenza: preferenza,
    Note: d.note ?? d.quesito ?? d.messaggio ?? '',
    Urgente: urgente ? 'SÌ' : '',
    Stato: 'Da richiamare',
  };
}

export default async (req) => {
  const destinazione = process.env.N8N_WEBHOOK_RICHIESTE;

  let evento;
  try {
    evento = await req.json();
  } catch {
    console.error('[notifica] corpo della richiesta illeggibile');
    return new Response('ok');
  }

  const invio = evento?.payload ?? evento ?? {};
  const modulo = invio.form_name ?? invio.data?.['form-name'];
  const dati = invio.data ?? {};

  if (!modulo) {
    console.error('[notifica] richiesta senza nome del modulo, niente da comporre');
    return new Response('ok');
  }

  const ricevuta = new Date(invio.created_at ?? Date.now()).toLocaleString('it-IT', {
    timeZone: 'Europe/Rome',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  let composta;
  try {
    composta = componi(modulo, dati, ricevuta);
  } catch (errore) {
    // Modulo nuovo senza modello: meglio un avviso spoglio che nessun avviso.
    console.error(`[notifica] nessun modello per "${modulo}": ${errore.message}`);
    composta = {
      oggetto: `Richiesta dal sito · modulo ${modulo}`,
      html: `<pre>${JSON.stringify(dati, null, 2)}</pre>`,
    };
  }

  const urgente =
    (modulo === 'prenotazione' && dati.motivo === 'urgenza') ||
    (modulo === 'caso-collega' && dati.urgenza === 'urgente');

  if (!destinazione) {
    console.error('[notifica] manca la variabile N8N_WEBHOOK_RICHIESTE: nessun invio');
    return new Response('ok');
  }

  try {
    const risposta = await fetch(destinazione, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        modulo,
        oggetto: composta.oggetto,
        html: composta.html,
        urgente,
        ...riga(modulo, dati, ricevuta, urgente),
      }),
    });
    if (!risposta.ok) {
      console.error(`[notifica] n8n ha risposto ${risposta.status}`);
    }
  } catch (errore) {
    console.error(`[notifica] n8n irraggiungibile: ${errore.message}`);
  }

  return new Response('ok');
};
