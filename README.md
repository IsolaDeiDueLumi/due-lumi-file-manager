# Due Lumi · File Manager

[![Versione pubblicata](https://img.shields.io/github/v/release/IsolaDeiDueLumi/due-lumi-file-manager?include_prereleases&label=File%20Manager)](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/releases) [![Controlli automatici](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/actions/workflows/file-manager.yml/badge.svg?branch=main)](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/actions/workflows/file-manager.yml)

[English](README.en.md) · Versione 0.1.0-beta.1 · Foundry VTT 14

Ambiente di test per le funzioni di base di questa beta — Foundry VTT 14.371 in locale e su server. Nessun sistema di gioco specifico o modulo aggiuntivo richiesto.

**Sviluppato e ideato da V. Isola dei due Lumi.**

Avete mai avuto decine o centinaia di immagini, video, GIF o tracce musicali, salvati con il nome e la descrizione corretti, ma praticamente introvabili tra le cartelle di Foundry?

Avete mai desiderato accedere ai vostri file, visualizzare l’anteprima di un video o di una GIF, ascoltare una traccia audio e magari organizzare il tutto in categorie personalizzate, senza spostare o modificare i file originali?

**Due Lumi File Manager nasce proprio per risolvere questi problemi!**

## Indice e ultime modifiche

Dopo una scansione completa senza errori salvo nel browser l’ultimo elenco di percorsi per utente, mondo e indirizzo di gioco. Nessuna copia dei media. Parti da Data per indicizzare tutto. Apri **Includi sottocartelle - Ricerca approfondita** per riutilizzare l’indice anche dopo un riavvio. La prima scansione resta necessaria. Se altri cambiano i file usa **Aggiorna**. In navigazione privata o senza spazio persistente la ricerca può restare in memoria. Cancella i dati del sito solo se vuoi perdere anche cronologia e preferenze locali.

**Ultime modifiche** mostra fino a 200 operazioni locali con data e percorsi per copie, caricamenti e creazione di cartelle. Non registra cambiamenti esterni. La rinomina e l’eliminazione delle raccolte riguardano solo i collegamenti salvati nel browser. Il modulo non sposta, rinomina o elimina i file originali.

## Trascinare sulla scena

Da GM trascina una miniatura, l’immagine di anteprima o la scritta sopra l’anteprima sulla mappa. Il rilascio modifica la scena anche con i file in sola lettura. Usa il file originale, senza duplicarlo. Si crea una tile alla volta, centrata sul cursore, con proporzioni conservate e lato massimo di 700 px. Seleziona **Tile visibile** in alto per mostrarla subito ai giocatori. La scelta vale fino alla chiusura della finestra. Di base le tile sono nascoste.

La GIF può risultare statica sul canvas. Per gli effetti animati prova WebM o MP4, impostati in ripetizione senza audio. I controlli video restano utilizzabili. Su scene multipiano verifica il piano prima del rilascio. Se non è identificabile, il modulo annulla l’inserimento.

## Ricerca nelle librerie

Apri **Cartelle dei Moduli** nella colonna sinistra. Cerca una libreria per titolo o identificativo e aprila, oppure resta in **Cartelle dei Moduli** per esplorarle tutte. Digita `fire` e premi **Includi sottocartelle - Ricerca approfondita**. Durante la scansione trovi i file su più pagine, senza cartelle. Il nome della cartella non determina le corrispondenze. Prova altre parole senza ripetere la scansione. **Torna alle cartelle** ripristina la navigazione. Cancella il testo per rivedere tutte le cartelle.

Le cartelle scorrono in un unico elenco. Solo i file sono divisi in pagine da 36. La prima ricerca da Data esplora le cartelle accessibili con un massimo di quattro richieste simultanee. Durante la scansione i risultati appaiono man mano e vengono ordinati alla fine. Le cartelle già lette restano in memoria nella finestra, anche dopo un’interruzione. Se aggiungi risorse dall’esterno, premi **Aggiorna** per rileggere i dati e ripetere la ricerca attiva.

Il catalogo integra l’elenco di Data con i moduli riconosciuti nel mondo. Per i contenuti valgono i permessi di Foundry. Una libreria elencata potrebbe risultare inaccessibile. La scansione completa può richiedere tempo e memoria. Puoi interromperla e restringere la ricerca a una libreria.

## Installazione e primo giro

1. A Foundry spento, crea `Data/modules/due-lumi-file-manager/` nella cartella dati utente ed estrai al suo interno il contenuto di `due-lumi-file-manager.zip`. Controlla il percorso `Data/modules/due-lumi-file-manager/module.json`.
2. Avvia Foundry e attiva **Due Lumi – File Manager** in un mondo di prova. Accedi come GM e cerca il logo con la cartellina. Puoi spostare il pulsante, ripristinarlo con due clic destri o nasconderlo nelle impostazioni. Per aprire la finestra da tastiera assegna una scorciatoia nei controlli di Foundry.
3. Apri una cartella di Data. Seleziona **Animazioni e GIF**, poi **Includi sottocartelle - Ricerca approfondita** e cerca parte del nome del file. Passa sul video per vederlo in silenzio. Selezionalo per usare i controlli, cambiare sfondo o copiare il percorso. Per immagini animate WebP o AVIF usa **Immagini**. La riproduzione dipende dal browser.
4. Prova a creare una raccolta per la sessione. Ctrl o Cmd seleziona più file, Maiusc un intervallo. Preferiti, recenti, cartelle fissate e raccolte rimangono nel browser per mondo e utente. Cancellare una raccolta lascia intatti i file. Il selettore IT/EN cambia solo la lingua della finestra.
5. Se ti va, trovi altri progetti sul [canale dell’Isola dei Due Lumi](https://www.youtube.com/@IsolaDeiDueLumi).

## Cosa cambia sul server

La finestra si apre in sola lettura. Per scrivere, fai clic su **Sola lettura** e conferma. Da Data puoi creare una cartella personale. Aprila per caricare file. Per duplicare risorse selezionale, scegli **Copia media**, apri la destinazione e scegli **Copia qui**. Le copie passano dal browser e ricevono un suffisso casuale. Massimo 20 file per operazione e 64 MiB ciascuno, salvo limiti inferiori del server. In caso di interruzione controlla la destinazione prima di riprovare. Le copie già inviate possono restare sul server.

Questa beta usa il [FilePicker di Foundry V14](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html). Richiede il ruolo GM completo e i permessi di esplorazione e, per scrivere, caricamento. Usa solo la sorgente Data. Esclude percorsi ambigui, file nascosti e cartelle tecniche come packs. Blocca la scrittura in modules, systems e worlds.

Usa una connessione HTTPS o locale e solo file fidati che puoi condividere. Il controllo iniziale di formato e dimensioni non garantisce l’integrità dei contenuti. Le protezioni del modulo valgono nella sua interfaccia. I permessi effettivi dipendono dal server e chi conosce un indirizzo potrebbe vedere il file. Le anteprime suonano nel browser del GM. Attenzione se condividi l’audio.

## Prove consigliate su 14.371

- Con un giocatore collegato verifica che solo il GM abbia il pulsante. Avvia un preascolto e chiudi la finestra. Il suono deve fermarsi senza toccare la playlist o l’audio del giocatore.
- Se usi altre funzioni di trascinamento, apri e chiudi File Manager e ripeti la procedura abituale su una scena di prova. Verifica che ogni rilascio produca un solo inserimento. Un clic apre solo l’anteprima. Trascina una risorsa dalla griglia per creare una sola tile, senza una seconda importazione. Controlla anche che il selettore file nativo si apra normalmente.
- Cerca in una cartella piccola e interrompi la ricerca. I risultati parziali devono essere segnalati. Passa il puntatore sullo stato per vedere fino a 20 cartelle saltate. Nessuna scansione ricorsiva automatica.
- Facoltativo, in una cartella sacrificabile copia una piccola immagine tua. Verifica nel selettore nativo il nuovo nome e l’originale invariato. Riapri File Manager e verifica il ritorno alla sola lettura.

## Come lavoro

Negli anni, giocando su Foundry, ho imparato a conoscere anche i suoi limiti. Quando mi ritrovo a fare la stessa cosa un po’ macchinosa per la terza sera di fila, di solito comincio a chiedermi se ci sia un modo più semplice per farla. Molti dei progetti dell’Isola dei Due Lumi sono nati così.

L’idea di partenza e le scelte creative sono mie. Per la parte tecnica mi faccio aiutare dall’intelligenza artificiale, soprattutto per incrociare dati, confrontare soluzioni e scrivere codice. Poi tocca a me rivedere il risultato, provarlo in Foundry e decidere cosa tenere, correggere o cambiare.

Quello che funziona al mio tavolo può aver bisogno di qualche modifica al tuo. I moduli e i sistemi Due Lumi resteranno sempre gratuiti. Per l’uso e la personalizzazione valgono le condizioni della licenza del singolo progetto.

## Hai trovato un problema o hai un’idea?

[Segnala un problema](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/issues/new?template=bug.yml) · [Proponi una funzione](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/issues/new?template=feature.yml) · [Domande e confronto con la community](https://github.com/IsolaDeiDueLumi/due-lumi-file-manager/discussions)

Per una risposta diretta, il modo più veloce per raggiungermi è **[Telegram](https://t.me/+PNCVpO1432plMWZk)**. Puoi scrivermi anche su [Discord](https://discord.gg/5SyudF9qG7) o [Instagram](https://www.instagram.com/isola_dei_due_lumi/), sui canali dell’Isola dei Due Lumi.

Se qualcosa si inceppa, indicami le versioni di Foundry, del sistema e dell’eventuale modulo, cosa hai fatto e cosa è successo. Se hai un suggerimento, raccontami in quale momento della sessione ti sarebbe tornato utile.

*Signori, signore e tutto quello che sta in mezzo e di lato, vi ringrazio per la fiducia e per il supporto.*
