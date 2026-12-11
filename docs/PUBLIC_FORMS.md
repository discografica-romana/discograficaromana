# PUBLIC_FORMS.md — Discografica Romana

**Versione 0.2.** Specifica del percorso pubblico modulare, aggiornata con la revisione 05.2 della navigazione tra richieste. Contatti e i sette dettagli condividono il motore pubblico. I dieci brief storici sono specificati in [FORMS.md](FORMS.md) e coperti dalla suite operativa isolata.

**Riferimenti.** Feedback T001–T005 e R001, specifiche delle Fasi 03–05.2, audit della revisione `a16c59f` (547 coppie percorso–campo, 7 form incorporati).

**Collaudo locale della Fase 05.** Completati il controllo Svelte, le build ordinaria e staging, le verifiche di isolamento dei brief e il collaudo del form in Chromium a 1440, 768 e 390 px su entrambe le build locali. Verificati anche la tastiera, il focus, gli ingressi storici, le conferme sulla bozza e la cronologia. La suite del Worker di staging ha verificato il perimetro di route approvato a 1440 e 390 px. Nel progetto isolato sono passati tutti i 46 scenari comportamentali dei brief conservati. La verifica dello schema conta dieci brief e 547 coppie percorso–campo.

**Collaudo locale della Fase 05.1.** La revisione è stata verificata con il controllo Svelte, entrambe le build, i test di registro e isolamento e le suite Chromium sullo staging locale. I percorsi di accesso diretto e apertura manuale dei recapiti sono stati provati a 1440, 768 e 390 px.

**Collaudo locale della Fase 05.2.** Le suite Chromium sullo staging locale hanno verificato il ritorno esplicito al progetto musicale, la cronologia, la protezione delle risposte e i sette form incorporati. Tastiera, focus e layout sono stati verificati a 1440, 768 e 390 px.

**Ambienti distribuiti.** La revisione riguarda il codice sorgente e il collaudo locale. Questa fase non verifica o aggiorna lo staging distribuito, né autorizza il deploy. La conferma locale dichiara che la richiesta non è stata inviata. Le decisioni commerciali aperte sono elencate al §10.

## 1. Obiettivo e perimetro

Il form pubblico serve a far riconoscere all'interlocutore lo stato del proprio progetto musicale, mostrargli possibilità pertinenti e avviare un primo confronto. Non deve produrre un preventivo, un ordine, una diagnosi tecnica o un brief completo. La definizione delle lavorazioni avviene successivamente insieme al professionista; le informazioni operative saranno raccolte con strumenti riservati in una fase futura.

Conservare integralmente le configurazioni, gli ID, le domande, le opzioni, le condizioni, le validazioni, i componenti specialistici e la copertura comportamentale dei dieci form esistenti, con riferimento alla revisione auditata e allo stato effettivo della working tree. Non riprodurre le loro domande tecniche nel nuovo form pubblico. Non introdurre ancora autenticazione, backoffice, invio, persistenza o un'interfaccia privata.

Il nuovo sistema comprende un unico percorso modulare per il progetto artistico e accessi pubblici sintetici per esigenze non musicali. Il motore e i controlli possono essere condivisi, non i registri delle configurazioni operative. La nuova esperienza pubblica non deve importare i vecchi brief, nemmeno indirettamente attraverso CTA, tipi runtime, suggerimenti, componenti specialistici o configurazioni di staging.

## 2. Percorso artistico pubblico

La pagina si intitola **Contatti** e apre con «Ti aiutiamo a individuare gli spazi, le competenze e le risorse di cui hai bisogno.» **Parliamone** è il nome accessibile della regione generica. I form specialistici mantengono il titolo visibile del servizio. Una sola istanza per pagina, con tre sezioni espandibili nell'ordine **Stato di avanzamento**, **Esplora le possibilità**, **I tuoi recapiti**.

In Contatti solo l'autovalutazione è espansa all'apertura. Subito sotto la domanda, prima del gruppo Sviluppo, il pulsante «La mia richiesta non riguarda un progetto musicale» apre le richieste alternative del §7. **I tuoi recapiti** si può aprire in qualsiasi momento e la compilazione si può completare con nome ed email, anche lasciando l'autovalutazione senza risposta. Gli accessi specialistici aprono la sezione pertinente con il contesto e le preselezioni già definiti.

Selezionare un'opzione lascia invariati apertura delle sezioni, focus e scorrimento. Nell'ingresso esplorativo **Continua** richiede una risposta per aprire le possibilità. Con «Preferisco parlarne direttamente» l'azione diventa **Vai ai recapiti**, richiude l'autovalutazione e le attività e apre i recapiti. **Prosegui ai recapiti** richiude le attività e apre i recapiti anche con zero attività o approfondimenti vuoti. Le azioni esplicite portano il focus all'intestazione di destinazione sotto l'header sticky. I comandi delle sezioni consentono di tenerne aperte più di una senza perdere risposte né richiusure automatiche.

Le intestazioni richiuse mostrano l'etichetta della fase dichiarata o «Preferisco parlarne direttamente», e fino a due attività con il conteggio delle ulteriori selezioni. Una sezione ancora da compilare, una saltata e una facoltativa senza selezioni hanno stati distinti. Le risposte agli approfondimenti restano nel corpo del form e nel riepilogo attivo.

### 2.1 Autovalutazione

Domanda **A che punto si trova il tuo progetto musicale?**. Le descrizioni chiariscono stati vicini e termini tecnici senza dedurre lavorazioni o presupporre una sequenza lineare. La domanda non espone l'indicatore «obbligatorio». Se necessario, la validazione di **Continua** indica come scegliere una fase o passare ai recapiti.

Scelta singola, nessuna preselezione. **Altre situazioni** include, dopo `varied` e `unknown`, il radio «Preferisco parlarne direttamente». È una scelta di percorso separata dagli undici stati e dalla matrice. Sostituisce un'eventuale fase precedente nel riepilogo dell'intestazione, elimina la fase dalle risposte attive e conserva attività, approfondimenti e recapiti già inseriti. Selezionare poi una fase effettiva ripristina **Continua**. I quattro gruppi di radio usano la stessa griglia di celle interattive a larghezza uniforme. Con un contenitore sotto i 30 rem la griglia ha una colonna, da 30 rem ne ha due e da 42 rem ne ha tre. Il testo può andare a capo e le altezze si adattano alle descrizioni.

| ID | Gruppo | Etichetta | Descrizione |
|---|---|---|---|
| `idea` | Sviluppo | Ho un'idea da sviluppare | Non ho ancora del materiale musicale definito. |
| `writing` | Sviluppo | Sto scrivendo i brani | — |
| `written` | Sviluppo | Ho già scritto i brani | — |
| `demo` | Produzione | Ho delle demo o delle preproduzioni | Versioni di prova dei brani. |
| `recording` | Produzione | Ho iniziato a registrare | — |
| `recorded` | Produzione | Ho completato le registrazioni | Ho le voci o gli strumenti registrati per i brani. |
| `mixed` | Finalizzazione e uscita | Ho già i mix definitivi | Ho definito l’equilibrio tra le tracce. |
| `mastered` | Finalizzazione e uscita | Ho già i master definitivi | Ho le versioni audio finali per la pubblicazione. |
| `published` | Finalizzazione e uscita | Ho già pubblicato il progetto | — |
| `varied` | Altre situazioni | I brani sono in fasi differenti | — |
| `unknown` | Altre situazioni | Non saprei definire la fase | — |

La fase riguarda il progetto in questione, non la carriera dell'utente. Non interpretare la scelta come certificazione tecnica o prova che tutte le fasi precedenti siano concluse. Non inferire generi, materiali, disponibilità, necessità o servizi da un testo libero.

## 3. Catalogo dei moduli pubblici

Domanda **Quali attività ti interessano?**. Aiuto «Facoltativo · scelta multipla».

Mostrare **Suggerite per questa fase** quando l’utente ha dichiarato una fase, oppure le macroaree pertinenti o **Attività pertinenti alla richiesta** per gli ingressi specialistici senza fase. Le restanti opzioni sono in **Esplora altre attività**. Sotto i controlli, **Attività selezionate: N** elenca le denominazioni scelte. Se un controllo è nella parte richiusa, dalla sintesi si può aprire il gruppo e mettere a fuoco la checkbox originale per modificare la scelta.

Grafica e identità visiva, Video e live session e Pubblicazione e distribuzione hanno un'intestazione propria quando attivi, seguita dalle domande facoltative con i relativi controlli. I moduli senza domande restano semplici selezioni. Usare il font display per i titoli principali e la gerarchia di pesi e spaziature per distinguere sezioni, macroaree, moduli, domande, aiuti ed errori.

I moduli sono interessi, non ordini di lavorazione. Selezione multipla, reversibile, nessuna selezione automatica in accesso generico. Tutte le eventuali domande interne sono facoltative. Moduli senza approfondimento sono validi: la sola selezione costituisce la manifestazione di interesse. Le quattro macroaree e la sezione trasversale non sono altrettanti form.

| ID | Macroarea | Modulo | Approfondimento pubblico facoltativo |
|---|---|---|---|
| `development` | Sviluppo e produzione | Direzione artistica e scrittura | Nessuno. |
| `arrangement` | Sviluppo e produzione | Arrangiamento e preproduzione | Nessuno. |
| `production` | Sviluppo e produzione | Produzione musicale | Nessuno. |
| `recording` | Sviluppo e produzione | Registrazione | Nessuno. |
| `mix` | Postproduzione | Editing e mix | Nessuno. |
| `mastering` | Postproduzione | Mastering | Nessuno. |
| `design` | Identità e contenuti | Grafica e identità visiva | «Hai già un'identità visiva?» Sì; In parte; No; Da definire. |
| `photo` | Identità e contenuti | Fotografia e shooting | Nessuno. |
| `video` | Identità e contenuti | Video e live session | «Quali contenuti ti interessano?» Multi O: Videoclip; Live session; Contenuti social e promozionali; Documentario e storytelling; Documentazione di un evento; Produzione pubblicitaria; Altro / da definire. |
| `web` | Identità e contenuti | Web | Nessuno; interesse da valutare, non promessa di servizio. |
| `vinyl` | Pubblicazione e valorizzazione | Produzione di vinili | Nessuno; niente configuratore pubblico in questa fase. |
| `distribution` | Pubblicazione e valorizzazione | Pubblicazione e distribuzione | «Che cosa vorresti approfondire?» Multi O: Nuova uscita; Catalogo esistente; Piano di pubblicazioni; Distribuzione digitale; Distribuzione fisica; Da definire. |
| `promotion` | Pubblicazione e valorizzazione | Comunicazione e promozione | Nessuno. |
| `live` | Pubblicazione e valorizzazione | Presentazione del progetto dal vivo | Nessuno. |
| `residency` | Spazi e modalità di lavoro | Residenza artistica | Nessuno; non chiedere durata, partecipanti, pernottamento o figure professionali. |
| `studio` | Spazi e modalità di lavoro | Utilizzo degli studi | Nessuno. La preferenza per una realtà di produzione (F04) è un dato contestuale distinto dall'interesse per l'utilizzo di uno studio (F08). |

Le proposte creative, web, promozionali e live sono manifestazioni di interesse da valutare con il team, non condizioni di vendita o servizi garantiti. Non introdurre nuovi prezzi, fornitori, lavorazioni garantite o promesse di contratto.

Non chiedere all'utente di distinguere necessariamente fra un servizio da iniziare, completare o revisionare. I testi di aiuto dei moduli di scrittura, arrangiamento, produzione e postproduzione possono chiarire che il supporto può riguardare materiale nuovo o esistente. Nessun menu tecnico obbligatorio per queste varianti.

## 4. Suggerimenti, attivazione e stato

La matrice stabilisce l'ordine di presentazione. Lasciare tutte le altre attività accessibili in «Esplora altre attività». Nell'ingresso esplorativo mostrare inizialmente solo i suggerimenti pertinenti. Con `varied` o `unknown` mostrare il gruppo breve previsto dalla matrice. Senza fase, consentire l'esplorazione per macroarea o mostrare il contesto di provenienza quando disponibile. Le attività suggerite non sono preselezionate.

| Fase | Moduli suggeriti in ordine (ID) |
|---|---|
| `idea` | development, arrangement, residency |
| `writing` | development, arrangement, residency |
| `written` | arrangement, production, recording, residency |
| `demo` | arrangement, production, recording, residency |
| `recording` | recording, mix, studio |
| `recorded` | mix, mastering, design |
| `mixed` | mastering, design, photo, vinyl |
| `mastered` | vinyl, distribution, design, photo, video, promotion, live |
| `published` | promotion, live, photo, video, distribution, design |
| `varied` | development, production, mix, distribution |
| `unknown` | development, production, distribution |
| saltata / nessuna fase | nessun suggerimento basato sulla fase; mostrare le macroaree esplorabili o il contesto di provenienza |

In tutti i casi, è sempre possibile continuare senza moduli. Selezionare o deselezionare cambia lo stato della checkbox senza spostarla, duplicarla o modificare focus e scorrimento. I gruppi si aggiornano al cambio di fase o contesto. La sintesi rende riconoscibili e modificabili anche le scelte uscite dai suggerimenti, mentre le relative risposte condizionali restano attive. Un modulo preselezionato dal contesto di ingresso è modificabile e rimovibile.

Regole di stato:
- attivare/disattivare un modulo soltanto per azione esplicita dell'utente o inizializzazione di un accesso contestuale verificato;
- disattivando un modulo, escludere immediatamente i suoi valori da riepilogo, validazione, payload e dipendenze di altri moduli; eventuali risposte possono restare temporaneamente in memoria e ripristinarsi riattivandolo nella stessa bozza;
- adottare ID dei campi pubblici univoci e distinti per modulo quando i significati differiscono, evitando collisioni del dizionario piatto; non riusare ID operativi ambigui;
- tenere separate fase, interessi scelti, suggerimenti e provenienza. Un suggerimento non è una risposta;
- nessuna validazione di un modulo inattivo o non scelto, nessun obbligo di compilare moduli in sequenza, nessun blocco per campi facoltativi vuoti. Validare un URL o email effettivamente inseriti; trattare stringhe facoltative di soli spazi come vuote;
- se si mantiene un indicatore di avanzamento, contare le tre sezioni principali pertinenti, non tutti i moduli disponibili;
- nessuna AI, chiamata remota o interpretazione automatica delle descrizioni.

## 5. Informazioni essenziali e contatti

Sezione **I tuoi recapiti**. La raccolta minima comprende:

| Campo | Tipo | Obbligo |
|---|---|---|
| Che cosa stai sviluppando? | Radio: Singolo; EP; Album; Progetto live; Altro / da definire | O |
| Genere o riferimenti musicali | Testo libero breve, senza tassonomia obbligatoria | O |
| Hai qualcosa da farci ascoltare o vedere? | URL HTTP(S) | O |
| C'è qualcosa che vorresti raccontarci? | Area di testo | O |
| Come ti presenti? | Radio: Artista o band; Professionista; Etichetta o management; Organizzazione; Altro / preferisco non specificare | O |
| Nome dell'artista o dell'organizzazione | Testo breve, pertinente se dichiarato | O |
| Nome e cognome | Testo | R |
| Email | Email | R |
| Telefono | Testo | O |

La compilazione non richiede biografia, descrizione, budget, scelta di professionista, quantità di brani, tracce, specifiche tecniche o date. Eventuali vincoli di budget o scadenza si possono indicare nella nota facoltativa. Il genere resta facoltativo e a testo libero.

Mostrare nell'ordine nome e cognome, email, telefono e il gruppo espandibile «Aggiungi informazioni (facoltativo)», che contiene i campi conoscitivi e il profilo. Indicare la facoltatività una volta nel titolo del gruppo. Nome ed email sono obbligatori, il telefono è facoltativo.

«Rivedi le risposte» compare prima di **Richiedi un primo confronto** quando sono presenti informazioni oltre ai recapiti, come una fase, attività, approfondimenti, dati conoscitivi o una preferenza studio. Il riepilogo in linea include soltanto le risposte attive e permette di modificarle senza passaggi obbligatori aggiuntivi. Con i soli recapiti basta rivedere i campi esposti. Preservare protezione della bozza, reset, focus e accessibilità. La conferma dichiara che la richiesta non è stata inviata. Un'eventuale conferma che simula l'invio è ammessa solo nello staging privato con tester informati.

## 6. Accessi dai dettagli e compatibilità storica

Conservare le route e le destinazioni delle CTA esistenti, incluso `#richiesta`. Adeguare soltanto le etichette che prometterebbero una configurazione o un preventivo non più offerti dal form: per esempio «Configura il tuo vinile» diventa «Parliamo del tuo vinile». Non riscrivere il copy editoriale fuori scope. I sette dettagli continuano a montare il contenitore pubblico. Gli ingressi specialistici aprono la sezione pertinente e permettono di aggiungere una fase o di modificare la richiesta. Da Contatti, l'ingresso generico apre l'autovalutazione direttamente. I contesti ampi evidenziano gruppi senza assumere interesse per ciascun elemento.

| Ingresso storico | Comportamento pubblico |
|---|---|
| `/contact`, `richiesta=progetto-musicale`, `/services/project-development#richiesta` | Percorso artistico, autovalutazione iniziale, nessuna attività preselezionata. |
| `richiesta=residenza`, `/residencies#richiesta` | Attivare `residency`, accesso diretto. |
| `richiesta=vinile`, `/services/vinile#richiesta` | Attivare `vinyl`, accesso diretto. |
| `richiesta=produzione`, `/services/produzione-musicale#richiesta` | Evidenziare sviluppo/produzione e postproduzione. Solo i parametri espliciti delle attività possono preselezionare moduli. La preferenza studio da sola non attiva lavorazioni o moduli. |
| `richiesta=audiovisivo`, `/services/foto-video-live-session#richiesta` | Evidenziare identità e contenuti, nessuna attività concreta preselezionata salvo parametro esplicito. Non richiedere una fase musicale a brand o clienti non musicali. |
| `richiesta=uscita`, `/services/distribuzione-uscita#richiesta` | Attivare `distribution`, accesso diretto; rendere facilmente aggiungibili vinile, grafica, promozione. |
| `richiesta=evento`, `/services/eventi-progetti-culturali#richiesta`, CTA Eventi | Richiesta sintetica evento (§7), senza autovalutazione musicale obbligatoria. |
| `richiesta=studi&esigenza=use` | Attivare `studio`, accesso diretto. |
| `richiesta=studi&esigenza=visit` | Richiesta sintetica sopralluogo (§7). |
| `richiesta=studi` senza esigenza valida | Ingresso sintetico Spazi, scelta utilizzo/visita/informazioni. |
| `richiesta=collaborazione`, alias `altro` | Richiesta sintetica collaborazione (§7). |
| `richiesta=orientamento` | Autovalutazione artistica con possibilità evidente di saltarla e chiedere un confronto o scegliere informazioni generali; non montare F10. |
| parametro sconosciuto o assente | Ingresso generico, nessuna preselezione inventata. |

Le CTA Home, About, indice Produzioni, Spazi, Eventi e i collegamenti editoriali devono continuare a raggiungere l'esperienza pertinente. Non alterare route editoriali per uniformare gli slug. Non duplicare il form fra pagine.

Mapping storico dei parametri ripetibili:

- `attivita=writing` → `development`; `production` → `production`; `recording` → `recording`; `editing` o `mix` → `mix`; `mastering` → `mastering`; `guidance` → richiesta di confronto senza selezione (ignorarla se sono presenti altre attività valide). Il mapping `writing` non presume automaticamente interesse per arrangiamento; quest'ultimo resta selezionabile.
- `tipo=shooting` → `photo`; `music-video`, `live-session`, `social`, `documentary`, `event`, `advertising`, `other` → `video` e corrispondente interesse interno facoltativo. Deduplicare; ignorare valori sconosciuti. Non inferire un evento autonomo dal valore `event` di F05.
- `esigenza` conserva i valori effettivamente supportati `use` e `visit`; gli altri ricadono nell'ingresso Spazi.
- preservare le tre preferenze `quiet-chaos`, `enisslab`, `bimbo-records` emesse da `ProductionNetwork.svelte`, senza nuovi URL personali; mostrarle come preferenze modificabili, non assegnazioni. La preferenza è un dato contestuale separato, modificabile e rimovibile anche senza selezionare un modulo; non attivare `studio` né altre lavorazioni automaticamente. Non equiparare le realtà F04 agli ambienti numerati F08. Non sovrascrivere una bozza senza applicare le regole di navigazione e conferma esistenti.

Non usare `getPath` operativo per risolvere ingressi pubblici. I nuovi ID pubblici e i mapping devono vivere in un registro distinto. Verificare anche la navigazione fra URL dello stesso percorso con parametri diversi: aggiornamento contestuale esplicito, deduplica, protezione delle modifiche, nessuna perdita silenziosa della bozza. Per una nuova provenienza contestuale, distinguere le preselezioni automatiche dalle scelte esplicite: mantenere queste ultime e i relativi valori quando compatibili, sostituire le sole preselezioni non confermate dall'utente, chiedere conferma prima di un cambio che alteri una bozza modificata. Non azzerare silenziosamente risposte o sovrascrivere una preferenza esplicita. Verificare anche la gestione di cronologia e annullamento.

## 7. Richieste non riconducibili a un progetto musicale

In Contatti «La mia richiesta non riguarda un progetto musicale» apre **Altre richieste**. Ogni categoria offre **Cambia tipologia di richiesta** per riaprire il selettore e **Torna al progetto musicale** per raggiungere l'autovalutazione generica su `/contact`. Il selettore offre lo stesso ritorno esplicito. Aprirlo o chiuderlo con Escape mantiene il form attivo, la bozza e gli URL. Escape riporta il focus all'azione di apertura.

La scelta di una categoria aggiorna l'URL e la cronologia. Gli ingressi storici restano validi. `richiesta=informazioni` identifica Altre informazioni e `richiesta=studi&esigenza=info` identifica informazioni su spazi e strumentazione. Le voci della cronologia identificano il percorso. Fase, attività, approfondimenti musicali e recapiti restano in memoria nella stessa bozza e tornano disponibili quando pertinenti. Prima di scartare risposte specifiche di una categoria alternativa si chiede conferma. L'annullamento preserva anche il selettore e il focus.

Nei dettagli incorporati il percorso è vincolato alla pagina del servizio. Il dettaglio Eventi mostra la propria richiesta sintetica. I dettagli musicali permettono di ampliare le attività nel loro form. Le azioni per cambiare tipologia e tornare al progetto musicale appartengono a Contatti. Le richieste alternative usano gli stessi recapiti e si completano senza una fase musicale.

| Ingresso | Raccolta sintetica |
|---|---|
| Eventi e progetti culturali | Tipologia facoltativa (concerto/showcase, festival/rassegna, workshop, progetto culturale, altro/da definire); nota facoltativa, link facoltativo; nome/email R, telefono O. Non chiedere modello economico, pubblico, programmazione, rider o adempimenti. |
| Spazi | Scelta: utilizzare uno studio (passa al modulo `studio`), organizzare una visita, informazioni su spazi/strumentazione. Per visita/info, nota e link facoltativi e recapiti; niente budget o dati logistici obbligatori. |
| Collaborazioni | Interesse facoltativo: artistica, professionale, partnership, culturale/formativa, editoriale, conoscere il collettivo; nota e link facoltativi; recapiti. Nessuna presentazione biografica obbligatoria. |
| Altre informazioni | Messaggio breve obbligatorio (solo qui, perché non esiste un contesto che identifica la richiesta), link facoltativo e recapiti. |

La richiesta di documentazione di un evento audiovisivo resta una possibilità del modulo video, distinta dall'organizzazione dell'evento. Il supporto amministrativo ENPALS/C1/SIAE, domiciliazione e altri servizi strategici restano osservazioni da discutere, non offerte aggiunte automaticamente. Il configuratore avanzato delle residenze resta fuori scope.

## 8. Strategia tecnica e ordine di lavoro

A. Preparazione: controllare branch e diff, rileggere `AGENTS.md` e specifiche aggiornate, rilevare cambiamenti concorrenti dopo `a16c59f`. Separare responsabilità del motore da registri e dipendenze operative; preservare i comportamenti storici. Costruire il registro pubblico e le funzioni pure per fase, suggerimenti, moduli, condizioni, riepilogo e mapping URL. Testare senza cambiare ancora le route o i sette mount. Non creare route pubbliche di prova per il nuovo form.

B. Migrazione coordinata: adattare il contenitore pubblico, sostituire i dieci accessi esistenti e i sette form incorporati, aggiornare i dati delle CTA, mantenere URL e frammenti. Disattivare ogni accesso ai brief operativi e rimuoverli dal grafo delle dipendenze pubbliche. Non lasciare un fallback al vecchio registro per parametri non riconosciuti. Integrare nel medesimo intervento tutti i punti di accesso; non distribuire uno stato intermedio.

C. Verifica: conservare test specialistici e fixture di F01–F10, separandoli dai test end-to-end delle nuove route quando necessario. Verificare `npm run check`, build normale e di staging secondo la documentazione corrente, suite di test pertinenti e `git diff --check`. Ispezionare manifest, chunk e grafo delle dipendenze per escludere i brief operativi dagli artefatti pubblici (incluso caricamento lazy); non limitarsi a nascondere i vecchi form. Verificare assenza di trasmissione delle risposte, focus, tastiera, mobile e desktop, cronologia, reset, protezione uscita e accessi contestuali. Non dichiarare test non eseguiti.

Il file `FORMS.md` conserva la specifica operativa storica; se occorre aggiornare la documentazione trasversale, esplicitare la separazione fra esperienza pubblica corrente e brief conservati. Non sovrascrivere decisioni o lavoro concorrente. Nessun commit, push, deploy, modifica infrastrutturale, autenticazione, backoffice, integrazione Supabase o aggiornamento dipendenze senza autorizzazione distinta.

## 9. Scenari minimi di accettazione

| Scenario | Risultato atteso |
|---|---|
| Contatti a 1440, 768 e 390 px, anche in un dettaglio con contenitore più stretto | Una sola sezione aperta, griglia a tre, due o una colonna secondo lo spazio, testi senza troncamenti. |
| Scelta della fase, poi Continua | La scelta conserva posizione, focus e apertura. Solo Continua richiude la fase con la sua sintesi e sposta il focus alle possibilità. |
| Idea + nessun modulo | Accesso ai recapiti, nessuna descrizione libera obbligatoria. |
| Preferisco parlarne direttamente | Terzo radio di Altre situazioni. La selezione lascia focus e sezioni invariati. Vai ai recapiti richiude le sezioni precedenti e mostra la sintesi della scelta. L'eventuale fase precedente è omessa dalle risposte attive. |
| Apertura manuale dei recapiti | Compilazione minima con nome ed email e autovalutazione omessa. |
| Master definitivi | Vinile, distribuzione, grafica, fotografia, video, promozione e live suggeriti; non vengono preselezionati. |
| Master definitivi + richiesta mix | Il mix rimane selezionabile fra le altre possibilità. |
| Selezioni consecutive e gruppo aggiuntivo richiuso | Posizioni e focus stabili. La sintesi permette di tornare al controllo originale. |
| Brani in fasi diverse | Nessuna deduzione di completamento; suggerimenti neutrali. |
| Moduli grafica e video, poi cambio fase | Le scelte esplicite restano attive; i suggerimenti cambiano. |
| Video attivo con tipo scelto, poi disattivato | Tipo escluso da riepilogo e payload; riattivabile nella stessa bozza. |
| Dettaglio vinile | Interesse vinile preselezionato, fase non obbligatoria, niente formato/tiratura/finitura. |
| Dettaglio produzione musicale | Gruppi audio in evidenza; non preselezionare tutti i servizi. |
| Parametri `attivita=mix&attivita=mastering` | Due interessi attivi, niente domande su registrazioni, rough mix o master definitivi. |
| `tipo=live-session&tipo=shooting` | Video e foto attivi; live session come interesse interno. |
| Cambio parametri nello stesso percorso | Regole di conferma e stato coerenti, nessun azzeramento silenzioso. |
| Preferenza studio dal dettaglio F04 | Valore facoltativo modificabile; nessuna assegnazione automatica o lavorazione dedotta. |
| Eventi, visita, collaborazione, informazioni | Accessi funzionanti senza fase musicale obbligatoria. |
| URL e alias storici sconosciuti o malformati | Nessun brief operativo accessibile; fallback pubblico sicuro. |
| Modifica, annullamento, cronologia, reset e accessibilità | Comportamenti preservati e verificati su desktop e mobile. |
| Build normale e di staging | Configurazioni operative escluse dal grafo pubblico dopo la migrazione; test dei brief conservati. |

## 10. Decisioni da confermare e limiti

Restano da confermare con il team l'offerta commerciale, le condizioni di erogazione, l'eventuale supporto amministrativo e i flussi futuri di gestione e invio delle richieste. Le attività del form raccolgono manifestazioni di interesse.

L'audit su `a16c59f` era statico e comprendeva verifiche in memoria. I collaudi locali successivi hanno verificato il codice migrato, i mapping nel browser, l'isolamento nelle build e il comportamento dei brief nel progetto di test separato. Gli esiti della revisione 0.2 si riferiscono agli ambienti locali.
