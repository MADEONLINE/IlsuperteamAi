# BRIEF-FOTO — servizio fotografico per il sito

Direzione: **fiducia clinica, non tenerezza da pet shop**. Luce naturale o morbida, ambienti reali,
persone vere al lavoro. Niente stock, niente animali "in posa" con fiocchi. Orientamento indicato
per ogni scatto; consegnare in JPEG massima qualità, lato lungo ≥ 3000 px. I placeholder nel sito
riportano il numero dello scatto: sostituire il file e aggiornare la pagina.

Consenso: per ogni proprietario e animale ripreso, liberatoria scritta. Per l'équipe, liberatoria
per uso sul sito e sui social.

## Stato al 25 novembre 2026

Arrivato il servizio fotografico reale (41 scatti del 3 novembre 2026, Canon EOS R). Sono **foto
reali** gli scatti 03, 04, 05, 06, 07, 08, 10, 16, 31, 33, 35, 36, 37, 38, 39, 41, 43, 44, il nuovo
45 (sala terapie) e i ritratti 51 (Dario Ferrari), 52 (Isabella Rosapane), 53 (Antonella Sergio) e
55 (Flavia Cardaropoli), 56 (Rachele Casciello). Lo scatto 33 (contatti) usa la foto di gruppo dell'équipe, perché nel
servizio non c'è la reception. Nelle schede orizzontali (4:3) degli elenchi dei servizi le foto verticali
hanno un fuoco dedicato (`N@4/3` in `fuochi`); esotici e cardiologia usano una foto diversa
nella scheda (campo `scattoScheda`): 47 testuggine e 48 Dott.ssa Sergio con il paziente. Nella
scheda larga della home gli esotici usano il coniglio (46). La scheda «Ricovero e terapia
intensiva» usa il tecnico con il chihuahua (35): nella foto della gabbia a ossigeno il gattino
non si vedeva. La sezione struttura della home e la scheda «Due sale chirurgiche» usano il
Dott. Ferrari alla stazione di anestesia (36) al posto del tavolo operatorio con i tubi in
vista; la sala terapie (45) è ritagliata sulla parte ordinata. Criterio: ogni foto deve
trasmettere ordine, pulizia e professionalità. Ogni foto è verificata a vista su desktop
(1440) e mobile (375).
Il ritratto del Dott. Alessandro Sica (54) è arrivato a parte via WhatsApp (1066×1600 px, scatto dello
stesso set): sulla casacca sono state ritoccate alcune macchie scure e il fuoco parte dall'alto
perché l'inquadratura è stretta. Il riquadro «Dove siamo» della home non usa più la mappa
disegnata (32): mostra l'ingresso reale (44) in verticale 4:5, con insegna, cartello H24 e civico 12;
anche la pagina Contatti, accanto a «Come arrivare», mostra l'ingresso (44, 4:5, con didascalia)
al posto della mappa: la mappa disegnata (32) non è più usata.
Aggiornamento 25/11 sera (richieste di Marta):

- testata della home con la foto del team (33): intera in alto su mobile, a destra su desktop, testi a sinistra;
- i volti dei quattro soci hanno la stessa scala. Rosapane (52) è stata allontanata: i bordi
  laterali e in alto (sfondo, maniche, gomiti) sono stati estesi con Nano Banana Pro su ElevenLabs e la foto
  originale è stata rimessa sopra, quindi volto e figura sono quelli dello scatto. Sergio (53) è
  stata riquadrata più stretta dall'originale 037, Sica (54) appena più stretta;
- «La struttura»: tolta la sala d'attesa, la scheda «Due sale chirurgiche» mostra l'intervento
  in corso (scatto 03), «Chi siamo» mostra la foto del team (34);
- Contatti: tolta la foto del team, resta l'ingresso (44).
  Il punto di fuoco di ogni foto è in `src/lib/scatti.ts` (`fuochi`).
  Le liberatorie delle persone riconoscibili sono state confermate da Marta Dessena il 25/11/2026.
  Gli originali stanno in `~/Desktop/scrivania/da verificare e ulire/foto clinica del bosco/`; il
  confronto con le immagini generate è in `docs/proposta-foto/`.

Restano generati: 01, 02, 09, 11–15, 17–30, 32, 34, 40, 42, e i ritratti 57–71 (32 non più usato). Per questo
l'avviso sulle immagini generate con l'AI resta nel piè di pagina.

## Stato al 11 settembre 2026

Gli scatti di ambiente, attrezzatura, gesto clinico e campagna sono già disponibili come **immagini
generate** in `src/assets/img/scatto-NN-*.jpg` (1600–2000 px di lato lungo), coerenti per palette e
luce e prive di volti riconoscibili. Servono come base di lavoro e vanno **sostituite dalle foto
reali** quando il servizio fotografico è pronto: stesso numero di scatto, stesso nome file.

**Non generati e non generabili**: gli scatti 51–71 (ritratti dei 21 medici) e gli scatti 01 e 44
nella versione definitiva (facciata e insegna reali della clinica). Dove il sito cita un
professionista per nome deve comparire la sua fotografia vera.

La numerazione dei riquadri segue i contenuti: 02–20 le pagine servizio, 21–26 gli articoli,
27–30 le campagne, 31–40 le pagine istituzionali, 41–43 i servizi aggiunti, 44 la facciata di
giorno, 51–71 i ritratti. Il file in `src/assets/img/` va nominato `scatto-NN-descrizione.jpg`:
il sito lo aggancia da solo al riquadro corrispondente.

Il piede pagina del sito riporta l'avviso sulle immagini generate con l'ausilio dell'AI.

| #     | Soggetto                                                                                                                             | Taglio           | Uso                                         | Note                                                                                                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 01    | Ingresso della clinica **di notte**, insegna accesa, porta illuminata                                                                | Verticale 4:5    | Hero home                                   | È la foto più importante: deve dire "siamo aperti adesso". Blue hour, luci interne accese                                            |
| 02    | Accettazione notturna: medico o assistente che accoglie un proprietario con trasportino                                              | Orizzontale 3:2  | Pagina pronto soccorso, servizio PS         | Espressioni calme e attente, no drammaticità                                                                                         |
| 03    | Sala chirurgica con chirurgo e assistente al lavoro (dettaglio mani, strumenti)                                                      | Orizzontale 4:3  | Servizio chirurgia                          | Attenzione a privacy e sterilità; nessun sangue in evidenza                                                                          |
| 04    | La TAC con un paziente posizionato (o vuota, illuminata) e tecnico alla console                                                      | Orizzontale 4:3  | Servizio TAC, area colleghi                 | È il differenziale della clinica: scatto pulito, macchina protagonista                                                               |
| 05    | Ecografia in corso: medico, monitor, proprietario accanto                                                                            | Orizzontale 4:3  | Diagnostica per immagini                    | Monitor leggibile                                                                                                                    |
| 06    | Laboratorio: analizzatori, provette, mano che carica un campione                                                                     | Orizzontale 4:3  | Laboratorio analisi                         | Dettaglio ravvicinato, luce fredda ok                                                                                                |
| 07    | Terapia intensiva: gabbia a ossigeno con paziente monitorato, medico che controlla                                                   | Orizzontale 4:3  | Degenza e terapia intensiva                 | Sobrio, mai pietistico                                                                                                               |
| 08    | Vaccinazione di un cucciolo con il proprietario che lo tiene                                                                         | Orizzontale 4:3  | Medicina preventiva, Piani Salute           | Serenità, contatto visivo medico-proprietario                                                                                        |
| 09    | Visita ortopedica: manipolazione di un arto su tavolo                                                                                | Orizzontale 4:3  | Ortopedia                                   |                                                                                                                                      |
| 10    | Medico che osserva vetrini al microscopio / consulto oncologico con referto                                                          | Orizzontale 4:3  | Oncologia, citologia                        |                                                                                                                                      |
| 11    | Visita dermatologica: otoscopio o lampada di Wood                                                                                    | Orizzontale 4:3  | Dermatologia                                |                                                                                                                                      |
| 51–71 | Ritratti ambientati dei 21 medici: soci 51–54, poi équipe interna e specialisti in collaborazione, uno per medico                    | Verticale 4:5    | Schede équipe, home                         | Camice, sfondo clinica sfocato, luce laterale morbida, sguardo in camera, espressione competente e cordiale. Stesso set-up per tutti |
| 21    | Coniglio in visita, mani del medico che lo contengono correttamente                                                                  | Orizzontale 4:3  | Animali esotici                             | Mostrare la manualità corretta                                                                                                       |
| 22    | Gatto in trasportino coperto in sala d'attesa dedicata                                                                               | Orizzontale 4:3  | Percorso cat friendly                       |                                                                                                                                      |
| 23    | Agopuntura o laser terapia su cane anziano tranquillo                                                                                | Orizzontale 4:3  | Terapia del dolore                          |                                                                                                                                      |
| 24    | Reception di giorno con persona al telefono (richiamo prenotazioni)                                                                  | Orizzontale 16:9 | Pagina prenota, contatti                    |                                                                                                                                      |
| 25    | Facciata e ingresso **di giorno** con riferimenti visivi della strada                                                                | Orizzontale 16:9 | Contatti, pagine locali                     | Per riconoscere l'edificio arrivando                                                                                                 |
| 26    | Dettaglio: mano del proprietario sulla zampa di un cane sul tavolo visita                                                            | Orizzontale 16:9 | Articoli del magazine (immagine generica)   |                                                                                                                                      |
| 27    | Cane in spiaggia o al sole con ciotola d'acqua (estate)                                                                              | Orizzontale 16:9 | Campagna caldo, articolo colpo di calore    | Esterni, Golfo se possibile                                                                                                          |
| 28    | Applicazione di un antiparassitario spot-on                                                                                          | Orizzontale 16:9 | Campagna filariosi/leishmaniosi             |                                                                                                                                      |
| 29    | Controllo dentale: labbro sollevato, denti visibili                                                                                  | Orizzontale 16:9 | Campagna dentale, odontostomatologia        |                                                                                                                                      |
| 30    | Gatto anziano in braccio al proprietario, ambiente domestico                                                                         | Orizzontale 16:9 | Campagna senior, articolo reni              |                                                                                                                                      |
| 31    | Panoramica ampia della sala chirurgica o del reparto (foto "architettura")                                                           | Orizzontale 3:2  | Home "la struttura", pagina struttura       | Grandangolo, tutto ordinato                                                                                                          |
| 32    | (Non fotografica) Mappa statica dell'area con la posizione della clinica                                                             | Orizzontale 16:9 | Home, contatti                              | Generare da un servizio di mappe statiche o disegnare; sostituisce l'iframe per performance e privacy                                |
| 40    | (Video) Clip di 30–45 secondi della struttura: ingresso, accettazione, sala visita, TAC, degenza, équipe; senza audio, sottotitolato | 16:9 e 9:16      | Home \"la struttura\", social               | Elemento ricorrente nei siti premiati del 2026; peso ≤ 3 MB, avvio solo su tap                                                       |
| 41    | Ecocardiografia: sonda sul torace di un cane sdraiato sul fianco, monitor con immagine Doppler visibile ma non leggibile             | Orizzontale 4:3  | Servizio cardiologia                        | Luce del monitor sul volto del medico; niente dati identificativi sullo schermo                                                      |
| 42    | Sala endoscopia: torre endoscopica e medico con endoscopio flessibile, paziente coperto                                              | Orizzontale 4:3  | Servizio endoscopia e gastroenterologia     | Inquadratura pulita, strumenti in primo piano                                                                                        |
| 43    | Visita internistica: medico che palpa l'addome di un gatto sul tavolo, proprietario di spalle                                        | Orizzontale 4:3  | Servizio medicina interna ed endocrinologia | Gesto calmo, gatto rilassato                                                                                                         |
| 33–39 | Tour della struttura: accettazione, degenza, seconda sala chirurgica, sala TAC, laboratorio, ambulatorio, sala d'attesa              | Orizzontale 4:3  | Pagina struttura                            | Sequenza coerente, stessa ora, stessa luce                                                                                           |

Immagine Open Graph (1200×630) per la condivisione: usare lo scatto 01 con il logo; oggi è
generata automaticamente dal testo.
