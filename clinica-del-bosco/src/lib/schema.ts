/**
 * Generatori JSON-LD tipizzati. Nessuna stringa copiata a mano nei componenti:
 * ogni pagina compone gli oggetti qui definiti e li passa a <JsonLd />.
 * Espansi nelle fasi successive (MedicalWebPage, Physician, Offer, Article...).
 */
import {
  clinica,
  daConfermare,
  emailPrincipale,
  firmaTeam,
  geoDisponibile,
  indicazioniHref,
  sameAs,
  urlAssoluto,
  avvisoInCorso,
  conAvviso,
} from '@lib/clinica';
import { openingHoursSpecification } from '@lib/orari';
import type { Briciola } from '@lib/seo';

export type JsonLd = Record<string, unknown> & { '@context'?: string; '@type': string | string[] };

/**
 * Chiusura eccezionale per Google. Senza questo, i dati strutturati
 * continuano a dichiarare «aperto 24 ore su 24» e la scheda nei risultati di
 * ricerca lo ripete proprio nei giorni in cui non è vero — che è il posto
 * peggiore, perché molti leggono solo quello e non aprono il sito.
 *
 * In schema.org una chiusura si esprime come fascia con opens uguale a
 * closes, limitata alle date: è il modo documentato, non un espediente.
 */
function chiusuraEccezionale(): Record<string, unknown> {
  const avviso = avvisoInCorso();
  if (!avviso?.chiusa) return {};
  return {
    specialOpeningHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        opens: '00:00',
        closes: '00:00',
        validFrom: avviso.dal,
        validThrough: avviso.al,
      },
    ],
  };
}

const ID_ORGANIZZAZIONE = `${clinica.dominio.canonico}/#organizzazione`;
const ID_PRONTO_SOCCORSO = `${clinica.dominio.canonico}/pronto-soccorso#servizio`;
const ID_SITO = `${clinica.dominio.canonico}/#sito`;

/** Indirizzo postale condiviso da tutte le entità. */
export function postalAddress(): JsonLd {
  return {
    '@type': 'PostalAddress',
    streetAddress: `${clinica.indirizzo.via} ${clinica.indirizzo.civico}`,
    postalCode: clinica.indirizzo.cap,
    addressLocality: clinica.indirizzo.comune,
    addressRegion: clinica.indirizzo.provinciaEstesa,
    addressCountry: clinica.indirizzo.paese,
  };
}

/**
 * Entità principale: VeterinaryCare (sottotipo di MedicalOrganization e LocalBusiness).
 * Inclusa in ogni pagina tramite BaseLayout, con @id stabile per i riferimenti.
 */
export function veterinaryCare(estensioni: Record<string, unknown> = {}): JsonLd {
  const base: JsonLd = {
    '@context': 'https://schema.org',
    '@type': ['VeterinaryCare', 'MedicalOrganization', 'LocalBusiness'],
    '@id': ID_ORGANIZZAZIONE,
    name: clinica.nome,
    legalName: clinica.ragioneSociale,
    vatID: `IT${clinica.partitaIva}`,
    url: `${clinica.dominio.canonico}/`,
    logo: urlAssoluto('/og/logo.png'),
    image: urlAssoluto('/og/default.png'),
    description: clinica.descrizioneBreve,
    telephone: clinica.contatti.telefono.e164,
    email: emailPrincipale,
    address: postalAddress(),
    hasMap: indicazioniHref,
    priceRange: clinica.priceRange,
    currenciesAccepted: 'EUR',
    paymentAccepted: 'Cash, Credit Card, Debit Card',
    isAccessibleForFree: false,
    // Orari dell'ambulatorio sulla clinica; il pronto soccorso 24/7 è un reparto a parte.
    department: { '@id': ID_PRONTO_SOCCORSO },
    areaServed: clinica.areaServita.map((z) => ({
      '@type': z.tipo === 'comune' ? 'City' : 'Place',
      name: z.nome,
    })),
    sameAs,
    ...estensioni,
  };
  if (geoDisponibile) {
    base['geo'] = {
      '@type': 'GeoCoordinates',
      latitude: Number(clinica.geo.lat),
      longitude: Number(clinica.geo.lng),
    };
  }
  const orariAmbulatorio = openingHoursSpecification({
    ambulatorioConfermato: clinica.orari.ambulatorio.confermato,
    settimana: clinica.orari.ambulatorio.settimana,
  });
  if (orariAmbulatorio.length > 0) base['openingHoursSpecification'] = orariAmbulatorio;
  Object.assign(base, chiusuraEccezionale());
  if (!daConfermare(clinica.annoFondazione)) base['foundingDate'] = clinica.annoFondazione;
  return base;
}

/** WebSite con riferimento all'organizzazione (entità di brand per Google e sistemi AI). */
export function webSite(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': ID_SITO,
    url: `${clinica.dominio.canonico}/`,
    name: clinica.nome,
    inLanguage: 'it-IT',
    publisher: { '@id': ID_ORGANIZZAZIONE },
  };
}

/** BreadcrumbList a partire dalle briciole visibili (stessa fonte: mai disallineati). */
/**
 * `urlPagina` dà al nodo un `@id` stabile. Serve perché lo stesso percorso di
 * navigazione viene nominato due volte sulla stessa pagina — dal componente
 * visibile e dalla scheda MedicalWebPage — e senza identificatore un parser
 * vede due BreadcrumbList distinti invece di due menzioni dello stesso.
 */
export function breadcrumbList(briciole: Briciola[], urlPagina?: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    ...(urlPagina ? { '@id': `${urlAssoluto(urlPagina)}#briciole` } : {}),
    itemListElement: briciole.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: b.nome,
      item: urlAssoluto(b.href),
    })),
  };
}

/** WebPage generica collegata a organizzazione e sito. */
export function webPage(opzioni: {
  url: string;
  titolo: string;
  descrizione: string;
  tipo?: 'WebPage' | 'MedicalWebPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' | 'CollectionPage';
  dataPubblicazione?: string;
  dataModifica?: string;
}): JsonLd {
  const pagina: JsonLd = {
    '@context': 'https://schema.org',
    '@type': opzioni.tipo ?? 'WebPage',
    '@id': `${urlAssoluto(opzioni.url)}#pagina`,
    url: urlAssoluto(opzioni.url),
    name: opzioni.titolo,
    description: opzioni.descrizione,
    inLanguage: 'it-IT',
    isPartOf: { '@id': ID_SITO },
    about: { '@id': ID_ORGANIZZAZIONE },
  };
  if (opzioni.dataPubblicazione) pagina['datePublished'] = opzioni.dataPubblicazione;
  if (opzioni.dataModifica) pagina['dateModified'] = opzioni.dataModifica;
  return pagina;
}

/** MedicalWebPage per pagine servizio e pronto soccorso (con specialità e briciole). */
export function medicalWebPage(opzioni: {
  url: string;
  titolo: string;
  descrizione: string;
  briciole: Briciola[];
  specialita?: string | undefined;
  dataPubblicazione?: string;
  dataModifica?: string;
  autore?: { nome: string; url: string };
}): JsonLd {
  const pagina = webPage({ ...opzioni, tipo: 'MedicalWebPage' });
  pagina['audience'] = {
    '@type': 'PeopleAudience',
    audienceType: 'Proprietari di animali da compagnia',
  };
  pagina['medicalAudience'] = { '@type': 'MedicalAudience', audienceType: 'Patient' };
  if (opzioni.specialita) pagina['specialty'] = opzioni.specialita;
  if (opzioni.autore) {
    pagina['author'] = {
      '@type': 'Person',
      name: opzioni.autore.nome,
      url: urlAssoluto(opzioni.autore.url),
    };
    pagina['reviewedBy'] = pagina['author'];
  }
  // Citazione, non copia: il nodo completo lo pubblica il componente visibile.
  pagina['breadcrumb'] = { '@id': `${urlAssoluto(opzioni.url)}#briciole` };
  return pagina;
}

/** EmergencyService dedicato alla pagina /pronto-soccorso (h24, stessa sede). */
export function emergencyService(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'EmergencyService',
    '@id': ID_PRONTO_SOCCORSO,
    name: `Pronto soccorso veterinario 24h — ${clinica.nome}`,
    url: urlAssoluto('/pronto-soccorso'),
    telephone: clinica.contatti.telefono.e164,
    address: postalAddress(),
    openingHours: 'Mo-Su 00:00-23:59',
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59',
      },
    ],
    ...chiusuraEccezionale(),
    parentOrganization: { '@id': ID_ORGANIZZAZIONE },
    areaServed: clinica.areaServita.map((z) => ({ '@type': 'City', name: z.nome })),
    availableService: [
      { '@type': 'MedicalProcedure', name: 'Triage e stabilizzazione' },
      { '@type': 'MedicalProcedure', name: 'Terapia intensiva e ossigenoterapia' },
      { '@type': 'MedicalProcedure', name: "Chirurgia d'urgenza" },
      { '@type': 'MedicalTest', name: 'Esami di laboratorio in sede' },
      { '@type': 'ImagingTest', name: 'Radiologia digitale, ecografia, TC' },
    ],
  };
}

/** FAQPage da una lista domanda/risposta (le stesse coppie visibili nella pagina). */
export function faqPage(voci: Array<{ domanda: string; risposta: string }>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: voci.map((v) => ({
      '@type': 'Question',
      name: v.domanda,
      acceptedAnswer: { '@type': 'Answer', text: conAvviso(v.risposta) },
    })),
  };
}

/** Physician/Person per le schede équipe, con memberOf verso la clinica. */
export function physician(medico: {
  slug: string;
  nome: string;
  titolo: string;
  ruolo: string;
  specializzazioni: string[];
  numeroOrdine?: string | undefined;
  provinciaOrdine?: string | undefined;
  foto?: string;
}): JsonLd {
  const persona: JsonLd = {
    '@context': 'https://schema.org',
    '@type': ['Physician', 'Person'],
    '@id': `${urlAssoluto(`/equipe/${medico.slug}`)}#persona`,
    name: `${medico.titolo} ${medico.nome}`,
    givenName: medico.nome.split(' ')[0],
    familyName: medico.nome.split(' ').slice(1).join(' '),
    honorificPrefix: medico.titolo,
    jobTitle: medico.ruolo,
    url: urlAssoluto(`/equipe/${medico.slug}`),
    worksFor: { '@id': ID_ORGANIZZAZIONE },
    memberOf: { '@id': ID_ORGANIZZAZIONE },
    knowsAbout: medico.specializzazioni.filter((x) => !daConfermare(x)),
  };
  if (
    medico.numeroOrdine &&
    medico.provinciaOrdine &&
    !daConfermare(medico.numeroOrdine) &&
    !daConfermare(medico.provinciaOrdine)
  ) {
    persona['identifier'] = {
      '@type': 'PropertyValue',
      propertyID: `Ordine dei Medici Veterinari di ${medico.provinciaOrdine}`,
      value: medico.numeroOrdine,
    };
    persona['memberOf'] = [
      { '@id': ID_ORGANIZZAZIONE },
      {
        '@type': 'Organization',
        name: `Ordine dei Medici Veterinari della Provincia di ${medico.provinciaOrdine}`,
      },
    ];
  }
  if (medico.foto) persona['image'] = urlAssoluto(medico.foto);
  return persona;
}

/** Article (MedicalScholarlyArticle no: è divulgativo) firmato dal team, con date. */
export function article(opzioni: {
  url: string;
  titolo: string;
  descrizione: string;
  dataPubblicazione: string;
  dataModifica: string;
  immagine?: string;
  tag?: string[];
  parole?: number;
}): JsonLd {
  const art: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${urlAssoluto(opzioni.url)}#articolo`,
    headline: opzioni.titolo,
    description: opzioni.descrizione,
    url: urlAssoluto(opzioni.url),
    mainEntityOfPage: { '@id': `${urlAssoluto(opzioni.url)}#pagina` },
    inLanguage: 'it-IT',
    datePublished: opzioni.dataPubblicazione,
    dateModified: opzioni.dataModifica,
    author: { '@type': 'Organization', name: firmaTeam, url: urlAssoluto('/equipe') },
    publisher: { '@id': ID_ORGANIZZAZIONE },
    image: urlAssoluto(opzioni.immagine ?? '/og/default.png'),
    isAccessibleForFree: true,
  };
  if (opzioni.tag?.length) art['keywords'] = opzioni.tag.join(', ');
  if (opzioni.parole) art['wordCount'] = opzioni.parole;
  return art;
}

/** MedicalProcedure/MedicalTest per un servizio, agganciato all'organizzazione. */
export function servizioMedico(opzioni: {
  url: string;
  nome: string;
  descrizione: string;
  tipo?:
    | 'MedicalProcedure'
    | 'MedicalTest'
    | 'MedicalTherapy'
    | 'ImagingTest'
    | 'DiagnosticProcedure'
    | undefined;
  specialita?: string | undefined;
}): JsonLd {
  const s: JsonLd = {
    '@context': 'https://schema.org',
    '@type': opzioni.tipo ?? 'MedicalProcedure',
    '@id': `${urlAssoluto(opzioni.url)}#servizio`,
    name: opzioni.nome,
    description: opzioni.descrizione,
    url: urlAssoluto(opzioni.url),
    provider: { '@id': ID_ORGANIZZAZIONE },
  };
  if (opzioni.specialita) s['relevantSpecialty'] = opzioni.specialita;
  return s;
}

export { ID_ORGANIZZAZIONE, ID_SITO };
