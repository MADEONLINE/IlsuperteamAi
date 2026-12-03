/**
 * Email di notifica interna: una richiesta dal sito, pronta da lavorare.
 *
 * Netlify manda un suo avviso in testo semplice, non personalizzabile. Questo
 * modulo compone l'email che vogliamo davvero: la costruisce chi riceve il
 * webhook del modulo (flusso n8n o funzione) e la invia alla reception.
 *
 * Tre criteri, in quest'ordine:
 * 1. Si capisce da quale modulo arriva prima di leggere: colore e titolo della
 *    testata cambiano per modulo, il rosso è riservato alle urgenze.
 * 2. Quello che serve per agire sta in alto: nome, telefono cliccabile e la
 *    cosa chiesta. Il resto è consultazione.
 * 3. Niente campi vuoti: i facoltativi non compilati spariscono invece di
 *    riempire la pagina di trattini.
 *
 * Vincoli delle email: tabelle, stili in linea, nessuna variabile CSS, nessun
 * font esterno, larghezza 600px. L'impaginazione regge anche con le immagini
 * bloccate, perché il logo è decorativo e mai portatore di informazione.
 */

const C = {
  bosco: '#24603c',
  boscoScuro: '#17402a',
  petrolio: '#0c4e58',
  petrolioScuro: '#063c46',
  oro: '#c9a87e',
  oroScuro: '#634d2e',
  urgenza: '#b93a0b',
  urgenzaTenue: '#fdeee6',
  crema: '#f5f7f4',
  cremaTinta: '#e3e9e4',
  bordo: '#d0dbd5',
  bianco: '#ffffff',
  testo: '#182f2a',
  testoSecondario: '#3f524c',
  testoTenue: '#8aa09b',
};

const SITO = 'https://clinicaveterinariadelbosco.it';
const PANNELLO = 'https://app.netlify.com/projects/anteprima-clinica-del-bosco/forms';
const TELEFONO_CLINICA = '081 7763859';

/** I moduli salvano codici: qui tornano parole che si leggono. */
const ETICHETTE = {
  specie: {
    cane: 'Cane',
    gatto: 'Gatto',
    coniglio: 'Coniglio',
    esotico: 'Altro animale esotico',
  },
  'eta-animale': {
    cucciolo: 'Meno di 1 anno',
    '1-3': 'Da 1 a 3 anni',
    '4-7': 'Da 4 a 7 anni',
    '8-12': 'Da 8 a 12 anni',
    'oltre-12': 'Più di 12 anni',
    'non-so': 'Età non nota',
  },
  motivo: {
    visita: 'Visita generale o controllo',
    vaccino: 'Vaccinazione o profilassi antiparassitaria',
    'check-up': 'Check-up con esami del sangue',
    chirurgia: 'Chirurgia o sterilizzazione',
    'tc-diagnostica': 'TC, ecografia o radiografia',
    dermatologia: 'Pelle, orecchie, prurito',
    ortopedia: 'Zoppia, articolazioni',
    odontostomatologia: 'Denti e bocca',
    oncologia: 'Oncologia',
    esotici: 'Coniglio o animale esotico',
    altro: 'Altro (vedi note)',
    urgenza: "È un'urgenza",
  },
  fascia: { mattina: 'Mattina', pomeriggio: 'Pomeriggio', sera: 'Sera' },
  urgenza: {
    programmabile: 'Programmabile, entro 7 giorni',
    prioritaria: 'Prioritaria, entro 48 ore',
    urgente: 'Urgente, oggi',
  },
};

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const leggibile = (campo, valore) => ETICHETTE[campo]?.[valore] ?? valore;

/** 2026-12-27 → 27/12/2026. Una data ISO in un'email interna si legge male. */
const dataIt = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

/** Numero pronto da toccare sul telefono: niente spazi nell'href. */
const telLink = (n, colore) => {
  const pulito = String(n ?? '').replace(/[^\d+]/g, '');
  return `<a href="tel:${esc(pulito)}" style="color:${colore};text-decoration:none;font-weight:700;">${esc(n)}</a>`;
};

const mailLink = (e, colore) =>
  `<a href="mailto:${esc(e)}" style="color:${colore};text-decoration:underline;">${esc(e)}</a>`;

/* ---------- Mattoni dell'impaginazione ---------- */

function riga(etichetta, valore) {
  if (valore === undefined || valore === null || String(valore).trim() === '') return '';
  return `
            <tr>
              <td style="padding:12px 0 4px;border-top:1px solid ${C.cremaTinta};font:600 11px/1.3 Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${C.testoTenue};">${esc(etichetta)}</td>
            </tr>
            <tr>
              <td style="padding:0 0 12px;font:400 16px/1.45 Helvetica,Arial,sans-serif;color:${C.testo};">${valore}</td>
            </tr>`;
}

function bloccoTesto(etichetta, valore) {
  if (!valore || !String(valore).trim()) return '';
  const righe = esc(valore).replace(/\r?\n/g, '<br />');
  return `
            <tr>
              <td style="padding:12px 0 4px;border-top:1px solid ${C.cremaTinta};font:600 11px/1.3 Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${C.testoTenue};">${esc(etichetta)}</td>
            </tr>
            <tr>
              <td style="padding:0 0 12px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                  <tr><td style="background:${C.crema};border-left:3px solid ${C.oro};padding:12px 14px;font:400 15px/1.55 Helvetica,Arial,sans-serif;color:${C.testoSecondario};">${righe}</td></tr>
                </table>
              </td>
            </tr>`;
}

function consensi(voci) {
  const elenco = voci
    .map(
      ([testo, dato]) =>
        `<span style="white-space:nowrap;">${dato ? '&#10003;' : '&#10007;'} ${esc(testo)}</span>`,
    )
    .join('&nbsp;&nbsp;·&nbsp;&nbsp;');
  return `
            <tr>
              <td style="padding:14px 0 0;border-top:1px solid ${C.cremaTinta};font:400 13px/1.5 Helvetica,Arial,sans-serif;color:${C.testoSecondario};">${elenco}</td>
            </tr>`;
}

/** Testata: marchio, modulo di provenienza, titolo. Il rosso solo per le urgenze. */
function testata({ accento, occhiello, titolo, allarme }) {
  return `
      <tr>
        <td style="background:${allarme ? C.urgenza : accento};padding:22px 28px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            <tr>
              <td width="48" valign="middle" style="padding-right:14px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="48" height="48" align="center" valign="middle" style="width:48px;height:48px;background:#ffffff;border-radius:10px;">
                      <img src="${SITO}/og/logo.png" width="38" height="38" alt="" style="display:block;width:38px;height:38px;border:0;" />
                    </td>
                  </tr>
                </table>
              </td>
              <td valign="middle">
                <div style="font:700 10px/1.4 Helvetica,Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.72);">Clinica Veterinaria del Bosco &nbsp;·&nbsp; ${esc(occhiello)}</div>
                <div style="font:700 21px/1.3 Helvetica,Arial,sans-serif;color:#ffffff;padding-top:3px;">${esc(titolo)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr><td style="background:${C.oro};height:3px;line-height:3px;font-size:0;">&nbsp;</td></tr>`;
}

/** Fascia d'allarme: compare solo quando la richiesta non può aspettare. */
function fasciaAllarme(testo) {
  return `
      <tr>
        <td style="background:${C.urgenzaTenue};padding:14px 28px;font:700 15px/1.4 Helvetica,Arial,sans-serif;color:${C.urgenza};">
          ${esc(testo)}
        </td>
      </tr>`;
}

/** Quello su cui si agisce: chi è, che numero ha, cosa ha chiesto. */
function focus({ accento, nome, telefono, sotto }) {
  return `
      <tr>
        <td style="background:${C.crema};padding:22px 28px;">
          <div style="font:700 24px/1.25 Helvetica,Arial,sans-serif;color:${C.testo};">${esc(nome)}</div>
          ${telefono ? `<div style="padding-top:8px;font:400 21px/1.3 Helvetica,Arial,sans-serif;">${telLink(telefono, accento)}</div>` : ''}
          ${sotto ? `<div style="padding-top:10px;font:400 15px/1.5 Helvetica,Arial,sans-serif;color:${C.testoSecondario};">${sotto}</div>` : ''}
        </td>
      </tr>`;
}

function piede({ ricevuta, modulo }) {
  return `
      <tr>
        <td style="background:${C.petrolioScuro};padding:18px 28px;font:400 12px/1.6 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.72);">
          Ricevuta il ${esc(ricevuta)} dal modulo <strong style="color:#ffffff;">${esc(modulo)}</strong> di ${esc(SITO.replace('https://', ''))}.<br />
          <a href="${PANNELLO}" style="color:${C.oro};text-decoration:underline;">Apri l'archivio delle richieste</a> &nbsp;·&nbsp; Contiene dati personali: non inoltrare fuori dalla clinica.
        </td>
      </tr>`;
}

function involucro({ anteprima, contenuto }) {
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>Richiesta dal sito</title>
</head>
<body style="margin:0;padding:0;background:${C.cremaTinta};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(anteprima)}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${C.cremaTinta};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:600px;max-width:100%;background:${C.bianco};border:1px solid ${C.bordo};border-radius:14px;overflow:hidden;">
${contenuto}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/* ---------- Un modello per modulo ---------- */

function prenotazione(d, ricevuta) {
  const urgente = d.motivo === 'urgenza';
  const quando = [
    d.fascia ? leggibile('fascia', d.fascia) : '',
    d['data-1'] ? dataIt(d['data-1']) : '',
    d['data-2'] ? `in alternativa ${dataIt(d['data-2'])}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const animale = [
    d.specie ? leggibile('specie', d.specie) : '',
    d['nome-animale'] ? `<strong>${esc(d['nome-animale'])}</strong>` : '',
    d['eta-animale'] ? `(${esc(leggibile('eta-animale', d['eta-animale']))})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const corpo = `
      <tr>
        <td style="padding:24px 28px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            ${riga('Animale', animale)}
            ${riga('Motivo della visita', esc(leggibile('motivo', d.motivo)))}
            ${bloccoTesto('Dettagli indicati dal proprietario', d.dettagli)}
            ${riga('Quando preferisce', esc(quando))}
            ${riga('Email', d.email ? mailLink(d.email, C.boscoScuro) : '')}
            ${bloccoTesto('Note per la reception', d.note)}
            ${consensi([
              ['Consenso al ricontatto', d['consenso-gestione'] === 'si'],
              ['Consenso a comunicazioni', d['consenso-marketing'] === 'si'],
            ])}
          </table>
        </td>
      </tr>`;

  return {
    oggetto: urgente
      ? `URGENZA dal sito · ${d.nome} · ${d.telefono}`
      : `Richiesta visita · ${d.nome}${d['nome-animale'] ? ` (${leggibile('specie', d.specie)} ${d['nome-animale']})` : ''}${quando ? ` · ${quando}` : ''}`,
    html: involucro({
      anteprima: `${d.nome} — ${leggibile('motivo', d.motivo)}${quando ? ` — ${quando}` : ''}`,
      contenuto:
        testata({
          accento: C.bosco,
          occhiello: 'Prenotazione',
          titolo: urgente ? 'Urgenza segnalata dal sito' : 'Richiesta di appuntamento',
          allarme: urgente,
        }) +
        (urgente
          ? fasciaAllarme(
              `Ha scelto «È un'urgenza»: richiamare subito. Se non risponde, il nostro numero è ${TELEFONO_CLINICA}.`,
            )
          : '') +
        focus({
          accento: C.boscoScuro,
          nome: d.nome,
          telefono: d.telefono,
          sotto: [leggibile('motivo', d.motivo), quando].filter(Boolean).join(' &nbsp;·&nbsp; '),
        }) +
        corpo +
        piede({ ricevuta, modulo: 'prenotazione' }),
    }),
  };
}

function casoCollega(d, ricevuta) {
  const urgente = d.urgenza === 'urgente';
  const corpo = `
      <tr>
        <td style="padding:24px 28px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            ${riga('Struttura', esc(d.struttura))}
            ${riga('Email', d.email ? mailLink(d.email, C.petrolio) : '')}
            ${riga('Paziente', [esc(d.specie), esc(d.segnalamento)].filter(Boolean).join(' · '))}
            ${riga('Prestazione richiesta', esc(d.prestazione))}
            ${riga('Urgenza', esc(leggibile('urgenza', d.urgenza)))}
            ${bloccoTesto('Quesito clinico e anamnesi', d.quesito)}
            ${riga('Allegati', d.allegati ? `<a href="${esc(d.allegati)}" style="color:${C.petrolio};">Scarica il file inviato</a>` : '')}
            ${consensi([['Consenso al trattamento dei dati', d['consenso-trattamento'] === 'si']])}
          </table>
        </td>
      </tr>`;

  return {
    oggetto: urgente
      ? `URGENTE · Caso da collega · ${d.medico} · ${d.prestazione}`
      : `Caso da collega · ${d.medico}${d.struttura ? ` (${d.struttura})` : ''} · ${d.prestazione}`,
    html: involucro({
      anteprima: `${d.medico} — ${d.prestazione} — ${leggibile('urgenza', d.urgenza)}`,
      contenuto:
        testata({
          accento: C.petrolio,
          occhiello: 'Per i colleghi',
          titolo: 'Caso inviato da un collega',
          allarme: urgente,
        }) +
        (urgente
          ? fasciaAllarme(
              'Segnalato come urgente per oggi: richiamare il collega appena possibile.',
            )
          : '') +
        focus({
          accento: C.petrolio,
          nome: d.medico,
          telefono: d.telefono,
          sotto: [esc(d.prestazione), esc(leggibile('urgenza', d.urgenza))]
            .filter(Boolean)
            .join(' &nbsp;·&nbsp; '),
        }) +
        corpo +
        piede({ ricevuta, modulo: 'caso-collega' }),
    }),
  };
}

function candidatura(d, ricevuta) {
  const corpo = `
      <tr>
        <td style="padding:24px 28px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            ${riga('Email', d.email ? mailLink(d.email, C.oroScuro) : '')}
            ${riga('Iscrizione all’Ordine', esc(d.ordine))}
            ${bloccoTesto('Messaggio', d.messaggio)}
            ${consensi([['Consenso al trattamento dei dati', d.consenso === 'si']])}
          </table>
        </td>
      </tr>`;

  return {
    oggetto: `Candidatura · ${d.nome}${d.ruolo ? ` · ${d.ruolo}` : ''}`,
    html: involucro({
      anteprima: `${d.nome} — ${d.ruolo ?? 'candidatura spontanea'}`,
      contenuto:
        testata({
          accento: C.oroScuro,
          occhiello: 'Lavora con noi',
          titolo: 'Nuova candidatura',
          allarme: false,
        }) +
        focus({
          accento: C.oroScuro,
          nome: d.nome,
          telefono: d.telefono,
          sotto: esc(d.ruolo ?? ''),
        }) +
        corpo +
        piede({ ricevuta, modulo: 'candidatura' }),
    }),
  };
}

const MODELLI = { prenotazione, 'caso-collega': casoCollega, candidatura };

/**
 * @param {string} modulo  nome del modulo Netlify
 * @param {object} dati    il campo `data` della richiesta
 * @param {string} ricevuta data e ora già formattate
 * @returns {{oggetto: string, html: string}}
 */
export function componi(modulo, dati, ricevuta) {
  const modello = MODELLI[modulo];
  if (!modello) throw new Error(`Nessun modello per il modulo "${modulo}"`);
  return modello(dati, ricevuta);
}

export { C, ETICHETTE, dataIt, leggibile };
