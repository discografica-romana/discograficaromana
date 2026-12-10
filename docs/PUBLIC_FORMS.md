# PUBLIC_FORMS.md — Discografica Romana

La Fase 04 aggiorna nel codice testi, gerarchia e accesso diretto ai recapiti. I contesti storici, la matrice dei suggerimenti e i brief operativi conservano le regole della Fase 03. Il collaudo di questa revisione è locale.

La Fase 03 integra il percorso modulare in Contatti e nei sette dettagli del codice sorgente. I dieci brief storici rimangono in [FORMS.md](FORMS.md) e nella suite operativa isolata. La conferma locale dichiara che la richiesta non è stata inviata. La migrazione nel codice non implica un aggiornamento degli ambienti distribuiti.

**Versione:** 0.1 — proposta operativa per revisione e successiva implementazione.  
**Riferimenti:** feedback T001–T005 e R001; `docs/FORMS.md` (brief esistenti); audit della revisione `a16c59f` (547 coppie percorso–campo, 7 form incorporati).  
**Stato:** bozza progettuale. Le formulazioni, la tassonomia, i mapping e le scelte tecniche qui proposte diventano operative solo per il perimetro del prompt esplicitamente autorizzato. Non costituiscono approvazione commerciale dei servizi né autorizzazione al deploy.

## 1. Obiettivo e perimetro

Il form pubblico serve a far riconoscere all'interlocutore lo stato del proprio progetto musicale, mostrargli possibilità pertinenti e avviare un primo confronto. Non deve produrre un preventivo, un ordine, una diagnosi tecnica o un brief completo. La definizione delle lavorazioni avviene successivamente insieme al professionista; le informazioni operative saranno raccolte con strumenti riservati in una fase futura.

Conservare integralmente le configurazioni, gli ID, le domande, le opzioni, le condizioni, le validazioni, i componenti specialistici e la copertura comportamentale dei dieci form esistenti, con riferimento alla revisione auditata e allo stato effettivo della working tree. Non riprodurre le loro domande tecniche nel nuovo form pubblico. Non introdurre ancora autenticazione, backoffice, invio, persistenza o un'interfaccia privata.

Il nuovo sistema comprende un unico percorso modulare per il progetto artistico e accessi pubblici sintetici per esigenze non musicali. Il motore e i controlli possono essere condivisi, non i registri delle configurazioni operative. La nuova esperienza pubblica non deve importare i vecchi brief, nemmeno indirettamente attraverso CTA, tipi runtime, suggerimenti, componenti specialistici o configurazioni di staging.

## 2. Percorso artistico pubblico

La pagina si intitola **Contatti** e apre con «Ti aiutiamo a individuare gli spazi, le competenze e le risorse di cui hai bisogno.» Il form generico si intitola **Parliamone**. I form specialistici usano il titolo pertinente al servizio. Una sola istanza per pagina, con tre sezioni progressive ed espandibili nell'ordine **Stato di avanzamento**, **Esplora le possibilità**, **I tuoi recapiti**.

Mostrare subito l'autovalutazione. Appena sotto la domanda e prima del gruppo Sviluppo, collocare i pulsanti «Preferisco parlarne direttamente» e «La mia richiesta non riguarda un progetto musicale». Il primo richiude le sezioni precedenti, apre **I tuoi recapiti** e mette a fuoco la sua intestazione sotto l'header sticky. Consente di completare con nome ed email, senza dedurre fase o interessi. Le risposte e selezioni già espresse restano disponibili. Le sezioni saltate si possono riaprire, anche per esplorare le attività senza indicare una fase. Il secondo pulsante apre le richieste alternative del §7. Gli accessi specialistici conservano il contesto e le preselezioni già definiti.

### 2.1 Autovalutazione

Domanda **A che punto si trova il tuo progetto musicale?**. Conservare descrizioni soltanto quando chiariscono stati vicini o termini tecnici, senza ripetere l'etichetta.

Scelta singola, nessuna preselezione. Nell'ingresso esplorativo scegliere una fase (incluso `unknown` o `varied`) oppure usare l'esplicita azione di salto. Il salto non equivale a `unknown`: il riepilogo non inventa una risposta. Nessuna seconda domanda tecnica obbligatoria. I gruppi sono etichette visive, non passaggi o scelte aggiuntive.

| ID proposto | Gruppo | Etichetta | Descrizione |
|---|---|---|---|
| `idea` | Sviluppo | Ho un'idea da sviluppare | Non ho ancora del materiale musicale definito. |
| `writing` | Sviluppo | Sto scrivendo i brani | — |
| `written` | Sviluppo | Ho già scritto i brani | Devo ancora svilupparne arrangiamenti e sonorità. |
| `demo` | Produzione | Ho delle demo o delle preproduzioni | Ho già iniziato a definire la forma sonora dei brani. |
| `recording` | Produzione | Ho iniziato a registrare | — |
| `recorded` | Produzione | Ho completato le registrazioni | Ho il materiale audio da rifinire o missare. |
| `mixed` | Finalizzazione e uscita | Ho già i mix definitivi | Il materiale è pronto per il mastering. |
| `mastered` | Finalizzazione e uscita | Ho già i master definitivi | Il materiale audio è pronto per la pubblicazione. |
| `published` | Finalizzazione e uscita | Ho già pubblicato il progetto | — |
| `varied` | Altre situazioni | I brani sono in fasi differenti | — |
| `unknown` | Altre situazioni | Non saprei definire la fase | — |

La fase riguarda il progetto in questione, non la carriera dell'utente. Non interpretare la scelta come certificazione tecnica o prova che tutte le fasi precedenti siano concluse. Non inferire generi, materiali, disponibilità, necessità o servizi da un testo libero.

## 3. Catalogo dei moduli pubblici

Domanda **Quali attività ti interessano?**. Aiuto «Puoi anche non selezionare alcuna attività.»

Mostrare **Le tue attività**, **Suggerite per questa fase** ed **Esplora altre attività** come gruppi distinti. Grafica e identità visiva, Video e live session e Pubblicazione e distribuzione hanno un'intestazione propria quando attivi, seguita dalle domande facoltative con i relativi controlli. I moduli senza domande restano semplici selezioni. Usare il font display per i titoli principali e la gerarchia di pesi e spaziature per distinguere sezioni, macroaree, moduli, domande, aiuti ed errori.

I moduli sono interessi, non ordini di lavorazione. Selezione multipla, reversibile, nessuna selezione automatica in accesso generico. Tutte le eventuali domande interne sono facoltative. Moduli senza approfondimento sono validi: la sola selezione costituisce la manifestazione di interesse. Le quattro macroaree e la sezione trasversale non sono altrettanti form.

| ID proposto | Macroarea | Modulo | Approfondimento pubblico facoltativo |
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

In tutti i casi, è sempre possibile continuare senza moduli. Rendere visibili in modo persistente all'interno della sezione i moduli selezionati, anche se non sono più fra i suggeriti. Una selezione esplicita non deve scomparire o essere azzerata quando cambia la fase. Un modulo preselezionato dal contesto di ingresso è modificabile e rimovibile.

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

Nessuna biografia, descrizione obbligatoria, budget obbligatorio, scelta di professionista, quantità di brani, tracce, specifica tecnica o data obbligatoria. Per questa bozza non inserire campi dedicati a budget o scadenze: l'utente può indicare eventuali vincoli nella nota facoltativa. Il genere è facoltativo nonostante la richiesta di Freddy/R001 di renderlo obbligatorio: scelta progettuale proposta per rispettare il nuovo obiettivo di basso attrito. Non imporre categorie commerciali o generi musicali predefiniti.

Raccogliere i campi conoscitivi e il profilo nel gruppo espandibile «Aggiungi informazioni (facoltativo)». Indicare la facoltatività una volta nel titolo del gruppo. Tenere nome, email e telefono direttamente visibili, indicando nome ed email obbligatori e telefono facoltativo.

CTA: **Richiedi un primo confronto**. Riepilogo leggero in linea delle sole risposte attive, con possibilità di modifica, senza schermata o conferma supplementare obbligatoria. Preservare protezione della bozza, reset, focus e accessibilità; non presentare una richiesta simulata come realmente inviata in un ambiente pubblico operativo. La conferma simulata rimane ammessa soltanto nello staging privato con tester informati, secondo le regole esistenti. Non implementare nuovi invii o raccolta dati effettiva in questa fase.

## 6. Accessi dai dettagli e compatibilità storica

Conservare le route e le destinazioni delle CTA esistenti, incluso `#richiesta`. Adeguare soltanto le etichette che prometterebbero una configurazione o un preventivo non più offerti dal form: per esempio «Configura il tuo vinile» diventa «Parliamo del tuo vinile». Non riscrivere il copy editoriale fuori scope. I sette dettagli continuano a montare il nuovo contenitore pubblico, non il brief operativo. I contesti specifici saltano la fase iniziale obbligatoria; permettere sempre di aggiungerla e di ampliare/ridurre la richiesta. Da Contatti, l'ingresso generico apre l'autovalutazione direttamente. I contesti ampi evidenziano gruppi senza assumere interesse per ciascun elemento.

| Ingresso storico | Comportamento pubblico proposto |
|---|---|
| `/contact`, `richiesta=progetto-musicale`, `/services/project-development#richiesta` | Percorso artistico, autovalutazione iniziale, nessuna attività preselezionata. |
| `richiesta=residenza`, `/residencies#richiesta` | Attivare `residency`, accesso diretto. |
| `richiesta=vinile`, `/services/vinile#richiesta` | Attivare `vinyl`, accesso diretto. |
| `richiesta=produzione`, `/services/produzione-musicale#richiesta` | Evidenziare sviluppo/produzione e postproduzione, nessuna attività concreta selezionata salvo parametro esplicito o preferenza studio. |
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

Accesso secondario visibile nella pagina Contatti e da CTA contestuali. Queste richieste non obbligano a dichiarare una fase del progetto musicale e usano il medesimo motore pubblico e gli stessi recapiti. Non ripristinare F07–F10 integrali.

| Ingresso | Raccolta sintetica proposta |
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
| Idea + nessun modulo | Accesso ai recapiti, nessuna descrizione libera obbligatoria. |
| Master definitivi | Vinile, distribuzione, grafica, fotografia, video, promozione e live suggeriti; non vengono preselezionati. |
| Master definitivi + richiesta mix | Il mix rimane selezionabile fra le altre possibilità. |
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

La bozza assume: undici stati raggruppati in una domanda; sedici moduli con approfondimenti minimi; nessuna selezione obbligatoria di servizi; genere e profilo facoltativi; nessun campo budget/scadenze dedicato; accesso generico diretto all'autovalutazione con uscite secondarie; accessi contestuali che possono saltare la fase; richieste alternative brevi e separate dal percorso artistico. Sono scelte di progettazione, non tutte esplicitamente approvate dal team. I testi e i suggerimenti sono modificabili senza perdita dei brief.

L'audit disponibile era statico e includeva verifiche in memoria, non un collaudo browser o dello staging distribuito. La conservazione, l'isolamento effettivo, i mapping e le regressioni dovranno essere verificati sul codice aggiornato. Nessuna implementazione è attestata da questo documento.
