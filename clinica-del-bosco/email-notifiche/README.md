# Email di notifica interna

I modelli dell'email che la reception riceve quando arriva una richiesta da uno
dei moduli del sito.

## Come arriva l'email

```
modulo del sito
   └─ Netlify Forms                      archivia la richiesta
       └─ netlify/functions/submission-created.mjs
            · Netlify la chiama da sola: il nome del file è l'evento
            · compone oggetto e HTML con `componi()` di questo modulo
            └─ webhook n8n  «Clinica del Bosco · richieste dal sito»
                 ├─ Gmail     → avviso alla reception
                 └─ Foglio    → una riga nel registro condiviso
```

La composizione sta qui, nel repository, e non dentro un nodo di n8n: così il
modello si rilegge, si prova e si versiona insieme al sito. Una copia incollata
in un nodo sarebbe una seconda verità, e prima o poi le due divergono.

L'indirizzo del webhook n8n è nella variabile d'ambiente `N8N_WEBHOOK_RICHIESTE`
del progetto Netlify. Se manca, la funzione lo scrive nei log e non invia nulla:
la richiesta resta comunque archiviata da Netlify.

Netlify manda **anche** il suo avviso in testo semplice, impostato nel pannello.
È il paracadute: finché la catena nuova non ha qualche settimana di vita alle
spalle, conviene tenerlo.

## Cosa c'è

| File            | A cosa serve                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| `modello.mjs`   | `componi(modulo, dati, ricevuta)` → `{ oggetto, html }`. Sorgente unica: un modello per ciascuno dei tre moduli. |
| `anteprima.mjs` | Genera le anteprime con dati di esempio inventati, da aprire nel browser.                                        |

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
   un'opzione in un modulo, va cambiata anche lì, altrimenti nell'email compare
   il codice grezzo.

## Vincoli tecnici delle email

Tabelle, stili in linea, nessuna variabile CSS, nessun font esterno, 600px di
larghezza. L'impaginazione regge con le immagini bloccate: il logo è decorativo
e non porta mai informazione. Niente dati reali di clienti nei file di esempio.
