# FORMS.md — Discografica Romana

**Versione:** 1.0 — specifiche consolidate per lo staging, 2 dicembre 2026.

**Stato:** progettazione preliminare dei dieci percorsi da implementare e testare con il team. Non costituisce approvazione definitiva delle offerte commerciali. Il team potrà modificare domande, obbligatorietà, sequenze e servizi dopo i test.

## 0. Come usare questo documento

- Applicare `AGENTS.md` nella radice della repository. Questo documento specifica i form; non sostituisce le regole trasversali. Le correzioni UX più recenti (selettore a tutta larghezza, uscita protetta, conferma finale simulata senza notice) sostituiscono le ipotesi precedenti con sidebar, radio persistenti e schermata "Anteprima completata".
- Leggere le sezioni 1–3 e soltanto le sezioni dei percorsi inclusi nel task, più i relativi criteri di verifica in §14. Non implementare automaticamente l'intero documento. Non rielaborare testi o opzioni e non inventare servizi.
- Le specifiche riguardano il flusso di richiesta e i relativi accessi, non un redesign delle pagine editoriali o delle produzioni. Le proposte introduttive (titolo, sovratitolo, descrizione, CTA) sono copy per i form o le sezioni pertinenti, non autorizzano nuove landing o una revisione visiva non richiesta.
- Il codice già implementato è da preservare se conforme. Verificare lo stato reale della working tree: questo documento non attesta che un intervento sia già stato completato o committato.
- Le opzioni tecniche e commerciali esprimono preferenze o necessità da valutare. Non corrispondono a un catalogo verificato, tariffe, disponibilità o condizioni contrattuali. Non bloccare l'utente con regole tecniche di compatibilità non approvate.
- Le precisazioni di dettaglio introdotte nel consolidamento sono esplicitamente raccolte in §15. Sono convenzioni reversibili per il test, non nuove decisioni commerciali. In presenza di una divergenza non risolvibile con queste specifiche, segnalare la questione e procedere con le parti non bloccate.

## 1. Indice dei percorsi e delle fasi

Ordine di visualizzazione nella pagina Contatti (i numeri qui servono solo come riferimento documentale e non vanno mostrati nell'interfaccia). I codici F01–F10 identificano le schede di questo documento; non obbligano a rinominare gli identificativi già presenti nel codice o negli URL.

| Ordine UI | Scheda | Titolo esatto del pulsante | Descrizione esatta | Fase |
|---|---|---|---|---|
| 1 | F01 §4 | Sviluppare un progetto musicale | Costruire un percorso di produzione su misura, coinvolgendo le competenze necessarie dalla prima idea alla pubblicazione. | 01 |
| 2 | F02 §5 | Una residenza artistica | Sviluppare un progetto musicale attraverso un periodo di lavoro condiviso. | 02 |
| 3 | F04 §7 | Una produzione musicale | Dalla scrittura e registrazione al mix e mastering. | 03 |
| 4 | F03 §6 | Un disco in vinile | Realizzare e personalizzare un'edizione fisica. | 02 |
| 5 | F05 §8 | Foto, video e live session | Produrre contenuti visivi, videoclip o sessioni dal vivo. | 03 |
| 6 | F06 §9 | Un'uscita discografica | Preparare e distribuire una pubblicazione musicale. | 04 |
| 7 | F07 §10 | Un evento o progetto culturale | Progettare e realizzare un'iniziativa musicale o culturale. | 04 |
| 8 | F08 §11 | Utilizzare o visitare gli studi | Conoscere gli spazi, le attrezzature e le possibilità di utilizzo. | 02 |
| 9 | F09 §12 | Collaborare con Discografica Romana | Proporre una collaborazione artistica o professionale. | 04 |
| 10 | F10 §13 | Ho bisogno di orientamento | Parlare di un'idea o richiedere informazioni. | 01 |

Piano di implementazione: 01 infrastruttura comune, Contatti, F01 e F10; 02 F02, F03 e F08; 03 F04 e F05; 04 F06, F07 e F09; 05 audit trasversale e revisione del team. A ogni fase mantenere funzionanti i percorsi esistenti non inclusi nel task. Per i percorsi non ancora migrati preservare le anteprime locali esistenti; dove non esistono, utilizzare lo stato temporaneo già previsto ("Questo percorso è in fase di preparazione. Puoi utilizzare il form di orientamento." / "Vai a Orientamento"). Non introdurre form inventati per colmare i vuoti. Rimuovere lo stato temporaneo quando il percorso è implementato.

## 2. Esperienza comune, navigazione e staging

### 2.1 Pagina Contatti e accessi

- Route: `/contact` (preservare URL, parametri non personali e identificativi esistenti; il report della fase 01 indica il parametro `richiesta`). Titolo: **Contatti**. Sottotitolo: "Raccontaci il tuo progetto. Ti aiuteremo a individuare gli spazi, le competenze e le risorse necessarie per realizzarlo."
- Stato A — scelta: titolo "Che cosa vuoi realizzare?", dieci pulsanti/link a tutta larghezza in una sola colonna, anche desktop. Titolo e descrizione a sinistra, freccia a destra, intera superficie attiva. Niente numerazione, radio, menu laterale, secondo pannello o testo "Da dove iniziamo?". Nessuna preselezione nell'accesso generico. Leggera evidenza del primo percorso senza stato selezionato. Indicativamente padding verticale 20–24 px desktop, 16–20 mobile; orizzontale 24/16 px; gap verticale 8–12 px. Usare token esistenti e layout adattabile.
- Stato B — compilazione: la scelta apre subito il form; nascondere completamente titolo e lista delle esigenze, mantenendo soltanto l'esperienza attiva. Form a colonna singola centrato, larghezza confortevole indicativamente fino a 960 px desktop, a tutta larghezza disponibile su mobile. Non mostrare cambi di percorso persistenti. I due stati sono mutuamente esclusivi.
- Accessi dalle pagine pertinenti: stesso motore e stessa configurazione, anche quando il form è incorporato in una pagina dedicata o aperto attraverso una CTA contestuale su Contatti. Preservare il meccanismo esistente; non duplicare form. Saltare la scelta iniziale del percorso se l'identificativo è valido. Le preselezioni contestuali di singole attività sono modificabili; usare solo riferimenti verificati. Non aggiungere CTA o sezioni fuori scope. Mai valori personali nell'URL.
- Quando si apre un percorso, portare l'utente all'inizio del form e il focus al titolo senza che l'header sticky lo copra. Ritornando alla lista, ripristinare focus/scroll sul pulsante di provenienza quando possibile.

### 2.2 Compilazione progressiva guidata, modifica e uscita

- Mostrare «Puoi consultare tutte le sezioni. La compilazione si sblocca man mano che completi i campi richiesti.» una sola volta. La prima sezione è inizialmente aperta e più sezioni possono restare aperte insieme. Quando le risposte sbloccano la sezione successiva, aprirla mantenendo aperta la sezione in uso e lasciando invariati focus e posizione di scorrimento. Le modifiche che non cambiano la disponibilità rispettano le chiusure manuali. Un blocco temporaneo non chiude le sezioni e il successivo ripristino conserva chiuse le sezioni già valide che l’utente aveva chiuso.
- La validità si ricalcola sulle risposte attive a ogni modifica. Una sezione è valida quando le scelte necessarie sono risolte e i campi obbligatori e quelli facoltativi compilati rispettano le regole. Una sezione interamente facoltativa può essere valida anche vuota. Una sezione è modificabile quando tutte le precedenti sono valide.
- All'inizio di una sezione bloccata mostrare «Completa i campi richiesti in «[titolo sezione]» per compilare questa sezione.» e «Vai alla sezione», che apre e mette a fuoco la prima sezione da completare. Le domande pertinenti restano leggibili con controlli disabilitati. Spiegare le dipendenze da scelte mancanti.
- Separare la validità dalla visibilità degli errori. Mostrare al blur gli errori dei campi obbligatori lasciati vuoti e il primo errore di formato di email e URL. Mostrare tempestivamente numeri non interpretabili e incompatibilità verificabili. Un numero ancora in composizione sintattica è incompleto, con errore al blur. Attendere la fine della composizione IME; togliere il messaggio appena la correzione è valida.
- Usare una sola barra continua e non interattiva fissa al bordo inferiore del viewport durante la compilazione. Mostrare la barra quando l'area del form è visibile e il footer è fuori dal viewport. Nasconderla quando si supera il form o compare il footer e ripristinarla tornando al form. La barra si estende per tutta la larghezza del viewport, con lo sfondo dell’header, un bordo superiore sottile e lo stesso margine interno orizzontale dell’interfaccia. «X di Y sezioni completate» conta le sezioni valide, anche se temporaneamente bloccate. Il totale esclude il riepilogo. Riservare lo spazio della barra, rispettare la safe area e gli offset di focus. Sui dispositivi touch usare la barra in flusso quando si rileva la tastiera virtuale o quando mancano le API per rilevarla. Il riepilogo aperto e la conclusione nascondono la barra.
- La spunta indica una sezione valida, con sintesi delle sole risposte pertinenti quando è chiusa. Il titolo giallo indica la prima sezione da completare e il lucchetto indica la sola consultazione. Il chevron indica l'apertura. Mantenere le descrizioni accessibili e mostrare «Da rivedere» quando una dipendenza richiede un intervento.
- Una modifica coerente lascia validi i dati già validi. Una modifica che rende incompleta una sezione blocca temporaneamente la compilazione delle successive. Se emergono nuovi campi obbligatori in seguito a una modifica di risposte già compilate, indicare il cambiamento. Conservare le risposte inattive in memoria, escluderle da validazione e riepilogo e ripristinarle al ritorno della condizione. Segnalare l'esclusione solo per risposte effettivamente compilate.
- Mostrare le risposte incompatibili con il relativo errore e offrire il collegamento alla sezione interessata. Se la variazione nasconde o disabilita il controllo sotto focus, recuperare il focus sull'intestazione o sul collegamento alla sezione da correggere, anche per le dipendenze all'indietro di F03.
- Azione di uscita sopra il form, a sinistra: freccia sinistra + "Torna alle esigenze". Se non ci sono modifiche dell'utente, ritorno immediato. Se ci sono modifiche (anche radio, checkbox, date), mostrare la modale condivisa con titolo "Vuoi tornare alla scelta delle esigenze?", testo "Le informazioni specifiche di questo percorso potrebbero andare perse." e azioni "Continua la compilazione" e "Torna alle esigenze". Per il passaggio a un'altra esigenza da Contatti, mantenere il testo sulle informazioni specifiche e usare "Vuoi esplorare questo percorso?" e "Esplora questo percorso". Alla conferma, conservare solo i valori comuni compatibili secondo il meccanismo esistente. Nel ritorno alla lista, rimuovere l'identificativo dall'URL e mostrare le esigenze senza preselezione.
- La protezione esistente copre anche le navigazioni verso altre pagine e Indietro e Avanti del browser. Per lasciare la pagina, mostrare il titolo "Vuoi abbandonare la richiesta?", il testo "Hai iniziato a compilare il form. Se esci da questa pagina, le modifiche non verranno conservate." e le azioni "Continua a compilare" e "Esci e abbandona le modifiche". La conferma riprende la destinazione originaria una sola volta e, per Indietro e Avanti, conserva la cronologia.
- La modale è centrata nel viewport, sopra intestazione e menu, e rende inattiva la pagina sottostante. Il focus iniziale va al titolo e resta nella modale fino alla chiusura. Escape annulla e un clic sullo sfondo lascia aperta la conferma. L'annullamento restituisce il focus al controllo di origine senza spostare la pagina verso il form e conserva risposte, passaggio, validazione, errori e riepilogo.
- Una preselezione contestuale non è di per sé una modifica. I collegamenti nella stessa pagina, lo scorrimento e la navigazione a richiesta completata non richiedono conferma. Ricaricamento e chiusura della scheda conservano la protezione nativa nei limiti del browser.
- Stato solo in memoria. Cambiando scelta condizionale, nascondere, non validare e non includere i campi non pertinenti nel riepilogo o nella rappresentazione attiva; i valori inattivi possono essere conservati temporaneamente per ripristinare la scelta nello stesso percorso. Trasferire solo campi compatibili su cambio esplicito e confermato; mai dedurre risposte da testo libero. Evitare duplicazioni di dati condivisi tra più sottoblocchi.

### 2.3 Riepilogo e conclusione (regole più recenti)

- Quando tutte le sezioni sono valide, la barra offre l'unico comando «Rivedi la richiesta» o «Rivedi il messaggio» per F10. L'azione esplicita apre il riepilogo con il titolo specifico. Eseguire il controllo globale all'apertura e prima del completamento; se emergono problemi aprire la relativa sezione e raggiungere il primo errore. «Modifica» apre la sezione scelta mantenendo le risposte. Per tornare al riepilogo usare nuovamente il comando di revisione dopo che i dati sono validi.
- Riepilogo per sezioni, con etichette e valori leggibili, non chiavi interne. Mostrare le risposte attive e compilate; omettere sezioni facoltative vuote. Mantenere risposte esplicite "Da definire", "Da verificare", "Non ancora". Ogni sezione compilata è modificabile. I riepiloghi illustrativi non sono dati di default: visualizzare sempre i valori effettivi dell'utente.
- Le CTA specifiche sono indicate nelle schede. Il completamento è simulato in memoria, non invia né salva alcun dato. Non usare dati fittizi precompilati nei form effettivi.
- Rimuovere da tutti i form le notice "Utilizza dati di fantasia", "Anteprima dimostrativa", "Versione di anteprima", le avvertenze di mancato invio/salvataggio e i contenitori/spazi residui. Nessuna notice sostitutiva nella UX. Non estendere questa istruzione ai contenuti editoriali di altre pagine fuori scope.
- Al completamento nascondere introduzione, titolo del percorso, avanzamento, campi, riepilogo, "Torna alle esigenze" e "Torna al riepilogo". Mostrare la schermata conclusiva condivisa, centrata e responsive, con i seguenti elementi nell'ordine:
  1. Spunta gialla in un cerchio con bordo giallo.
  2. Titolo: **Richiesta inviata.**
  3. "Grazie per averci contattato."
  4. "Il nostro team valuterà la tua richiesta e ti ricontatterà per definire insieme i prossimi passi."
  5. Pulsante primario giallo: "Torna alla home".
  6. Azione secondaria testuale: "Invia un'altra richiesta".
- Entrambe le azioni cancellano l'intera richiesta, compresi i dati comuni; la seconda ritorna alla lista senza preselezione. Nessuna conferma di abbandono dopo il completamento, nessuna riapertura accidentale del riepilogo dalla cronologia.
- Questa conferma di successo è riservata allo staging privato, per tester informati separatamente che non avviene alcun invio. Prima di condividerlo con il team/Xonex verificare controllo accessi e non indicizzazione; se l'ambiente è accessibile a visitatori non informati non usare conferme simulate ingannevoli. Prima del rilascio operativo collegare la conferma all'esito reale dell'invio e gestire gli errori. Nessun deploy o attivazione autorizzati da questo documento.
- Nessun invio, email, API, server action, upload, persistenza, storage del browser, cookie per i form, logging dei valori, analytics dei dati compilati o verifiche remote dei link. Non modificare backend, auth, backoffice, Supabase o configuratore residenze durante queste fasi.

### 2.4 Implementazione e accessibilità

Riutilizzare il sistema in `src/lib/contact/` e i componenti condivisi esistenti. Configurazioni tipizzate separate da presentazione, motore per stato/condizioni/validazione/riepilogo e componenti specializzati solo dove necessario. Conservare identificativi stabili; separare valore interno da etichetta italiana. Non aggiungere dipendenze senza autorizzazione. Usare label, fieldset/legend o semantica equivalente, focus visibile, messaggi associati, stato selezionato anche con indicatori non cromatici, controlli raggiungibili da tastiera e touch, assenza di overflow. Nella navigazione esplicita raggiungere il titolo della sezione oppure il primo errore dopo il controllo globale. Verificare desktop e mobile.

## 3. Campi condivisi e convenzioni di specifica

**Legenda:** R = obbligatorio; O = facoltativo; C = condizionale, con obbligatorietà indicata. `Radio` = scelta singola, `Multi` = scelta multipla con checkbox, `Testo` = campo breve, `Area` = textarea, `URL` = link HTTP(S), `N` = numero, `Data` = data. Le opzioni separate da `;` sono le etichette da usare. `Da definire` e simili sono risposte esplicite, non default.

- Nessuna selezione automatica (salvo accesso contestuale esplicito); niente quantità, date, colori, progetti o altri dati di esempio preimpostati. I mockup precedenti servivano a illustrare l'interazione.
- Quando una domanda prevede un'alternativa "da definire" o "non so", deve essere possibile proseguire con tale risposta se il campo è obbligatorio. Un'opzione "Nessuno/Nessuna" è esclusiva rispetto alle opzioni concrete nello stesso gruppo. L'orientamento può convivere con altre esigenze in F01; dove definito come scelta esclusiva nelle schede, deselezionare le altre opzioni e viceversa. Non imporre esclusività a un generico interesse per consigli se la scheda non la richiede.
- Testo R: non vuoto dopo trim; nessuna lunghezza minima arbitraria. Email R sintatticamente valida; telefono O senza vincoli geografici rigidi; URL O, se compilato valido HTTP/HTTPS, senza fetch. Numeri di persone, copie, brani, sessioni e dischi: interi positivi se compilati; importi > 0, nessuna soglia commerciale. Durate in ore/minuti ammettono frazioni se pertinenti; secondi interi 0–59. Date valide, fine >= inizio. Le preferenze temporali non garantiscono disponibilità o consegna.
- Validare solo campi visibili e pertinenti. `Altro` richiede un campo di specifica quando indicato; per gli approfondimenti facoltativi vale §15. Non introdurre campi extra soltanto per riempire il layout.

### 3.1 Profilo comune

Domanda **Come ti presenti?** (Radio R, salvo F10). Campi condizionali:

| Opzione | Campi visibili | Regola |
|---|---|---|
| Artista solista / interprete | Nome artistico (Testo O) | — |
| Band o collettivo | Nome della band o del collettivo (Testo R) | — |
| Producer o sound engineer | Nome professionale (Testo O) | — |
| Etichetta discografica | Nome dell'etichetta (Testo R); Artista rappresentato (Testo O) | F06 richiede l'artista se rappresentato |
| Management o agenzia artistica | Nome dell'organizzazione (Testo R); Artista rappresentato (Testo O) | F06 richiede l'artista se rappresentato |
| Agenzia creativa o brand | Nome dell'azienda (Testo R) | — |
| Organizzatore di eventi | Nome dell'organizzazione (Testo O) | — |
| Ente o associazione culturale | Nome dell'ente o dell'associazione (Testo R) | — |
| Altro professionista | Ambito di attività (Testo O) | — |
| Privato / Altro | Nessun campo aggiuntivo | — |

Per F10 il profilo e tutti i suoi condizionali sono O. Riutilizzare i dati già raccolti: non richiedere due volte nome artista/progetto/organizzazione se si tratta della medesima informazione. Un titolo della pubblicazione può invece essere distinto dal nome dell'artista.

### 3.2 Recapiti comuni

Titolo quando previsto: "Come possiamo contattarti?". Nome e cognome del referente (Testo R), Email (R), Telefono (O), Informazioni aggiuntive (Area O). Nessun dato fiscale o di fatturazione, nessun indirizzo personale richiesto. Riferimenti a materiali mediante URL O quando previsti nella scheda, senza upload e senza ripetere la domanda identica.

### 3.3 Budget comune

Domanda O: **Hai già previsto un budget per questo progetto?**

Radio: Sì, ho un budget indicativo; Ho bisogno di capire i costi; Preferisco parlarne durante un primo confronto.

Se prima scelta: "Budget indicativo in euro" (N monetario R se visibile, > 0). Nessun importo preimpostato, fascia o tariffa. Usare nelle schede che lo prevedono; F02 usa etichetta "Budget complessivo indicativo in euro"; F07 ha una variante propria. Non mostrarlo per F09, F10 e i sottopercorsi F08 di visita, gear e informazioni.

### 3.4 Scadenze comuni

Domanda O: **Hai una scadenza?** Radio: Sì, ho una data indicativa; Ho un periodo indicativo, ma sono flessibile; Non ancora.

Prima scelta: "Data desiderata" (Data R se visibile); seconda: "Periodo desiderato" (Testo R se visibile, placeholder "Es. primavera 2027"); terza: nessun campo aggiuntivo. Separare i valori delle due modalità. Le varianti logistiche delle singole schede prevalgono e non vanno duplicate con questo blocco.

### 3.5 Messaggi di validazione comuni

| Situazione | Testo |
|---|---|
| Campo obbligatorio | Compila questo campo. |
| Radio obbligatorio | Seleziona un'opzione. |
| Multi obbligatorio | Seleziona almeno un'opzione. |
| Email | Inserisci un indirizzo email valido. |
| URL | Inserisci un link valido, comprensivo di https:// o http://. |
| Importo | Inserisci un importo maggiore di zero. |
| Data | Inserisci una data valida. |
| Numero positivo | Inserisci un numero maggiore di zero. |
| Intero positivo | Inserisci un numero intero maggiore di zero. |
| Intervallo date | La data di fine non può precedere quella di inizio. |

## 4. F01 — Sviluppo di un progetto musicale

**Finalità:** progetto trasversale che coinvolge più competenze, primo incontro conoscitivo; non un preventivo tecnico dettagliato.

Sovratitolo: DALL'IDEA ALL'USCITA. Titolo: **Sviluppa il tuo progetto musicale.** Descrizione: "Ogni progetto ha un punto di partenza diverso. Raccontaci il tuo: possiamo costruire insieme un percorso che metta in relazione artisti, spazi, strumenti e competenze." CTA di accesso: "Raccontaci il tuo progetto". Eventuali tag introduttivi già progettati: Ricerca artistica; Produzione; Pubblicazione; Contenuti; Live (non aggiungere blocchi decorativi se non previsti nell'implementazione corrente).

Passaggi: 1 Conosciamoci; 2 Raccontaci il progetto; 3 I tuoi contatti; 4 Riepilogo. Indicatore breve: Profilo — Progetto — Contatti — Riepilogo.

### 4.1 Conosciamoci

Profilo comune R (§3.1).

### 4.2 Raccontaci il progetto

| Domanda | Tipo / req | Opzioni, condizioni, copy |
|---|---|---|
| Che cosa stai sviluppando? | Radio R | Singolo; EP; Album; Progetto audiovisivo; Progetto live; Progetto sperimentale; Altro; Ancora da definire. Se Altro: "Specifica la tipologia del progetto." (Testo R). |
| Titolo o nome del progetto | Testo O | — |
| A che punto sei? | Radio R | Ho un'idea da sviluppare; Sto scrivendo o arrangiando; Ho già delle demo; Ho già delle registrazioni; Ho del materiale da finalizzare; Il materiale è pronto per essere pubblicato; Non saprei definire la fase. |
| Su quali aspetti vorresti lavorare? | Multi R | Direzione artistica e sviluppo del progetto; Scrittura e arrangiamento; Produzione musicale e registrazione; Mix e mastering; Residenza artistica; Produzione di un supporto fisico; Distribuzione digitale; Foto, video e identità visiva; Preparazione live; Ho bisogno di orientamento. Aiuto: "Puoi selezionare più risposte." L'ultima opzione può convivere con le altre. |
| Raccontaci la tua idea | Area R | Placeholder: "Da dove nasce il progetto? Che cosa vorresti ottenere?" |
| Link a materiali di riferimento | URL O | Placeholder: https:// |
| Hai una scadenza? | O | §3.4 |
| Hai già previsto un budget per questo progetto? | O | §3.3 |

Non generare form specialistici aggiuntivi sulla base delle attività selezionate. **Decisione sospesa:** non mostrare domande su contratto, investimento, ingresso tra i resident o tipo di rapporto con DR. La proposta di distinguere supporto professionale, collaborazione artistica e invio di un progetto all'attenzione del collettivo è da discutere internamente, non da implementare adesso.

### 4.3 I tuoi contatti e 4.4 Riepilogo

Recapiti comuni. Sezioni riepilogo: Profilo; Progetto; Attività richieste; Tempistiche e budget; Recapiti. CTA finale: **Richiedi un primo incontro**. Accompagnamento: "Un primo confronto per comprendere il progetto e individuare insieme il percorso più adatto." Accessi: Contatti, CTA pertinenti in Home e Produzioni (preservare quelle implementate). Conclusione comune §2.3.

## 5. F02 — Residenze artistiche

**Finalità:** brief artistico e logistico introduttivo. Non sostituisce e non integra ancora il configuratore avanzato delle residenze. Non riprodurre le sue regole di assegnazione degli studi, compatibilità gear, tariffe, salvataggi o calcoli. La repository e il sito Residenze restano indipendenti.

Sovratitolo: RESIDENZE ARTISTICHE. Titolo: **Dai tempo e spazio alla tua musica.** Descrizione: "Un periodo di lavoro immersivo per sviluppare le tue idee, sperimentare e confrontarti con altri professionisti. Raccontaci il tuo progetto e costruiamo insieme la tua esperienza a Muziki Factory." CTA di accesso: "Organizza la tua residenza". Tag eventualmente pertinenti: Scrittura; Preproduzione; Registrazione; Sperimentazione; Live.

Passaggi: 1 Conosciamoci; 2 Il progetto artistico; 3 La tua residenza; 4 Recapiti; 5 Riepilogo.

### 5.1 Conosciamoci

Profilo comune R. Campi specifici, in ordine:

| Domanda | Tipo / req | Opzioni / comportamento |
|---|---|---|
| Per chi stai organizzando la residenza? | Radio R | Per me; Per la mia band o il mio collettivo; Per un artista o un progetto che rappresento; Per un gruppo di artisti; Altro. |
| Quante persone parteciperanno? | N R o Da definire | Numero complessivo dei partecipanti, non soltanto musicisti. |
| Da dove venite? | Testo O | Città o paese, non indirizzo personale. |

### 5.2 Il progetto artistico

| Domanda | Tipo / req | Opzioni / comportamento |
|---|---|---|
| Qual è l'obiettivo della tua residenza? | Multi R | Scrivere nuova musica; Sviluppare arrangiamenti; Sperimentare e fare ricerca sonora; Realizzare demo e preproduzioni; Registrare un singolo, EP o album; Completare un progetto già avviato; Preparare un live; Realizzare contenuti audio e video; Confrontarmi con altri artisti e professionisti; Altro. Se Altro: "Specifica il tuo obiettivo" (Area R). |
| A che punto è il progetto? | Radio R | Idea; Scrittura; Demo; Preproduzione; Registrazione; Finalizzazione; Da definire. |
| Come descriveresti la tua musica? | Testo O | Non imporre categorie di genere. |
| Quali strumenti o formazioni saranno coinvolti? | Testo O | — |
| Raccontaci il tuo progetto | Area R | Aiuto: "Raccontaci da dove nasce il progetto, che cosa vorresti sviluppare durante la residenza e quale risultato vorresti raggiungere." |
| Hai materiali che possiamo ascoltare o consultare? | URL O | — |

### 5.3 La tua residenza

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Quanto tempo vorresti dedicare al progetto? | Radio R | Una giornata; Da 2 a 3 giorni; Da 4 a 7 giorni; Più di una settimana; Ho in mente una durata specifica; Da definire insieme. Se durata specifica: "Numero indicativo di giornate di lavoro" (N R). |
| Quando vorresti organizzare la residenza? | Radio R | Ho già individuato delle date; Ho un periodo indicativo, ma sono flessibile; Non ho ancora deciso. Prima: "Dal" e "Al" (Data R, intervallo coerente). Seconda: "Periodo desiderato" (Testo R, es. primavera 2027). |
| Di quali spazi pensi di avere bisogno? | Multi O | Studio di registrazione; Sala prove e preproduzione; Spazio per riprese audio e video; Spazio per preparazione live; Vorrei farmi consigliare. |
| Hai esigenze particolari di strumentazione? | Radio O | Porterò la mia strumentazione; Vorrei utilizzare la strumentazione degli studi; Entrambe le possibilità; Ho bisogno di un consiglio. Seconda e terza: "Strumenti o attrezzature di cui potresti avere bisogno" (Area O, placeholder "Es. pianoforte, amplificatori, sintetizzatori"). |
| Quali figure professionali vorresti coinvolgere? | Multi O | Producer; Sound engineer; Musicisti e turnisti; Arrangiatore; Direzione artistica; Fotografo o videomaker; Ho già un mio team; Da definire insieme. |
| Hai bisogno di supporto per il pernottamento? | Radio O | Sì, vorrei informazioni sulle possibilità di alloggio; No, siamo già organizzati; Da valutare. Prima: "Numero di persone da ospitare" (N O) e "Eventuali esigenze organizzative" (Area O). |
| Hai già previsto un budget? | O | §3.3, con etichetta dell'importo "Budget complessivo indicativo in euro". |
| Altre esigenze organizzative | Area O | — |

La durata indica una preferenza, non pacchetti o prezzi effettivi. Le figure della rete e le risorse sono richieste da valutare; avere un proprio team non esclude l'esigenza di altre figure.

### 5.4 Recapiti

Recapiti comuni. Domanda aggiuntiva O, Radio: **Come preferiresti proseguire?** Ricevere informazioni e una proposta; Organizzare un primo incontro conoscitivo; Effettuare un sopralluogo a Muziki Factory; Non ho preferenze.

### 5.5 Riepilogo e accessi

Sezioni: Profilo e partecipanti; Progetto; Periodo e durata; Spazi e risorse; Supporto professionale; Logistica; Budget e prossimo passo; Recapiti.

CTA finale: **Richiedi la tua residenza**. Accompagnamento: "La richiesta non costituisce una conferma di prenotazione." Accessi: Contatti e pagina Residenze (`/residencies`), utilizzando lo stesso percorso. Non sostituire il sito pubblico del configuratore esistente né introdurre un secondo percorso avanzato adesso.

## 6. F03 — Produzione di un disco in vinile

**Finalità:** richiesta di produzione/preventivo sufficientemente qualificata per utenti esperti e alla prima esperienza. Preferenze produttive da verificare con AFG Record Manufacturing, non catalogo. Non implementare calcolatore di prezzi, regole di durata per lato, minimi di tiratura, disponibilità o ordini automatici.

Sovratitolo: PRODUZIONE VINILE. Titolo: **Dai una forma fisica alla tua musica.** Descrizione: "Dal suono al supporto, ogni disco racconta una scelta artistica. Realizza il tuo vinile attraverso le competenze e le risorse della rete di Discografica Romana." CTA di accesso: "Configura il tuo vinile".

Passaggi: 1 Conosciamoci; 2 Il progetto discografico; 3 Configura il disco; 4 Tempistiche e contatti; 5 Riepilogo.

### 6.1 Conosciamoci

Profilo comune R. **Hai già prodotto un disco in vinile?** (Radio O): Sì, conosco già il processo; Sì, ma ho bisogno di supporto per questa produzione; No, è il mio primo vinile. Non nascondere le opzioni tecniche ai principianti. Usare le spiegazioni già previste, senza inventare specifiche AFG.

### 6.2 Il progetto discografico

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Titolo del progetto | Testo O | — |
| Artista o progetto musicale | Testo R | Riutilizzare il campo pertinente del profilo se identifica lo stesso artista/progetto; altrimenti richiederlo. |
| Che tipo di pubblicazione stai realizzando? | Radio R | Singolo; EP; Album; Compilation; Ristampa; Edizione speciale; Altro; Da definire. |
| Numero di brani | N O | Ammesso Da definire. |
| Durata complessiva del repertorio | N O | Minuti e secondi oppure Da definire. |
| A che punto sono i materiali audio? | Radio R | Il materiale è ancora in produzione; Ho completato le registrazioni; Ho completato il mix; Ho già i master digitali; Ho già i master preparati per il vinile; Ho bisogno di una valutazione tecnica. |
| Hai già una suddivisione dei brani per lato? | Radio O | Sì; No; Da definire. Se Sì: campi facoltativi per durata di ogni lato in minuti e secondi. Due lati per disco: A/B, C/D per doppio; numero non noto: campo libero "Suddivisione e durata dei lati". Aggiornare in base al numero di dischi quando definito. Nessun limite produttivo automatico. |
| Link al repertorio o ai materiali | URL O | — |

### 6.3 Configura il disco — selettori visuali

I controlli visuali sono vere scelte accessibili, non immagini statiche decorative. Usare semplici SVG/CSS, senza nuove dipendenze o asset esterni. Proporzioni indicative: 7", 10", 12" con diametri relativi. Non utilizzare valori di esempio come default. Tutte le preferenze sono modificabili.

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Formato | Radio R, visuale | 7"; 10"; 12"; Non so ancora quale formato scegliere. Tre rappresentazioni grafiche del disco con diametri diversi e label; ultima scelta equivalente a Da definire. |
| Velocità di riproduzione | Radio O | 33⅓ RPM; 45 RPM; Da definire. |
| Numero di dischi per copia | Radio R | Disco singolo; Doppio vinile; Altro / da definire. |
| Tiratura indicativa | Radio R, visuale | 100; 200; 300; 500; 1000; Altra; Ho bisogno di un consiglio sulla tiratura. Se Altra: "Numero di copie desiderato" (N R). Valori esemplificativi, non minimi o listino. |
| Colore e finitura | Radio O, visuale | Nero; Colorato; Trasparente; Effetto speciale; Da definire. Mostrare una rappresentazione indicativa del disco coerente con la scelta. |
| Confezionamento | Radio O | Copertina singola; Copertina apribile (gatefold); Confezione personalizzata; Da definire insieme. Se personalizzata: "Descrivi la confezione desiderata" (Area O). |
| Elementi aggiuntivi | Multi O | Busta interna personalizzata; Inserto stampato; Booklet; Sticker; Confezionamento protettivo; Altre personalizzazioni. |
| Note tecniche | Area O | — |

**Condizione colore:** se Colorato, mostrare "Preferenza cromatica" con campioni Giallo (#efbd17), Rosso (#bb3439), Blu (#325caa), Verde (#478361), Bianco (#e6e5de), Altro. Radio O con nome accessibile, focus e segno di selezione non basato solo sul colore. Se Altro: "Descrivi il colore desiderato" (Testo O). Se Effetto speciale: "Descrivi l'effetto o inserisci un riferimento" (Area O). Non mostrare opzioni di colore quando non pertinenti. Questi campioni sono indicativi, non colori disponibili certificati. Usare una rappresentazione neutra se non selezionato.

Mostrare una sintesi visuale aggiornata della configurazione (formato, numero dischi, tiratura, colore/finitura), senza dati inventati per le scelte mancanti. Testo: "La configurazione esprime le tue preferenze. Disponibilità, compatibilità e costi saranno verificati dallo staff." Questo è un chiarimento operativo, non una notice di staging.

### 6.4 Configura il disco — grafiche e supporto aggiuntivo

**Hai già preparato le grafiche per il tuo vinile?** Radio O:

| Opzione | Campo condizionale facoltativo |
|---|---|
| Sì, ho tutti gli esecutivi pronti | Link agli esecutivi (URL) |
| Ho le grafiche, ma devono essere adattate alla stampa | Descrivi i materiali disponibili (Area) |
| Ho soltanto un concept grafico | Riferimenti visivi (URL) |
| Ho bisogno di sviluppare le grafiche | Registrare la necessità di supporto grafico, senza aggiungere ulteriori campi obbligatori |
| Non ho ancora deciso | Nessuno |

"Hai esigenze particolari per la tua edizione?" (Area O). Aiuto: "Descrivi eventuali personalizzazioni, materiali, inserti o elementi che vorresti includere."

**Hai bisogno di supporto oltre alla produzione del vinile?** Multi O: Preparazione audio e mastering; Progettazione grafica; Distribuzione delle copie fisiche; Fotografie e contenuti promozionali; Presentazione dell'uscita ed eventuale evento; Vorrei valutare le possibilità insieme; Nessun supporto aggiuntivo. L'ultima opzione esclude tutte le altre e viceversa. Non imporre servizi complementari.

### 6.5 Tempistiche e contatti

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Hai una data di uscita prevista? | Radio O | Sì; Ho un periodo indicativo; Da definire. Sì: "Data di uscita prevista" (Data R); periodo: "Periodo di uscita" (Testo R). |
| Hai una data entro cui vorresti ricevere le copie? | Data O o Da definire | "Data di consegna desiderata". Distinta dalla pubblicazione, nessun impegno di consegna. |
| Dove dovrebbero essere consegnati i dischi? | Testo O | Città e paese, non indirizzo completo. |
| Hai già previsto un budget? | O | §3.3 |

Recapiti comuni.

### 6.6 Riepilogo e accessi

Sezioni: Profilo e artista; Repertorio e materiali audio; Configurazione del disco; Confezionamento e personalizzazioni; Materiali grafici; Supporto aggiuntivo; Tempistiche e consegna; Budget; Recapiti. Sintesi visuale del vinile con formato, numero dischi, tiratura e finitura effettivi (niente cover immaginarie presentate come grafiche dell'artista).

CTA finale: **Richiedi un preventivo**. Accompagnamento: "Le specifiche saranno valutate dallo staff prima della formulazione di un preventivo. La richiesta non costituisce un ordine."

Accessi: Contatti, pagina/sezione Vinile e relativi link già presenti. Mantenere la pagina dedicata e gli URL esistenti. Non riorganizzare Produzioni in questa fase. Catalogo AFG, colori, test pressing, lavorazioni, file tecnici, preventivi, Space Cadets e responsabilità sono da verificare con il team.

## 7. F04 — Produzione musicale

**Finalità:** richiesta musicale/audio specialistica, distinta dal coordinamento complessivo F01. Supportare selezioni multiple di interventi, senza obbligare a compilare i blocchi non pertinenti.

Sovratitolo: PRODUZIONE MUSICALE. Titolo: **Dai forma al tuo suono.** Descrizione: "Dalla prima idea all'ultima frequenza. Mettiamo in relazione spazi, strumenti e competenze per accompagnare la tua musica nelle diverse fasi della produzione." CTA di accesso: "Raccontaci il tuo progetto". Tag: Arrangiamento; Produzione; Recording; Mix; Mastering.

Passaggi: 1 Conosciamoci; 2 Il progetto musicale; 3 La produzione; 4 Tempistiche e contatti; 5 Riepilogo.

### 7.1 Conosciamoci

Profilo comune R. **Per quale progetto stai richiedendo una produzione?** (Radio R): Per un mio progetto artistico; Per la mia band o il mio collettivo; Per un artista che rappresento; Per una produzione su commissione; Per un progetto personale o amatoriale; Altro.

### 7.2 Il progetto musicale

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Nome del progetto | Testo O | — |
| Che cosa stai realizzando? | Radio R | Singolo; EP; Album; Cover o reinterpretazione; Beat o produzione strumentale; Colonna sonora; Musica per contenuti audiovisivi o pubblicitari; Progetto sperimentale; Altro / da definire. |
| Quanti brani sono coinvolti? | N R o Da definire | Quantità complessiva. |
| A che punto sei con il progetto? | Radio R | Ho un'idea musicale da sviluppare; Ho già scritto i brani; Ho realizzato delle demo; Ho completato gli arrangiamenti; Ho già delle registrazioni da completare; Ho completato le registrazioni; Ho già dei mix da finalizzare; Ho bisogno di una valutazione del materiale. |
| Come descriveresti la tua musica? | Testo O | — |
| Quali sono i tuoi riferimenti artistici e sonori? | Testo O | — |
| Raccontaci il tuo progetto | Area R | Aiuto: "Descrivi la tua idea, il suono che vorresti ottenere e gli aspetti sui quali senti di avere bisogno di supporto." |
| Link a demo, registrazioni o riferimenti | URL O | — |

### 7.3 La produzione — scelta degli interventi

**Su quali aspetti vuoi lavorare?** Multi R. Aiuto: "Seleziona uno o più interventi." Mostrare descrizioni e blocchi di approfondimento condizionali nell'ordine qui indicato:

| Opzione | Descrizione |
|---|---|
| Scrittura e preproduzione | Sviluppo delle idee, arrangiamenti e preparazione delle sessioni. |
| Produzione musicale | Definizione del suono e costruzione della produzione. |
| Registrazione | Sessioni in studio per strumenti e voci. |
| Editing audio | Preparazione e rifinitura delle registrazioni. |
| Mix | Equilibrio, trattamento e caratterizzazione sonora. |
| Mastering | Finalizzazione del materiale per i supporti di destinazione. |
| Non so ancora di quali interventi ho bisogno | Esclusiva rispetto a tutte le altre; non mostrare blocchi tecnici. |

Per ogni intervento selezionato, consentire O di specificare se riguarda tutti i brani o solo parte del repertorio; se parte, campo "Numero di brani per questo intervento" (N R). Riutilizzare il totale dichiarato, senza ripeterlo in ogni blocco. Se il totale è noto, la quantità parziale non può superarlo. Se è da definire, ammettere anche quantità parziale da definire.

#### A. Scrittura e preproduzione

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Da quale materiale partiamo? | Multi O | Idee; Testi; Bozze; Demo; Brani già scritti; Altro. |
| Di quale supporto hai bisogno? | Multi R | Scrittura musicale; Testi; Arrangiamento; Armonizzazione; Orchestrazione; Sviluppo del repertorio; Da definire. |
| Hai già una formazione o una strumentazione definita? | Radio O | Sì; Parzialmente; No. |
| Hai bisogno di coinvolgere altri musicisti? | Radio O | Sì; No; Da valutare. |
| Hai esigenze particolari? | Area O | — |

#### B. Produzione musicale

- **Che tipo di produzione stai cercando?** (Radio R): Produzione di un brano a partire da una demo; Costruzione di una produzione da zero; Produzione elettronica o beatmaking; Produzione con strumenti acustici ed elettrici; Sound design e sperimentazione sonora; Completamento o revisione di una produzione esistente; Da definire insieme.
- **Hai già un producer di riferimento?** (Radio O): Sì, fa parte del progetto; No, vorrei lavorare con un producer della rete; Vorrei valutare una collaborazione; Non ho ancora deciso.
- **Quali strumenti, sonorità o tecniche vorresti esplorare?** (Area O).

#### C. Registrazione

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Che cosa devi registrare? | Multi R | Voce; Batteria e percussioni; Basso; Chitarre; Pianoforte e tastiere; Synth e strumenti elettronici; Archi; Fiati; Ensemble o band completa; Altro; Da definire. Se Altro: "Specifica gli strumenti" (Testo R). |
| Come vorresti registrare? | Radio R | In presa diretta; Uno strumento alla volta; Combinando le due modalità; Ho bisogno di un consiglio. |
| Hai già un sound engineer? | Radio O | Sì, porterò il mio tecnico; Vorrei coinvolgere un tecnico della rete DR; Da definire. |
| Strumentazione | Radio O | Porterò la mia strumentazione; Vorrei utilizzare quella degli studi; Entrambe; Da definire. Seconda/terza: "Strumentazione desiderata" (Area O). |
| Numero indicativo di musicisti | N O | — |
| Altre esigenze tecniche | Area O | — |

Non applicare ancora le regole del configuratore Residenze né attribuire automaticamente uno studio.

#### D. Editing audio

- **Quali interventi richiedi?** (Multi R): Comping e selezione delle take; Editing ritmico; Correzione dell'intonazione; Pulizia delle registrazioni; Preparazione delle tracce per il mix; Altro; Ho bisogno di una valutazione. Ultima opzione esclusiva; Altro specificabile.
- **Hai già le registrazioni separate?** (Radio O): Sì; No; Parzialmente; Da verificare. Se pertinente, "Link alle registrazioni" (URL O, non duplicare il riferimento generale).

#### E. Mix

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Hai già completato le registrazioni? | Radio R | Sì; Parzialmente; No. |
| Come sono organizzati i materiali? | Radio O | Tracce separate; Stem; Sessione DAW; Da verificare. |
| Hai già realizzato un rough mix? | Radio O | Sì; No. |
| Hai riferimenti sonori per il mix? | Area O e URL O | Testo e link. |
| Hai esigenze particolari? | Area O | — |

#### F. Mastering

- **Qual è la destinazione del materiale?** (Radio R): Distribuzione digitale e streaming; Vinile; CD; Audiovisivo; Più supporti differenti; Altro / da definire. Se più supporti: Multi R tra Distribuzione digitale e streaming, Vinile, CD, Audiovisivo, Altro (specificabile).
- **I mix sono definitivi?** (Radio R se si richiede mastering senza mix; O se si richiede anche mix): Sì; No; Da verificare. Non impedire l'invio quando il mix deve ancora essere fatto.
- **Quale materiale hai a disposizione?** (Radio O): Mix stereo; Stem; Da verificare.
- **Hai bisogno di versioni differenti?** (Radio O): Sì; No; Da valutare.
- **Hai indicazioni o riferimenti tecnici?** (Area O).

### 7.4 Tempistiche e contatti

Periodo desiderato per iniziare (Testo O); Eventuale scadenza di consegna (Data O); Eventuale data di pubblicazione (Data O); budget comune O; recapiti comuni. Riutilizzare i link raccolti.

### 7.5 Riepilogo e accessi

Sezioni: Profilo; Progetto; Interventi richiesti (con sottosezioni attive); Figure professionali e risorse; Destinazione; Tempistiche e budget; Recapiti. Evitare duplicazioni. CTA finale: **Richiedi una proposta di produzione**. Accompagnamento: "Le attività, le tempistiche e i costi saranno definiti attraverso un confronto con il nostro team."

Accessi: Contatti e pagina/sezione Produzione musicale; in futuro schede studio e articoli pertinenti con attività Registrazione, Mix o Mastering preselezionabile ma modificabile. Non creare contenuti nuovi per costruire questi collegamenti; non replicare il form Residenze.

## 8. F05 — Foto, video e live session

**Finalità:** brief creativo e produttivo per artisti, etichette, management, agenzie e brand. Portfolio e showreel sono da valorizzare nella successiva revisione dei contenuti; non inventare lavori o disponibilità di professionisti.

Sovratitolo: PRODUZIONE AUDIOVISIVA. Titolo: **Dai un'immagine al tuo suono.** Descrizione: "Ogni progetto ha qualcosa da raccontare. Costruiamo immagini, contenuti e narrazioni visive attraverso l'incontro tra musica, fotografia e filmmaking." CTA di accesso: "Raccontaci la tua idea". Tag: Videoclip; Fotografia; Live session; Documentari; Content production.

Passaggi: 1 Conosciamoci; 2 Il concept; 3 La produzione; 4 Consegna e contatti; 5 Riepilogo.

### 8.1 Conosciamoci

Profilo comune R. **Per chi stai realizzando il contenuto?** (Radio R): Per il mio progetto artistico; Per la mia band o il mio collettivo; Per un artista che rappresento; Per un brand o una campagna; Per un evento o un'iniziativa culturale; Per un progetto personale; Altro.

Artista o cliente rappresentato (Testo O per etichetta, management, agenzia; riutilizzare profilo); Sito o profilo social del progetto (URL O).

### 8.2 Il concept

**Che cosa vuoi realizzare?** Multi R. Aiuto: "Puoi selezionare più tipologie di contenuto."

| Opzione | Descrizione |
|---|---|
| Videoclip | Un racconto visivo costruito attorno a un brano musicale. |
| Live session | Una performance musicale registrata e filmata. |
| Shooting fotografico | Ritratti, fotografie promozionali e immagini editoriali. |
| Contenuti social e promozionali | Reel, teaser, estratti e contenuti per campagne. |
| Documentario e storytelling | Racconti, interviste, backstage e processi creativi. |
| Documentazione di un evento | Fotografie e riprese di appuntamenti live o culturali. |
| Produzione pubblicitaria | Contenuti audiovisivi per brand, agenzie e campagne. |
| Altro / da definire | Un'idea da sviluppare attraverso un confronto. |

Se Altro / da definire: "Descrivi il contenuto che hai in mente" (Area O; non duplicare la descrizione obbligatoria se costituisce la stessa informazione).

**Qual è l'obiettivo della produzione?** Multi O: Accompagnare un'uscita discografica; Costruire o rafforzare l'identità di un artista; Promuovere un progetto sui social; Documentare una performance o un processo creativo; Realizzare materiali per stampa e press kit; Promuovere un evento; Realizzare una campagna pubblicitaria; Sperimentare un linguaggio visivo; Altro / da definire.

**Hai già un'idea creativa definita?** Radio R:

| Risposta | Campi condizionali |
|---|---|
| Sì, ho già un concept preciso | "Descrivi il tuo concept" (Area R; aiuto: "Raccontaci l'idea, il linguaggio visivo e gli elementi già definiti."); "Link a trattamento, storyboard o moodboard" (URL O). |
| Ho delle idee e dei riferimenti da sviluppare | "Quali idee vorresti sviluppare?" (Area R); "Riferimenti visivi" (URL O). |
| Vorrei costruire il concept insieme a voi | "Che cosa vorresti comunicare attraverso questo contenuto?" (Area R). |

### 8.3 La produzione — blocchi condizionali

Mostrare soltanto i blocchi pertinenti alle tipologie selezionate. Gli approfondimenti tecnici e produttivi sono O. Condividere le informazioni sulla medesima location, partecipanti, formazione e concept quando più contenuti appartengono alla stessa produzione; permettere di specificare differenze con note, senza imporre duplicati. Nessun parametro tecnico non concordato (camere, ottiche, codec, ecc.).

#### A. Videoclip

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Il brano è già disponibile? | Radio O | Master definitivo; Mix; Demo; Ancora in produzione. |
| Titolo del brano | Testo O | — |
| Durata indicativa | N O | Minuti e secondi / Da definire. |
| Che tipo di videoclip immagini? | Radio O | Narrativo; Performance; Sperimentale; Animazione; Ibrido; Da definire. |
| Chi dovrebbe comparire nel video? | Multi O | Artista; Band; Attori o performer; Nessuna persona; Da definire. |
| Hai già una location? | Radio O | Sì; No; Da individuare insieme. Se Sì: "Location desiderata" (Testo O). |
| Link al brano | URL O | — |

L'animazione è un'esigenza da valutare, non una prestazione garantita.

#### B. Live session

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Che tipo di performance vuoi registrare? | Radio O | Un singolo brano; Più brani; Un set completo; Da definire. Se più brani: "Numero indicativo di brani" (N O). Se set: "Durata indicativa del set in minuti" (N O). |
| Numero di musicisti | N O | — |
| Formazione e strumenti coinvolti | Area O | Placeholder: Es. batteria, basso, chitarra, synth e voce |
| Come vorresti gestire l'audio? | Radio O | Registrazione audio e video della performance dal vivo; Riprese su una traccia audio già disponibile; Una combinazione delle due modalità; Da definire insieme. |
| Dove vorresti realizzare la sessione? | Radio O | Negli spazi di Muziki Factory; In una location esterna; Vorrei valutare le possibilità. Se esterna: "Location desiderata" (Testo O, luogo o città). |

#### C. Shooting fotografico

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Che tipo di fotografie cerchi? | Multi O | Ritratti; Foto di gruppo; Press kit; Copertina; Fotografie editoriali; Backstage; Altro. |
| Quante persone saranno fotografate? | N O | Da definire ammesso. |
| Quante immagini finali vorresti ricevere? | N O | Da definire ammesso. |
| Dove vorresti realizzare lo shooting? | Radio O | Studio; Location esterna; Da individuare. Se esterna: riferimento della location O. |
| Hai bisogno di supporto aggiuntivo? | Multi O | Styling; Make-up; Direzione artistica; Scenografia; Da valutare. |
| Hai riferimenti fotografici? | Area e URL O | — |

#### D. Contenuti social e promozionali

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Quali contenuti ti servono? | Multi O | Reel; Teaser; Contenuti verticali; Estratti; Video promozionali; Fotografie. |
| Dove verranno pubblicati? | Multi O | Instagram; TikTok; YouTube; Sito web; Altre piattaforme. |
| Quanti contenuti vorresti realizzare? | N O | Da definire ammesso. |
| È una produzione singola o continuativa? | Radio O | Singola; Campagna; Collaborazione periodica. |
| Hai già dei materiali da utilizzare? | Radio O | Sì; No; Parzialmente. |
| Esiste un piano editoriale? | Radio O | Sì; No; In preparazione. |

Se anche Videoclip è selezionato, consentire la richiesta di estratti del videoclip senza un secondo concept (selezione "Estratti" già prevista, eventuali note).

#### E. Documentario e storytelling

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Che cosa vorresti raccontare? | Area O | — |
| Quali contenuti immagini? | Multi O | Interviste; Backstage; Making of; Documentazione artistica; Racconto di un progetto. |
| Quante persone saranno coinvolte? | N O | Da definire ammesso. |
| Su quale periodo si sviluppa il racconto? | Radio O | Singola giornata; Più giornate; Progetto continuativo. |
| Durata indicativa del contenuto finale | Testo O | Da definire ammesso. |
| Esistono già materiali d'archivio? | Radio O | Sì; No; Parzialmente. |

#### F. Documentazione di un evento

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Tipologia di evento | Radio O | Concerto; Festival; Showcase; Evento culturale; Evento privato; Altro. |
| Data dell'evento | Data O | — |
| Luogo dell'evento | Testo O | — |
| Durata indicativa | N O | Ore / Da definire. |
| Che cosa desideri documentare? | Multi O | Performance; Pubblico; Backstage; Interviste; Intero evento. |
| Materiali richiesti | Multi O | Fotografie; Recap video; Riprese integrali; Estratti social. |
| Sono previste limitazioni di accesso o ripresa? | Area O | — |

#### G. Produzione pubblicitaria / contesto agenzia o brand

Mostrare questo blocco se Produzione pubblicitaria è selezionata oppure se l'interlocutore è un'agenzia/brand o il contenuto è per un brand/campagna. Riutilizzare cliente, concept e canali già indicati.

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Brand, prodotto o campagna | Testo O | — |
| Obiettivo della comunicazione | Area O | — |
| Pubblico di riferimento | Testo O | — |
| Canali di destinazione | Multi O | Social; Web; Advertising; Televisione; Eventi; Altro. |
| Esistono linee guida del brand? | Radio O | Sì; No; In preparazione. |
| Materiali richiesti | Area O | — |
| Utilizzo previsto dei contenuti | Multi O | Organico; Pubblicitario; Interno; Da definire. |
| Durata e territorio di utilizzo previsti | Testo O | — |

Questi dati non determinano automaticamente licenze, diritti o costi.

### 8.4 Consegna e contatti

**Come vorresti ricevere i tuoi contenuti?** Multi O, visuale se pertinente a immagini/video: Orizzontale 16:9; Verticale 9:16; Quadrato 1:1; Vorrei farmi consigliare sui formati (esclusiva). Rappresentare le proporzioni con rettangoli semplici e label accessibili, non imporre proporzioni fotografiche se non pertinenti. Aiuto: "Seleziona i formati di cui pensi di avere bisogno."

**Hai già individuato una scadenza?** Radio O: Sì, ho una data precisa ("Data di consegna desiderata", Data R se visibile); Ho un periodo indicativo ("Periodo desiderato", Testo R); Non ho ancora deciso.

Budget comune O; recapiti comuni. Non duplicare materiali già raccolti. Campi obbligatori del percorso: profilo (con condizionali comuni), almeno una tipologia, scelta stato del concept e descrizione creativa, nome ed email. Le altre informazioni restano O.

### 8.5 Riepilogo e accessi

Sezioni: Profilo; Contenuti richiesti; Obiettivi e concept; Produzione (blocchi attivi); Location e risorse; Consegna; Tempistiche e budget; Recapiti. CTA finale: **Richiedi una proposta creativa**. Accompagnamento: "Definiremo insieme concept, modalità di produzione, materiali finali e costi."

Accessi: Contatti, produzione audiovisiva, in futuro videoclip, live session, gallerie, eventi, diari di residenza, Replay Filmmaker con la tipologia pertinente preselezionabile e modificabile. Lavorazioni e responsabilità da validare con i professionisti coinvolti.

## 9. F06 — Distribuzione e pubblicazione

**Finalità:** distinguere distribuzione digitale, gestione/trasferimento di cataloghi e preparazione complessiva di un'uscita. Nessuna promessa di streaming, playlist, stampa o mantenimento delle statistiche; niente tariffe, percentuali o provider inventati.

Sovratitolo: DISTRIBUZIONE E PUBBLICAZIONE. Titolo: **Porta la tua musica fuori dallo studio.** Descrizione: "Ogni uscita è l'inizio di un nuovo percorso. Dalla preparazione dei materiali alla pubblicazione, individuiamo insieme le risorse e le competenze necessarie per portare la tua musica al pubblico." CTA di accesso: "Prepara la tua uscita". Tag: Distribuzione; Release planning; Metadati; Identità visiva; Promozione.

Passaggi: 1 Conosciamoci; 2 La pubblicazione; 3 Distribuzione e supporto; 4 Tempistiche e contatti; 5 Riepilogo.

### 9.1 Conosciamoci

Profilo comune R. Per quale artista stai presentando la richiesta? (Testo R se si rappresenta un artista; riutilizzare Artista rappresentato del profilo). Link ai profili artistici esistenti (URL O, non duplicare più avanti).

**Hai già pubblicato musica?** Radio R: No, sarà la mia prima pubblicazione; Sì, ho già pubblicato autonomamente; Sì, attraverso un'etichetta discografica; Sì, gestisco le pubblicazioni di altri artisti; Altro.

### 9.2 La pubblicazione

**Che cosa vuoi pubblicare?** Radio R:

| Opzione | Descrizione |
|---|---|
| Una nuova uscita | Pubblicare materiale musicale inedito. |
| Una nuova edizione | Ripubblicare o rielaborare materiale già pubblicato. |
| Un catalogo esistente | Valutare il trasferimento o la gestione di più pubblicazioni. |
| Un piano di pubblicazioni | Organizzare diverse uscite nel tempo. |
| Ho bisogno di orientamento | Comprendere quale percorso distributivo sia più adatto. |

**Nuova uscita / nuova edizione:** Tipologia di pubblicazione (Radio O: Singolo; EP; Album; Compilation; Altro / da definire); Numero di brani (N O); Titolo della pubblicazione (Testo O). Solo nuova edizione: Link alla pubblicazione originale (URL O); Che cosa cambierà rispetto all'edizione precedente? (Area O).

**Catalogo esistente:** Numero indicativo di pubblicazioni (N O); Link al catalogo esistente (URL O); Hai attualmente un distributore? (Radio O: Sì; No; Da verificare); se Sì: Quale distributore utilizzi? (Testo O). Condividere il dato con §9.3A.

**Piano di pubblicazioni:** Quante pubblicazioni stai pianificando? (N O); Su quale periodo vorresti sviluppare il piano? (Testo O, es. nei prossimi sei mesi).

**Orientamento:** Raccontaci che cosa vorresti fare (Area O).

**Nuova uscita, nuova edizione o piano di pubblicazioni** — Quali materiali hai già a disposizione? (Multi O): Master audio definitivi; Copertina; Titoli e crediti dei brani; Fotografie promozionali; Biografia e press kit; Video e contenuti social; Codici ISRC o UPC/EAN già assegnati; Materiali ancora da preparare. L'ultima opzione può convivere con materiali già disponibili. Aiuto: "Seleziona tutti quelli disponibili."

Materiali e diritti, dove pertinenti alla nuova uscita/edizione/piano o catalogo da gestire:

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Qual è lo stato dei master? | Radio O | Definitivi; Da finalizzare; In produzione; Da verificare. |
| Le grafiche sono pronte? | Radio O | Sì; Parzialmente; No; Da verificare. |
| Il repertorio è originale? | Radio O | Originale; Cover; Remix; Repertorio misto; Altro. |
| I diritti e le autorizzazioni per la pubblicazione sono stati verificati? | Radio O | Sì; Parzialmente; No; Ho bisogno di orientamento. |

Per catalogo, non imporre domande sulla preparazione di nuovi master e grafiche; mantenere diritti/identificativi/accordi pertinenti. In caso di cover/remix mostrare il testo: "Prima della pubblicazione sarà necessario verificare i diritti e le autorizzazioni pertinenti." Non chiedere documenti, contratti o dichiarazioni formali.

### 9.3 Distribuzione e supporto

**Di quale supporto hai bisogno?** Multi R. Aiuto: "Puoi selezionare più risposte."

| Opzione | Descrizione |
|---|---|
| Distribuzione digitale | Pubblicazione della musica sulle piattaforme digitali. |
| Preparazione dei materiali e dei metadati | Organizzazione di audio, crediti e informazioni della pubblicazione. |
| Pianificazione dell'uscita | Definizione delle attività e del calendario. |
| Identità visiva | Copertina, grafiche e materiali fotografici. |
| Contenuti promozionali | Video, teaser, reel e altri contenuti per l'uscita. |
| Presentazione e comunicazione | Preparazione del racconto del progetto e dei materiali stampa. |
| Produzione e distribuzione fisica | Valutazione di un'edizione in vinile o altri supporti. |
| Presentazione dal vivo | Valutazione di un evento o di una performance dedicata. |
| Coordinamento complessivo dell'uscita | Organizzazione delle diverse attività attraverso un unico referente. |
| Vorrei capire insieme di cosa ho bisogno | Esclusiva; non mostrare blocchi specialistici. |

Il coordinamento complessivo può convivere con le altre attività e non le seleziona automaticamente.

#### A. Distribuzione digitale (anche per catalogo esistente)

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Hai già un distributore? | Radio O | Sì; No; Da verificare. Se Sì: "Quale distributore utilizzi?" (Testo O). |
| Che cosa stai cercando? | Radio O | Nuova distribuzione; Cambio di distributore; Supporto con la distribuzione attuale. |
| Hai già profili artista sulle piattaforme? | Radio O | Sì; No; Soltanto su alcune; Non so. |
| Link ai profili esistenti | URL O | Riutilizzare quelli già forniti. |
| Hai esigenze distributive particolari? | Area O | — |

Se catalogo o cambio distributore: "Hai codici identificativi già assegnati?" (Radio O: Sì; No; Da verificare); "Hai accordi distributivi attivi?" (Radio O: Sì; No; Da verificare); "Eventuali scadenze contrattuali da considerare" (Testo O). Nessuna automazione di trasferimento.

#### B. Pianificazione dell'uscita / coordinamento complessivo

**Quali aspetti vorresti organizzare?** (Multi O): Calendario delle pubblicazioni; Sequenza di singoli, EP o album; Preparazione dei materiali; Coordinamento delle figure professionali; Pianificazione dei contenuti promozionali; Presentazione pubblica del progetto; Da definire insieme. "Attività già programmate" (Area O).

#### C. Identità visiva e contenuti (se almeno una delle due attività è selezionata)

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Quali materiali ti servono? | Multi O | Copertina; Fotografie; Grafiche; Videoclip; Teaser; Reel. |
| Hai già un'identità visiva? | Radio O | Sì; Parzialmente; No. |
| Hai già un concept per l'uscita? | Radio O | Sì; Da sviluppare; No. |
| Hai riferimenti creativi? | Area e URL O | — |

Non replicare F05.

#### D. Presentazione e comunicazione

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Hai già una strategia di comunicazione? | Radio O | Sì; Parzialmente; No. |
| Di quali materiali hai bisogno? | Multi O | Biografia; Press kit; Comunicato; Racconto dell'uscita; Materiali social. |
| Lavori già con professionisti della comunicazione? | Radio O | Sì; No; Da definire. |
| Quali obiettivi vorresti raggiungere? | Area O | — |

#### E. Produzione e distribuzione fisica

Supporto desiderato (Radio O: Vinile; CD; Altro; Da definire). Che cosa ti serve? (Radio O: Produzione di nuove copie; Distribuzione di copie già disponibili; Entrambe; Da definire). Tiratura indicativa (N O). Non replicare F03. Per Preparazione dei materiali e dei metadati e Presentazione dal vivo è sufficiente registrare la selezione, utilizzando le informazioni generali già raccolte; nessun ulteriore blocco specialistico inventato.

### 9.4 Tempistiche e contatti

**Quando vorresti pubblicare?** Radio O: Ho già stabilito una data; Ho un periodo indicativo; Vorrei definire il calendario insieme. Se data: "Data di uscita desiderata" (Data R) e "La data è già stata annunciata pubblicamente?" (Radio O: Sì; No). Se periodo: "Periodo desiderato" (Testo R, es. primavera 2027). Per catalogo esistente interpretare il calendario come periodo desiderato per il trasferimento/gestione, senza richiedere una nuova pubblicazione; label specifica "Quando vorresti avviare il trasferimento o la gestione del catalogo?".

"Hai altre scadenze da rispettare?" (Area O; placeholder "Concerti, presentazioni, campagne o altre attività già programmate."). Budget comune O; recapiti comuni; riutilizzare link pertinenti.

### 9.5 Riepilogo e accessi

Sezioni: Profilo; Pubblicazione/catalogo; Materiali e diritti; Distribuzione; Supporto richiesto; Calendario; Budget; Recapiti. Evidenziare la data già annunciata quando presente. CTA finale: **Richiedi una proposta per la tua uscita**. Accompagnamento: "Valuteremo insieme materiali, modalità di pubblicazione, attività e condizioni."

Accessi: Contatti, sezione distribuzione e preparazione dell'uscita; in futuro articoli, schede artista e casi discografici pertinenti. I Love Karaoke resta un'ipotesi commerciale da chiarire, non un servizio autonomo da aggiungere. Provider, remunerazione, criteri di accesso, gestione del catalogo, promozione, Space Cadets, contratti e responsabilità sono aperti.

## 10. F07 — Eventi e progetti culturali

**Finalità:** richiesta di progettazione, produzione o supporto specialistico per iniziative di un committente. Distinta dalla pagina Eventi pubblica (`/events`, calendario e archivio). Nessun evento futuro, location o programma da considerare confermato sulla base di questo documento.

Sovratitolo: EVENTI E PROGETTI CULTURALI. Titolo: **Creiamo occasioni per incontrarci.** Descrizione: "La musica prende vita attraverso gli incontri. Mettiamo in relazione artisti, professionisti, spazi e idee per sviluppare eventi e progetti culturali." CTA di accesso: "Progettiamo il tuo evento". Tag: Live; Showcase; Festival; Formazione; Progettazione culturale.

Passaggi: 1 Conosciamoci; 2 Il progetto; 3 Organizzazione e produzione; 4 Budget e contatti; 5 Riepilogo.

### 10.1 Conosciamoci

Profilo comune R. **Qual è il tuo ruolo nell'iniziativa?** Radio R: Ideatore del progetto; Organizzatore o produttore; Direttore artistico; Artista o performer; Committente; Responsabile di uno spazio o venue; Partner o sponsor; Altro.

Sito web o profilo social (URL O); Hai già organizzato iniziative simili? (Radio O: Sì; No).

### 10.2 Il progetto

**Che cosa vuoi organizzare?** Radio R:

| Opzione | Descrizione |
|---|---|
| Concerto o performance live | Un appuntamento dedicato alla musica dal vivo. |
| Showcase o release party | Presentare un artista, un disco o un nuovo progetto. |
| Festival o rassegna | Una programmazione di più artisti o appuntamenti. |
| Workshop o masterclass | Un'esperienza formativa e di approfondimento. |
| Jam session o incontro musicale | Un momento di partecipazione e sperimentazione condivisa. |
| Progetto culturale | Un'iniziativa artistica, territoriale o multidisciplinare. |
| Evento aziendale o promozionale | Un progetto musicale o culturale per un'organizzazione. |
| Altro / da definire | Un format da sviluppare insieme. |

Se Altro / da definire: usare "Descrivi l'iniziativa che hai in mente" come etichetta della descrizione R, evitando due textarea per la stessa informazione.

**Qual è l'obiettivo dell'iniziativa?** Multi O: Presentare uno o più artisti; Promuovere un'uscita discografica; Creare un'occasione di incontro e networking; Sviluppare un progetto culturale sul territorio; Offrire un'esperienza formativa; Coinvolgere una comunità; Promuovere un brand o un'organizzazione; Sviluppare un nuovo format; Altro / da definire.

**A che punto è il progetto?** Radio R: Ho un'idea da sviluppare; Ho già definito il concept; Ho individuato alcuni partner; Ho già definito data e luogo; L'evento è in fase di organizzazione; Cerco supporto per un evento già programmato.

| Domanda | Tipo / req | Copy / comportamento |
|---|---|---|
| Nome dell'iniziativa | Testo O | — |
| Raccontaci il tuo progetto | Area R | "Descrivi l'idea, il contesto in cui nasce e che cosa vorresti realizzare attraverso questa iniziativa." |
| A quale pubblico si rivolge? | Testo O | — |
| Quante persone prevedi di coinvolgere? | N O | Pubblico previsto; Da definire. |
| Hai già materiali di presentazione? | URL O | — |

### 10.3 Organizzazione e produzione

#### A. Data, durata, luogo e accesso

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Hai già individuato una data? | Radio O | Sì, ho una data precisa; Ho un periodo indicativo; Sono previsti più appuntamenti; Non ho ancora deciso. Prima: "Data dell'evento" (Data R se visibile); seconda: "Periodo indicativo" (Testo R); terza: "Calendario indicativo" (Area O, date o periodo). |
| Quanto durerà l'iniziativa? | Radio O | Alcune ore; Una giornata; Più giornate; Un progetto continuativo; Da definire. Se ore: "Numero indicativo di ore" (N O); se più giornate: "Numero indicativo di giornate" (N O). |
| Hai già individuato uno spazio? | Radio O | Sì, lo spazio è già confermato; Ho individuato una possibile location; Vorrei valutare gli spazi di Muziki Factory; Ho bisogno di supporto per individuare una location; Da definire. Prime due: "Nome dello spazio" e "Città o indirizzo" (Testo R se confermato, O se candidato); "Capienza indicativa" (N O); "Link alla location" (URL O). |
| Come sarà possibile partecipare? | Radio O | Ingresso gratuito; Ingresso a pagamento; Partecipazione su registrazione; Evento privato o su invito; Da definire. Se a pagamento: "Prezzo indicativo del biglietto" (N monetario O). |

Per festival/rassegna mostrare un campo O per calendario indicativo di più appuntamenti anche se non si conoscono ancora le date, evitando duplicati. Muziki Factory è una possibile location da valutare, non una conferma di disponibilità o idoneità.

#### B. Programmazione artistica

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Hai già individuato gli artisti o i partecipanti? | Radio O | Sì; Parzialmente; No; Non pertinente. |
| Quanti artisti o formazioni saranno coinvolti? | N O | Da definire ammesso; nascondere se non pertinente. |
| Quali attività sono previste? | Multi O | Live; DJ set; Talk; Workshop; Jam; Performance audiovisive; Altro. |
| Hai già una direzione artistica? | Radio O | Sì; Parzialmente; No. |
| Hai bisogno di supporto per la programmazione? | Radio O | Sì; No; Da valutare. |
| Artisti o professionisti già coinvolti | Area O | Solo se già individuati o parzialmente individuati. |

#### C. Supporto richiesto

**Come possiamo contribuire?** Multi R. Aiuto: "Puoi selezionare più attività."

| Opzione | Descrizione |
|---|---|
| Progettazione e sviluppo del format | Definizione dell'identità, degli obiettivi e della struttura dell'iniziativa. |
| Direzione artistica e programmazione | Sviluppo del programma e individuazione degli artisti. |
| Produzione e coordinamento | Organizzazione delle attività e delle figure coinvolte. |
| Ricerca e gestione degli spazi | Valutazione delle location e delle esigenze logistiche. |
| Produzione tecnica | Audio, luci, palco, attrezzature e necessità tecniche. |
| Fotografia e produzione audiovisiva | Documentazione, riprese e contenuti dell'evento. |
| Identità visiva e comunicazione | Materiali grafici, contenuti e promozione. |
| Gestione del pubblico | Registrazioni, accessi e organizzazione della partecipazione. |
| Sviluppo di partnership | Valutazione di collaborazioni e possibili sostenitori. |
| Vorrei definire il progetto insieme a voi | Esclusiva rispetto alle altre. |

#### D. Approfondimenti condizionali

**Produzione tecnica selezionata:**

- Quali risorse sono già disponibili? (Multi O: Impianto audio; Luci; Palco; Backline; Personale tecnico; Nessuna; Da verificare).
- Di quali risorse hai bisogno? (Multi O: Impianto audio; Luci; Palco; Backline; Personale tecnico; Da verificare).
- Hai già un responsabile tecnico? (Radio O: Sì; No; Da definire).
- Hai una scheda tecnica o un rider? (URL O).
- Ci sono esigenze particolari? (Area O).

**Workshop o masterclass selezionato come tipologia:**

- Quale argomento vorresti approfondire? (Testo O).
- A chi si rivolge l'attività? (Multi O: Principianti; Studenti; Musicisti; Professionisti; Pubblico misto).
- Quanti partecipanti prevedi? (N O o Da definire; riutilizzare il pubblico previsto se coincide).
- Hai già individuato docenti o tutor? (Radio O: Sì; Parzialmente; No).
- Quale modalità immagini? (Radio O: Lezione; Laboratorio pratico; Incontro; Percorso di più appuntamenti).

**Progetto culturale selezionato come tipologia:**

- Qual è la finalità del progetto? (Area O, non duplicare la descrizione se coincide).
- Esistono già enti o partner coinvolti? (Radio O: Sì; No; In definizione).
- Il progetto è collegato a un bando o finanziamento? (Radio O: Sì; No; In valutazione).
- Esistono scadenze o condizioni da rispettare? (Area O).
- Link a documenti di presentazione (URL O, non duplicare).

**Fotografia e produzione audiovisiva selezionata:** Materiali richiesti (Multi O: Fotografie; Recap video; Riprese integrali; Interviste; Contenuti social; Altro). Non replicare F05. Per solo supporto audiovisivo non richiedere obbligatoriamente informazioni tecniche sulla produzione generale.

### 10.4 Budget e contatti

**Come pensi di sostenere economicamente il progetto?** Multi O: Budget proprio; Budget del committente; Biglietteria; Sponsorizzazioni; Contributi pubblici o bandi; Collaborazioni e partnership; Da definire.

**Hai già previsto un budget?** Radio O:

- Ho un budget complessivo per l'iniziativa → "Budget complessivo indicativo" (N monetario R se visibile).
- Ho un budget per le attività da affidare a DR → "Budget indicativo per le attività di DR" (N monetario R se visibile).
- Vorrei capire i costi.
- Preferisco parlarne durante un confronto.

"Eventuali vincoli economici o organizzativi" (Area O). Recapiti comuni. Non sommare automaticamente il budget totale a quello per DR. Non richiedere contratti, documenti amministrativi, autorizzazioni o informazioni assicurative.

### 10.5 Riepilogo e accessi

Sezioni: Profilo e ruolo; Iniziativa e obiettivi; Pubblico e programmazione; Periodo e location; Supporto richiesto e blocchi attivi; Partecipazione; Finanziamento e budget; Recapiti. CTA finale: **Richiedi una proposta per il tuo evento**. Accompagnamento: "Valuteremo insieme fattibilità, risorse, modalità di collaborazione e costi."

Accessi: Contatti, produzione di eventi e progetti culturali; in futuro archivio eventi, articoli CTRL+Z, showcase, formazione, Muziki Factory. CTA secondaria proposta per l'archivio: "Hai in mente un'iniziativa simile? Parliamone." Per la documentazione audiovisiva dedicata rimane F05. Ruolo DR, risorse tecniche, location, biglietteria, bandi e partnership da confermare.

## 11. F08 — Studi e sopralluoghi

**Finalità:** utilizzo di uno spazio, visita, informazioni tecniche o generali. Non obbligare a una produzione o a una residenza. Quattro sottopercorsi interni, non quattro nuove voci nel selettore Contatti.

Sovratitolo: SPAZI E STUDI. Titolo: **Uno spazio per le tue idee.** Descrizione: "Muziki Factory è il luogo in cui prende forma Discografica Romana. Scopri gli ambienti, gli strumenti e le possibilità di lavoro all'interno dei nostri spazi." CTA di accesso: "Richiedi uno studio" e "Organizza una visita" (rispettivamente sottopercorso A e B preselezionato da CTA esplicita, senza aggiungere altre sezioni). Tag: Registrazione; Preproduzione; Prove; Ricerca sonora; Gear.

Passaggi: 1 La tua esigenza; 2 Organizziamoci; 3 Contatti; 4 Riepilogo.

### 11.1 La tua esigenza

**Come possiamo aiutarti?** Radio R:

| Opzione | Descrizione |
|---|---|
| Utilizzare uno studio | Richiedere uno spazio per una sessione di lavoro. |
| Visitare Muziki Factory | Conoscere gli ambienti, le attrezzature e le persone. |
| Informazioni sulla strumentazione | Approfondire le risorse tecniche disponibili negli studi. |
| Ricevere informazioni | Capire quali spazi siano più adatti alle proprie esigenze. |

Non preselezionare un sottopercorso in accesso generico da Contatti. Il sottopercorso determina le domande della seconda sezione. Per modificare la scelta riaprire «La tua esigenza», conservando soltanto i valori pertinenti nel riepilogo attivo. Non riproporre i dieci selettori Contatti durante il form.

### 11.2A Organizziamoci — Utilizzare uno studio

Titolo blocco: "Organizza la tua sessione".

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Per quale attività hai bisogno dello studio? | Multi R | Prove musicali; Scrittura e arrangiamento; Preproduzione; Registrazione di strumenti; Registrazione di voci; Produzione elettronica; Editing e postproduzione; Mix; Ascolto e valutazione del materiale; Ricerca sonora e sperimentazione; Riprese fotografiche o video; Altro. Se Altro: "Descrivi l'attività" (Area R). |
| Hai già individuato uno studio? | Radio R | Studio 1; Studio 2; Vorrei farmi consigliare. Preferenze non assegnazioni; verificare la coerenza dei nomi con le schede esistenti, non inventare inventario. |
| Hai bisogno di supporto tecnico? | Radio R | Lavorerò autonomamente; Porterò il mio tecnico; Vorrei richiedere il supporto di un tecnico; Da definire. |
| Quale strumentazione vorresti utilizzare? | Radio O | La mia strumentazione; La strumentazione dello studio; Entrambe; Vorrei farmi consigliare. Seconda/terza: "Strumentazione desiderata" (Area O; placeholder "Indica strumenti, microfoni, outboard o altre attrezzature."). |
| Che cosa vorresti registrare? | Area O | Solo se Registrazione di strumenti e/o di voci. Placeholder "Strumenti, voci e formazione coinvolta". |
| Numero indicativo di partecipanti | N O | — |

Testo di accompagnamento: "Le preferenze espresse saranno valutate in base alle caratteristiche degli spazi e alla loro disponibilità."

Titolo blocco: "Quando hai bisogno dello studio?".

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Con quale frequenza? | Radio R | Una singola sessione; Più sessioni; Utilizzo periodico o continuativo; Da definire. Seconda/terza: "Numero di sessioni o frequenza desiderata" (Testo O, es. una sessione a settimana). |
| Quanto dovrebbe durare ogni sessione? | Radio R | Alcune ore; Mezza giornata; Una giornata; Più giornate consecutive; Da definire. Se ore: "Numero indicativo di ore" (N O); se più giornate: "Numero indicativo di giornate" (N O). |
| Hai già individuato un periodo? | Radio R | Ho già individuato delle date; Ho un periodo indicativo; Non ho ancora deciso. Se date: "Data desiderata o inizio del periodo" (Data R); se anche più giornate consecutive o più sessioni, "Fine del periodo" (Data O, >= inizio). Se periodo indicativo: "Periodo desiderato" (Testo R, es. durante il mese di gennaio). |
| Preferenze di orario | Testo O | Es. pomeriggio, sera, fine settimana. |
| Hai già previsto un budget? | O | §3.3 |
| Altre esigenze tecniche | Area O | — |

Nessun calendario in tempo reale, tariffa, assegnazione automatica o prenotazione; l'utilizzo autonomo è una richiesta da valutare, non un diritto di accesso garantito.

### 11.2B Organizziamoci — Visitare Muziki Factory

Titolo: **Vieni a conoscerci.** Descrizione: "Scopri gli spazi di Muziki Factory e confrontati con noi sulle possibilità per il tuo progetto."

| Domanda | Tipo / req | Opzioni / condizioni |
|---|---|---|
| Che cosa ti piacerebbe approfondire durante la visita? | Multi O | Gli studi di registrazione; Le sale di prova e preproduzione; La strumentazione; Le residenze artistiche; Le possibilità di produzione musicale; Le attività del collettivo; Possibili collaborazioni; Vorrei semplicemente conoscere la realtà. |
| Quante persone parteciperanno alla visita? | N O | Numero indicativo. |
| Quando preferiresti venire? | Radio O | Ho in mente una data; Ho un periodo indicativo; Possiamo concordarlo insieme. Se data: "Data preferita" (Data R); se periodo: "Periodo preferito" (Testo R, es. la prossima settimana). |
| Informazioni aggiuntive | Area O | Usare lo stesso campo dei recapiti, senza duplicarlo. |

Nessun budget.

### 11.2C Organizziamoci — Informazioni sulla strumentazione

| Domanda | Tipo / req | Opzioni |
|---|---|---|
| Che tipo di strumentazione ti interessa? | Multi R | Sintetizzatori e drum machine; Pianoforti e tastiere; Chitarre, bassi e amplificatori; Batterie e percussioni; Microfoni e preamplificatori; Outboard analogico; Sistemi di registrazione; Sistemi di ascolto; Altro. |
| Cerchi uno strumento o un modello specifico? | Testo O | Può essere precompilato da un riferimento editoriale realmente esistente, non inventato. |
| Per quale attività vorresti utilizzarlo? | Radio O | Riutilizzare le opzioni attività del percorso A, con "Da definire". |
| Quali informazioni vorresti ricevere? | Multi R | Disponibilità dello strumento; Caratteristiche tecniche; Possibilità di utilizzo durante una sessione; Possibilità di provarlo durante una visita; Supporto tecnico per il suo utilizzo; Compatibilità con il mio progetto; Altro. |
| Descrivi la tua richiesta | Area O | — |

Le categorie non sono un inventario verificato degli studi. Nessun budget.

### 11.2D Organizziamoci — Ricevere informazioni

Quali informazioni vorresti ricevere? (Area R); Hai in mente un progetto o un'attività? (Area O); Link a materiali di riferimento (URL O). Nessun budget o periodo obbligatorio.

### 11.3 Contatti e 11.4 Riepilogo

Profilo comune R e recapiti comuni; non duplicare informazioni aggiuntive. Riepilogo adattato al sottopercorso: Esigenza; Attività e studio / visita / strumentazione / informazioni; Partecipanti; Periodo e durata; Supporto e risorse; Budget (solo A); Profilo e recapiti. Mostrare soltanto sezioni pertinenti.

| Sottopercorso | CTA finale |
|---|---|
| A | Richiedi disponibilità |
| B | Richiedi un sopralluogo |
| C | Richiedi informazioni sulla strumentazione |
| D | Richiedi informazioni |

Accompagnamento A: "Verificheremo insieme la disponibilità degli spazi e delle risorse richieste. La richiesta non costituisce una prenotazione." B, C e D: non aggiungere promesse di disponibilità o nuovi testi non specificati.

Accessi: Contatti, pagina Spazi (`/studios#vieni-a-conoscerci`) e link pertinenti esistenti. In Spazi, «Richiedi uno spazio» apre `/contact?richiesta=studi&esigenza=use` (A) e «Organizza una visita» apre `/contact?richiesta=studi&esigenza=visit` (B). Una scheda studio può preselezionare A e lo studio relativo, e un articolo gear può preselezionare C con riferimento verificato. Non inventare contenuti o schede per aggiungere accessi.

Suggerimenti non bloccanti proposti per l'integrazione successiva: esigenze di produzione/arrangiamento/mix → F04; più giornate con supporto artistico/logistico → F02; live session filmata → F05. Non dedurre questi dati se i campi attuali non li raccolgono esplicitamente; non introdurre nuove domande per attivare i suggerimenti. Non cambiare percorso automaticamente. Per fase 02 implementare accessi contestuali e sottopercorsi, rinviando eventuali suggerimenti incrociati ulteriori alla fase 05. Aggiornare invece le destinazioni F10 ora effettivamente migrate (§13.2).

Da verificare: accesso autonomo, calendari, tariffe, inventario, gestione sopralluoghi, formule periodiche, responsabilità DR/Muziki Factory. Non confondere le due realtà o stabilire a chi verranno inviati i dati.

## 12. F09 — Collaborare con Discografica Romana

**Finalità:** sviluppare relazioni artistiche, tecniche, professionali, organizzative, culturali ed editoriali. Non è un percorso di selezione del personale, né una promessa di accesso al collettivo, contratto discografico, finanziamento o lavoro. Nessun budget o listino richiesto.

Sovratitolo: IL COLLETTIVO. Titolo: **Le idee crescono quando si incontrano.** Descrizione: "Discografica Romana nasce dall'incontro tra persone, linguaggi e competenze differenti. Se condividi la nostra visione o hai un progetto da proporci, raccontaci chi sei e come potremmo lavorare insieme." CTA di accesso: "Presentati". Tag: Arte; Competenze; Ricerca; Cultura; Collaborazione.

Passaggi: 1 Conosciamoci; 2 La collaborazione; 3 Portfolio e contatti; 4 Riepilogo.

### 12.1 Conosciamoci

Profilo comune R. **Di cosa ti occupi?** Multi R, raggruppato in accordion accessibili. Prima categoria aperta, altre richiudibili indipendentemente; mostrare il numero delle selezioni per gruppo anche quando chiuso, con sintesi delle competenze selezionate e possibilità di rimuoverle. Aiuto: "Puoi selezionare più ambiti professionali."

| Gruppo | Opzioni |
|---|---|
| Musica e ricerca artistica | Musicista; Cantante o interprete; Compositore; Arrangiatore; Producer; DJ; Sound designer. |
| Audio e produzione tecnica | Sound engineer; Mix engineer; Mastering engineer; Tecnico audio; Tecnico luci; Tecnico di studio. |
| Immagine e comunicazione | Fotografo; Filmmaker; Grafico; Art director; Web designer; Content creator; Comunicazione e ufficio stampa. |
| Organizzazione e industria musicale | Etichetta discografica; Management; Booking; Distribuzione; Produzione eventi; Studio di registrazione; Fornitore di servizi. |
| Cultura e formazione | Docente o formatore; Associazione culturale; Ente o istituzione; Direzione artistica; Progettazione culturale; Ricerca. |

Opzione aggiuntiva: Altro ambito. Se selezionata: "Descrivi il tuo ambito di attività" (Testo R). "Dove svolgi principalmente la tua attività?" (Testo O, città e paese). "Raccontaci chi sei" (Area R). Aiuto: "Presentaci il tuo percorso, le tue competenze e gli ambiti in cui ti piace lavorare." Non richiedere età, titoli di studio o esperienza minima.

### 12.2 La collaborazione

**Come potremmo lavorare insieme?** Radio R:

| Opzione | Descrizione | Etichetta della descrizione R |
|---|---|---|
| Collaborazione artistica | Incontrare altri artisti, sviluppare idee e condividere percorsi creativi. | Quale tipo di collaborazione artistica immagini? |
| Collaborazione professionale | Mettere a disposizione competenze tecniche, produttive o creative. | Quali competenze vorresti mettere a disposizione? |
| Partnership tra realtà | Mettere in relazione organizzazioni, spazi, risorse e attività. | Quale partnership vorresti proporci? |
| Collaborazione culturale e formativa | Sviluppare iniziative, incontri, formazione o progetti culturali. | Quale iniziativa vorresti sviluppare? |
| Collaborazione editoriale | Contribuire al Magazine attraverso contenuti, racconti e approfondimenti. | Quali contenuti vorresti proporre? |
| Conoscere il collettivo | Entrare in contatto senza avere ancora una proposta specifica. | Che cosa ti ha avvicinato a Discografica Romana? |

Descrizione Area R con placeholder "Raccontaci la tua idea". Per ogni scelta mostrare soltanto il relativo blocco di approfondimento; usare la descrizione già raccolta quando la domanda coincide con quella del blocco. Approfondimenti O salvo la descrizione R.

#### A. Collaborazione artistica

- Quali attività ti interessano? (Multi O: Scrittura condivisa; Produzione musicale; Sperimentazione; Performance live; Ricerca sonora; Altro).
- Hai già un progetto da proporre? (Radio O: Sì; Ho alcune idee; No). Se Sì: "Descrivi il progetto" (Area O, solo se non già descritto).
- Come descriveresti la tua ricerca artistica? (Area O).
- Con quali figure vorresti collaborare? (Testo O).
- Link a lavori o progetti precedenti (URL O, riutilizzare nel portfolio).

Non introdurre opzioni per diventare resident, firmare con l'etichetta o ricevere investimenti.

#### B. Collaborazione professionale

- Quali attività o competenze puoi mettere a disposizione? (Già raccolte nella descrizione condizionale; non duplicare).
- Come lavori attualmente? (Radio O: Freelance; Studio professionale; Azienda; Collettivo; Altro).
- Come immagini la collaborazione? (Radio O: Su singoli progetti; Continuativa; Entrambe; Da valutare).
- In quale modalità puoi lavorare? (Radio O: In presenza; Da remoto; Entrambe).
- Disponi di spazi o strumentazione propria? (Radio O: Sì; No; Non pertinente). Se Sì: "Descrizione delle eventuali risorse" (Area O).

#### C. Partnership tra realtà

- Che tipo di realtà rappresenti? (Radio O: Studio; Etichetta; Agenzia; Azienda; Venue; Fornitore; Collettivo; Altro).
- Di cosa si occupa la tua organizzazione? (Area O; non duplicare la presentazione).
- Quali risorse o competenze vorresti condividere? (Area O).
- Quali possibilità di collaborazione immagini? (Multi O: Progetti condivisi; Integrazione di servizi; Condivisione di spazi; Eventi; Distribuzione; Altro).
- Hai già una proposta concreta? (Radio O: Sì; No; In fase di sviluppo). Se Sì: "Descrivi la proposta" (Area O, non duplicare quella già raccolta).

#### D. Collaborazione culturale e formativa

- Qual è il tuo ambito di interesse? (Multi O: Formazione; Ricerca; Progettazione culturale; Territorio; Inclusione; Sperimentazione; Altro).
- Quali attività vorresti sviluppare? (Multi O: Workshop; Masterclass; Laboratori; Incontri; Progetti culturali; Altro).
- A quale pubblico si rivolgerebbero? (Testo O).
- Rappresenti un ente o un'organizzazione? (Radio O: Sì; No; riutilizzare dati del profilo se pertinenti).
- Hai già un'iniziativa in mente? (Radio O: Sì; No; In fase di sviluppo). Se Sì: descrizione O, se non già raccolta.

#### E. Collaborazione editoriale

- Quali contenuti vorresti proporre? (Multi O: Articoli; Interviste; Fotografia; Approfondimenti tecnici; Video; Reportage).
- Quali argomenti ti interessano? (Multi O: Musica; Produzione; Gear; Artisti; Cultura; Scena romana; Altro).
- Hai già un contributo da proporre? (Radio O: Sì; No; Ho alcune idee).
- Hai già pubblicato contenuti simili? (Radio O: Sì; No).
- Link a contenuti precedenti (URL O, riutilizzare nel portfolio).

L'eventuale pubblicazione è subordinata a valutazione editoriale; nessun invio automatico al Magazine.

#### F. Conoscere il collettivo

La domanda R "Che cosa ti ha avvicinato a Discografica Romana?" è già la descrizione del percorso. Aggiungere solo "Quali aspetti della nostra realtà vorresti approfondire?" (Area O).

### 12.3 Portfolio e contatti

Titolo blocco: **Facci vedere cosa fai.** Testo: "Se vuoi, condividi alcuni riferimenti che ci aiutino a conoscere meglio il tuo lavoro."

- Sito web o portfolio (URL O).
- Profilo Instagram o altro social (URL O).
- Link a lavori musicali o audiovisivi (URL O).
- Progetti, esperienze o collaborazioni significative (Area O).
- "Aggiungi un altro riferimento" per aggiungere URL O, rimovibili e validati singolarmente. Non obbligare a fornire un portfolio o contenuti pubblicati.

Titolo blocco: **Restiamo in contatto.** Recapiti comuni. Non duplicare link o profilo raccolti nei passaggi precedenti.

### 12.4 Riepilogo e accessi

Sezioni: Profilo e presentazione; Competenze; Collaborazione e interessi; Modalità di lavoro e risorse (se pertinenti); Portfolio; Recapiti. CTA finale: **Invia la tua presentazione**. Accompagnamento: "La tua presentazione sarà un punto di partenza per valutare possibili collaborazioni."

Accessi: Contatti, La discografica e presentazione della rete; in futuro Magazine (editoriale), articoli gear, scena romana, cultura con tipologia pertinente preselezionabile ma modificabile. CTA proposta per la rete: "Vuoi costruire qualcosa insieme a noi?" Non aggiungere sezioni estranee al task.

Per il futuro backoffice distinguere queste richieste relazionali dai preventivi: contatti artistici, professionali, partnership, proposte editoriali, contatti culturali. Nessun archivio di persone o conservazione dati implementato ora. Criteri di ingresso, condizioni economiche, valutazione delle proposte e responsabilità rimangono aperti.

## 13. F10 — Orientamento e informazioni

**Finalità:** soglia di ingresso bassa, nessuna conoscenza tecnica o progetto già definito richiesti. Non introdurre budget, date o profilo professionale obbligatorio.

Sovratitolo: PARLIAMONE. Titolo: **Non devi avere già tutte le risposte.** Descrizione: "Hai un'idea, una curiosità o un progetto che non sai ancora come sviluppare? Raccontaci da dove parti. Possiamo aiutarti a individuare il percorso più adatto alle tue esigenze." CTA di accesso: "Iniziamo a parlarne".

Passaggi: 1 Raccontaci; 2 Conosciamoci; 3 Riepilogo.

### 13.1 Raccontaci

**Da dove partiamo?** Radio R, in ordine:

1. Ho un'idea ma non so da dove iniziare
2. Vorrei realizzare qualcosa in ambito musicale
3. Vorrei capire quali possibilità offre Discografica Romana
4. Ho bisogno di informazioni su un'attività
5. Vorrei conoscere meglio il collettivo
6. Ho un'altra richiesta

**Ci sono attività che ti incuriosiscono particolarmente?** Multi O, solo per le prime quattro risposte. Aiuto: "Puoi selezionare più risposte oppure saltare questa domanda." Opzioni in ordine: Scrivere e registrare musica; Produrre e arrangiare brani; Utilizzare uno studio; Sperimentare con strumenti e tecnologie; Pubblicare musica; Realizzare un vinile; Realizzare fotografie e video; Organizzare eventi.

Descrizione Area R, etichetta condizionale:

| Motivo | Etichetta |
|---|---|
| Opzione 4 | Quali informazioni vorresti ricevere? |
| Opzione 5 | Che cosa vorresti conoscere della nostra realtà? |
| Opzione 6 | Come possiamo aiutarti? |
| Altri motivi | Raccontaci la tua idea |

Placeholder: "Non è necessario utilizzare termini tecnici. Raccontaci liberamente quello che hai in mente." "Eventuali riferimenti o materiali" (URL O, placeholder https://).

### 13.2 Suggerimenti deterministici e trasferimento

| Interesse | Percorso suggerito |
|---|---|
| Scrivere e registrare musica | F04 Produzione musicale |
| Produrre e arrangiare brani | F04 Produzione musicale |
| Utilizzare uno studio | F08 Studi e sopralluoghi |
| Sperimentare con strumenti e tecnologie | F08 Studi e sopralluoghi |
| Pubblicare musica | F06 Distribuzione e pubblicazione |
| Realizzare un vinile | F03 Vinile |
| Realizzare fotografie e video | F05 Produzione audiovisiva |
| Organizzare eventi | F07 Eventi e progetti culturali |

Tutti gli interessi appartengono allo stesso percorso → suggerire quel percorso; appartengono a due o più distinti → F01. Nessun interesse attivo → nessun suggerimento. Al massimo un suggerimento. Non analizzare il testo libero con AI e non dedurre dati non dichiarati.

Titolo: "Potrebbe interessarti". Titolo e descrizione del suggerimento: riutilizzare esattamente il copy del selettore in §1. CTA: "Esplora questo percorso"; alternativa: "Continua con la tua richiesta". Non impedire di proseguire con Orientamento, non cambiare automaticamente percorso, non mostrare l'elenco completo delle esigenze durante la compilazione. Finché il destinatario non è migrato, azione disabilitata e testo "Percorso in preparazione." A ogni fase attivare i suggerimenti per i percorsi effettivamente migrati (in fase 02 F03 e F08).

Il trasferimento richiede un'azione esplicita e confermata secondo le regole comuni. Trasferire in memoria, quando presenti e semanticamente compatibili: tipologia di interlocutore, campi professionali, referente, email, telefono, descrizione dell'idea, link ai materiali, informazioni aggiuntive. Mappare la descrizione solo su un campo generale equivalente; se manca, non convertirla in risposte tecniche. Non dedurre tipo o fase di progetto, attività tecniche, budget, date, tiratura o sottopercorso. In particolare F08 mostra normalmente la scelta del sottopercorso; non scegliere automaticamente uno studio o un tipo di visita. Non trasferire dati via URL. I campi obbligatori del destinatario restano soggetti alla sua validazione.

### 13.3 Conosciamoci

Profilo comune interamente O, inclusi i condizionali. Recapiti comuni: solo nome ed email R. **Come preferiresti proseguire?** Radio O: Ricevere informazioni via email; Organizzare un primo confronto; Visitare Muziki Factory; Non ho preferenze.

### 13.4 Riepilogo e accessi

Titolo: "Rivedi il tuo messaggio"; pulsante precedente: "Rivedi il messaggio". Sezioni: Motivo del contatto; Interessi; La tua idea; Profilo e recapiti; Prossimo passo. CTA finale: **Invia il tuo messaggio**. Accompagnamento: "Un primo contatto per comprendere insieme le possibilità." Accessi: Contatti, CTA di orientamento esistenti. Conclusione comune §2.3.

## 14. Verifiche e criteri di accettazione

Applicare `AGENTS.md` §8. Mantenere e aggiornare `tests/contact.test.mjs` o la suite effettiva del progetto. Usare test deterministici con dati sintetici e non inviare richieste reali. Non sostituire i test di interazione con la sola compilazione TypeScript.

### 14.1 Trasversali (ogni fase)

- Accesso diretto a `/contact` senza preselezione, dieci pulsanti a tutta larghezza nell'ordine stabilito, nessuna sidebar, nessuna notice di staging. Apertura immediata del percorso e assenza del selettore durante la compilazione. Accessi contestuali e identificativi non personali validi; gestione sicura degli identificativi sconosciuti.
- Verificare apertura multipla, anteprime bloccate e apertura della sezione successiva allo sblocco automatico anche prima del blur, con focus e scroll stabili. Verificare che le sezioni già valide e chiuse manualmente restino chiuse dopo il ripristino di un blocco temporaneo. Verificare il conteggio e la barra a tutta larghezza durante lo scroll, il focus sopra la barra, la sequenza di tastiera e i sette form incorporati.
- Verificare errori contestuali e correzione, numeri non interpretabili anche da incolla, formati al blur, facoltativi vuoti e sezioni indipendenti temporaneamente bloccate. Coprire esclusione e ripristino delle risposte condizionali, variazioni di obbligatorietà, incompatibilità in F04, recupero del focus in F03 e cambio di sottopercorso in F08.
- Verificare revisione esplicita con controllo globale, modifica e ritorno esplicito al riepilogo, conclusione e reset.
- Conferma di uscita dopo modifiche testuali e non testuali. Verificare che la modale sia visibile dal menu desktop e mobile anche a pagina risalita, che Escape e l'annullamento preservino scroll, stato, passaggio e focus e che Indietro e Avanti funzionino dopo annullamento o conferma. Il ritorno alla lista scarta i dati specifici; i campi comuni trasferiti non devono essere interpretati come scelte specialistiche.
- Schermata di conclusione condivisa (§2.3), nessuna introduzione/notice o possibilità di modificare la richiesta completata. Entrambe le azioni finali funzionano e azzerano tutte le risposte; assenza di falsa conferma nel sito operativo (lo staging privato resta simulato). Cronologia non riapre una bozza completata.
- Nessuna trasmissione o persistenza dei valori durante compilazione, cambio percorso, riepilogo o completamento. Verificare rete e storage nel browser e assenza di dati personali in URL/log. Non pretendere zero richieste di rete per asset o normale navigazione: verificare che nessuna trasmetta risposte.
- Desktop circa 1440 px, mobile circa 390 px, tastiera, focus, accessibilità semantica, header sticky, assenza di overflow, selezioni e errori leggibili. Non dichiarare verifiche con screen reader o dispositivi fisici se non effettuate.
- Nessuna regressione nei percorsi già migrati e nelle anteprime rimaste. Eseguire `npm run check`, `npm run build`, suite Playwright pertinente, `git diff --check` e controllo diff/file nuovi. Segnalare limiti, test non eseguibili e relative conseguenze.

### 14.2 Scenari per le singole fasi

| Fase / percorso | Scenari aggiuntivi minimi |
|---|---|
| 01 F01 | Profilo con campi condizionali e cambio ruolo; Altro; più attività insieme a orientamento; budget con importo e successiva rinuncia; data precisa → periodo flessibile → nessuna scadenza; riepilogo modificabile. |
| 01 F10 | Senza profilo professionale; motivo che nasconde interessi; più interessi dello stesso percorso e di percorsi diversi; nessun interesse; suggerimento disponibile/non disponibile; trasferimento confermato e annullato; possibilità di ignorare il suggerimento. |
| 02 F02 | Richiesta minima con partecipanti/durata/periodo da definire; obiettivi multipli e Altro; durata personalizzata; intervallo date valido/non valido; gear proprio/studio/entrambi; alloggio sì → no; budget; sopralluogo. Verificare accesso da Residenze senza modificare il configuratore autonomo. |
| 02 F03 | Prima esperienza e utente esperto; formato non definito; singolo/doppio disco e durata lati; tiratura personalizzata e input invalidi; colore nero → colorato → effetto speciale; campione con label accessibile; confezione; stati delle grafiche; supporto Nessun supporto aggiuntivo esclusivo; data uscita distinta dalla consegna; riepilogo visuale aggiornato, nessun prezzo/calcolo. |
| 02 F08 | Tutti e quattro i sottopercorsi completabili. A: attività registrazione e condizionali gear, sessioni multiple e date; B: visita senza budget; C: categorie e modello; D: sole informazioni. Cambio sottopercorso, CTA finale corretta, accesso da Spazi o dalla scheda pertinente. Verificare suggerimenti F10 per F03 e F08 con trasferimento compatibile. |
| 03 F04 | Solo mix, solo mastering, mix + mastering senza master/mix definitivi, registrazione con strumenti e modalità, tutte le fasi in ordine, quantità per intervento, orientamento esclusivo e deselection dei blocchi. |
| 03 F05 | Solo shooting senza domande video; videoclip + social; live session + shooting; concept in tre stati; location esterna/da definire; agency/brand; proporzioni visuali; ciascun altro tipo attiva e disattiva il blocco pertinente. |
| 04 F06 | Prima uscita; nuova edizione; catalogo esistente; piano uscite; diritti cover/remix; solo distribuzione senza blocchi promozionali; coordinamento e attività aggiuntive; data già annunciata; aggiornamento suggerimenti F10. |
| 04 F07 | Evento gratuito/a pagamento; location confermata/da individuare; festival multi-appuntamento; workshop; progetto culturale con finanziamento; solo audiovisivo; produzione tecnica; budget totale vs budget DR. |
| 04 F09 | Selezioni competenze tra accordion, Altro; sei tipi di collaborazione; con/senza proposta; senza portfolio; URL multipli; cambio tipologia; nessun budget. |
| 05 Tutti | Audit end-to-end dei dieci percorsi, tutte le CTA e accessi effettivamente presenti, responsive, tastiera, protezione bozze, validazione, contenuti, assenza di trasmissione/persistenza, coerenza grafica e report dei punti da testare con il team. |

## 15. Decisioni aperte e precisazioni di consolidamento

### 15.1 Decisioni da discutere con il team (non implementare autonomamente)

- Distinzione tra cliente, collaborazione artistica e proposta discografica; modalità di ingresso tra i resident e di investimento. Nessuna domanda sul tipo di rapporto nel form F01 fino ad approvazione.
- Configuratore residenze avanzato e riuso delle regole di studio, gear, compatibilità, tariffe, calcoli e logica di salvataggio: intervento autonomo futuro, non incluso in F02/F08.
- Vinile: catalogo effettivo AFG, formati, tirature, colori, confezioni, test pressing, specifiche audio e stampa, condizioni economiche, distribuzione fisica e responsabilità.
- Produzione audio e audiovisiva: catalogo lavorazioni, risorse disponibili, professionisti, licenze e condizioni, rapporti con partner.
- Distribuzione: provider, remunerazione, criteri di accesso, gestione catalogo, contratti, diritti, ruolo di I Love Karaoke, Space Cadets e attività promozionali.
- Eventi: ruolo di DR, CTRL+Z, location, risorse, biglietteria, bandi e partnership. Nessuna iniziativa non confermata da annunciare.
- Studi: accesso autonomo, calendari, prezzi, inventario, visite, gestione DR/Muziki Factory.
- Collaborazioni: criteri, responsabilità, remunerazione, contributi editoriali, gestione relazioni. Futuro backoffice: separare richieste commerciali, relazionali e orientamento; definire responsabili, finalità, accessi, privacy e conservazione prima di raccogliere dati reali.
- Backend, autenticazione, host staging, deploy reale, integrazione moduli e analytics: attività distinte da questa specifica UX.

### 15.2 Convenzioni aggiunte per rendere implementabili le proposte

Le conversazioni di progettazione contenevano mockup illustrativi e tabelle non sempre esaustive. Le seguenti sono precisazioni reversibili adottate per il prototipo e sottoposte alla stessa revisione interna dei form; non sono da confondere con decisioni commerciali approvate.

- In caso di discordanza tra mockup e tabella delle specifiche, prevale la tabella e, per F01/F10, il prompt di implementazione più recente. Nessun valore iniziale dimostrativo. Le correzioni successive sui selettori e sulle notice/conclusione prevalgono su tutti i mockup.
- Dove non era indicato il tipo di controllo, usare Radio per alternative incompatibili, Multi per più esigenze contemporanee, Testo/Area/URL/N/Data per dati appropriati. Gli approfondimenti non dichiarati obbligatori sono O, eccetto i minimi necessari per rendere coerente una scelta R (per esempio data precisa, tiratura personalizzata o specifica Altro espressamente richiesta). Quando la scelta stessa è O ma attiva una data o un importo dichiarato, il relativo valore è R finché resta attivo. Gli approfondimenti di F05 restano facoltativi tranne la descrizione creativa e le scelte fondamentali già specificate.
- Etichette dei campi condizionali prive di formulazione esatta, alternative Sì/No/Da definire, messaggi numerici e di intervallo, blocchi del riepilogo e alcuni placeholder sono stati esplicitati per evitare invenzioni durante l'implementazione. Non introdurre soglie commerciali, date minime o vincoli produttivi arbitrari.
- Le categorie di competenze, strumenti, formati e figure professionali sono preferenze dell'utente. Non verificano disponibilità. Il vinile usa una visualizzazione indicativa con colori esemplificativi; le durate per lato seguono la suddivisione A/B e C/D quando il numero dei dischi è noto, altrimenti testo libero. La tiratura personalizzata è un intero positivo. Non applicare automaticamente regole tecniche di compatibilità.
- Nei form F04 e F05 le informazioni comuni non si duplicano tra sottoblocchi. Per F06 il calendario del catalogo riguarda la gestione/trasferimento, non una nuova uscita; non introdurre domande di promozione se si richiede solo distribuzione. Per F07, i riferimenti di una location confermata sono R se visibili; quelli di una location ipotizzata restano O. Per F08, le opzioni del campo attività relativo al gear riutilizzano quelle già previste per lo studio. I suggerimenti incrociati ulteriori di F08 sono rinviati alla fase 05, salvo successiva indicazione; aggiornare invece F10 a ogni migrazione.
- Per i riferimenti multipli F09 usare campi URL aggiungibili/rimovibili. Nei percorsi con più domande equivalenti riutilizzare l'informazione già raccolta, senza introdurre nuove richieste solo per uniformità grafica.
- I testi introduttivi e gli eventuali tag servono ai percorsi pertinenti; non introdurre nuovi hero, immagini, pagine o contenuti editoriali in questo intervento. Le immagini illustrative dei mockup non sono asset da riprodurre, ad eccezione dei selettori visuali funzionali indicati in F03 e F05.
- Il completamento realistico vale solo per staging ad accesso protetto con tester informati esternamente al form. Nessuna falsa conferma è autorizzata per un ambiente operativo o un pubblico ignaro. Verificare che il comportamento effettivo sia coerente prima della condivisione.

Fine delle specifiche — versione 1.0.
