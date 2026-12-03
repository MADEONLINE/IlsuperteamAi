# Email di notifica interna

I modelli dell'email che la reception riceve quando arriva una richiesta dal
sito. **Non sono ancora in uso**: oggi le notifiche le manda Netlify con il suo
modello fisso in testo semplice, che non si può personalizzare.

Per metterli in produzione serve un passaggio intermedio: un webhook in uscita
di Netlify (`event: submission_created`, `type: url`) verso un flusso che riceve
la richiesta, chiama `componi()` e spedisce. La scelta del servizio di invio è
aperta — vedi `TODO-DATI.md`.

## Cosa c'è

| File            | A cosa serve                                                                                                          |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `modello.mjs`   | `componi(modulo, dati, ricevuta)` → `{ oggetto, html }`. È la sorgente unica: un modello per ciascuno dei tre moduli. |
| `anteprima.mjs` | Genera le anteprime con dati di esempio inventati, da aprire nel browser.                                             |

```bash
node email-notifiche/anteprima.mjs anteprime-email
```

## Criteri di impaginazione

1. **Si riconosce il modulo prima di leggere**: colore della testata per modulo
   — verde bosco, petrolio, sabbia scura. Il rosso è riservato alle urgenze e
   non si usa per altro, altrimenti smette di significare qualcosa.
2. **In alto quello su cui si agisce**: nome, telefono cliccabile, cosa è stato
   chiesto. Il resto è consultazione.
3. **Niente campi vuoti**: i facoltativi non compilati non compaiono.
4. **I codici diventano parole**: `tc-diagnostica` → «TC, ecografia o
   radiografia», `2026-12-11` → `11/12/2026`. Le etichette stanno in
   `ETICHETTE` e vanno tenute allineate ai `value` dei moduli: se cambia
   un'opzione in un modulo, va cambiata anche lì.

## Vincoli tecnici delle email

Tabelle, stili in linea, nessuna variabile CSS, nessun font esterno, 600px di
larghezza. L'impaginazione regge con le immagini bloccate: il logo è decorativo
e non porta mai informazione. Niente dati reali di clienti nei file di esempio.
