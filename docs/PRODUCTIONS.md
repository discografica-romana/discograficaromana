# PRODUCTIONS.md — Discografica Romana

**Versione:** 1.0 — 5 dicembre 2026.

**Destinazione:** `docs/PRODUCTIONS.md` nella radice della repository.

**Stato:** specifica operativa proposta per la revisione con il team e Xonex. Riunisce le scelte espresse dalla referente e le convenzioni di layout e interazione definite in questa fase. L'inoltro a Codex del prompt di implementazione autorizza il perimetro indicato; non costituisce approvazione definitiva del catalogo commerciale.

## 1. Obiettivo e perimetro

Rendere Produzioni una presentazione credibile delle possibilità di lavoro con Discografica Romana. L'utente deve comprendere un ambito, approfondire le alternative e compilare la richiesta pertinente direttamente nella pagina di dettaglio.

Decisioni espresse dalla referente:

- Accordion nella pagina Produzioni, con anteprima, `Scopri di più` e `Contattaci`.
- Pagine di dettaglio per gli ambiti; stesso form già presente in Contatti, incorporato nella pagina.
- Produzione musicale in posizione prioritaria, insieme a residenze e vinile.
- Spazio per fotografie; contenuti rivolti al visitatore, senza istruzioni da wireframe.
- Presentazione delle realtà che possono occuparsi del lavoro, anche quando più studi offrono lo stesso intervento.
- Integrazione successiva del configuratore di Marco come configurazione avanzata delle residenze.

Applicare `AGENTS.md` e le sezioni pertinenti di `docs/FORMS.md`. Questa specifica autorizza la revisione delle pagine Produzioni e Residenze, degli accessi contestuali e del contesto incorporato dei form. Il solo ampliamento del brief previsto è la preferenza facoltativa dello studio in F04 (§7).

Lavorare su `main`, dopo aver verificato branch e modifiche locali. Il branch `staging` e il Worker dei form pubblicato per il team restano il riferimento del collaudo corrente. Non eseguire commit, push, merge o deploy. Non modificare la landing pubblica, GitHub Pages, autenticazione, backoffice, Supabase, dipendenze o infrastruttura.

## 2. Gerarchia degli ambiti e pagine necessarie

La pagina indice resta `/services`, con etichetta di navigazione **Produzioni**. Presentare prima il percorso trasversale, poi sei ambiti nell'ordine seguente.

| Posizione | Titolo pubblico | Form | Pagina |
|---|---|---|---|
| Introduzione dedicata | Sviluppo del progetto musicale | F01 | Dettaglio del percorso trasversale |
| 1 | Produzione musicale | F04 | Dettaglio audio e produzione |
| 2 | Residenze artistiche | F02 | Pagina canonica `/residencies` |
| 3 | Produzione vinile | F03 | Dettaglio vinile |
| 4 | Foto, video e live session | F05 | Dettaglio audiovisivo |
| 5 | Distribuzione e pubblicazione | F06 | Dettaglio uscita discografica |
| 6 | Eventi e progetti culturali | F07 | Dettaglio servizi per committenti |

Studi e gear sono risorse trasversali, con accesso alla pagina `/studios`. Collaborazioni e Orientamento mantengono i loro percorsi in Contatti. Il calendario pubblico `/events` mantiene la propria funzione.

### Regola sugli URL

Prima di intervenire, individuare route, slug e CTA già esistenti dei sette ambiti. Riutilizzare le destinazioni già associate all'ambito corretto. Non rinominare URL per uniformare l'estetica e non creare due pagine identiche per Residenze.

Solo dove manca una destinazione, usare questi percorsi di riserva:

| Ambito | Nuovo percorso, solo se manca quello esistente |
|---|---|
| Sviluppo del progetto | `/services/project-development` |
| Produzione musicale | `/services/music-production` |
| Residenze | `/residencies` |
| Vinile | `/services/vinyl` |
| Audiovisivo | `/services/audiovisual-production` |
| Distribuzione e pubblicazione | `/services/distribution` |
| Eventi e progetti culturali | `/services/events-cultural-projects` |

Riportare nel report le destinazioni effettive. Preservare i vecchi accessi all'ambito corretto, eventualmente con il meccanismo di alias già presente. Non mantenere collegamenti a contenuti fittizi eliminati.

## 3. Pagina Produzioni: layout e testi

### 3.1 Apertura

- H1: **Produzioni**.
- Testo: **Spazi, strumenti e competenze per dare forma alla tua musica. Dallo sviluppo del progetto alle singole lavorazioni, costruiamo insieme il percorso di cui hai bisogno.**
- Ampio spazio fotografico, secondo §8. Nessun carosello o video automatico.

### 3.2 Percorso trasversale

Blocco editoriale riconoscibile, sopra gli accordion. Titolo: **Sviluppa il tuo progetto musicale.**

Testo: **Ogni progetto ha un punto di partenza diverso. Raccontaci il tuo: possiamo costruire insieme un percorso che metta in relazione artisti, spazi, strumenti e competenze.**

Azioni: `Scopri di più` verso il dettaglio F01; `Contattaci` verso Contatti con F01 selezionato. Nessuna promessa di contratto discografico, finanziamento o ingresso nel collettivo.

### 3.3 Accordion degli ambiti

H2: **Su cosa vuoi lavorare?**

- Una colonna a tutta larghezza; titolo, sintesi e simbolo di apertura visibili anche da chiuso.
- Tutti chiusi all'ingresso. Aperture indipendenti: si possono confrontare due ambiti senza chiusure automatiche.
- Da aperto: descrizione estesa, tre voci di approfondimento, eventuale fotografia e le due CTA.
- `Scopri di più` è la CTA primaria, `Contattaci` la secondaria. Le CTA sono link separati dal controllo di apertura; non annidare link dentro pulsanti.
- Su mobile la fotografia segue il testo. Nessuno scorrimento orizzontale o selettore laterale.
- L'apertura non cambia URL, non seleziona un form e non avvia raccolta dati.

| Ambito | Sintesi visibile da chiuso | Testo da aperto | Tre voci |
|---|---|---|---|
| Produzione musicale | Dalla scrittura al master, individua le lavorazioni di cui hai bisogno. | Puoi partire da un'idea, da una demo o da registrazioni già realizzate. Il percorso può comprendere scrittura e arrangiamento, produzione, registrazione, editing, mix e mastering. | Scrittura e produzione; Registrazione ed editing; Mix e mastering |
| Residenze artistiche | Un periodo di lavoro dedicato alla tua musica, negli spazi di Muziki Factory. | Obiettivi artistici, durata, spazi e supporto professionale definiscono la tua residenza. Il primo passo è raccontare il progetto e le risorse che ti servono. | Progetto e obiettivi; Spazi e strumentazione; Periodo e logistica |
| Produzione vinile | Dai forma a un'edizione fisica del tuo progetto. | Audio, formato, tiratura, grafiche e confezione contribuiscono alla realizzazione del disco. Raccogliamo le tue esigenze per valutare insieme le possibilità produttive. | Audio per il vinile; Formato e tiratura; Grafiche e confezione |
| Foto, video e live session | Immagini e riprese per raccontare la tua musica. | Videoclip, fotografia, live session e altri contenuti possono nascere da un'idea definita o da un concept da costruire insieme. La richiesta aiuta a mettere a fuoco obiettivi, formati e produzione. | Fotografia e videoclip; Live session; Contenuti e racconto |
| Distribuzione e pubblicazione | Prepara i materiali e il percorso della tua uscita. | Partiamo dallo stato del progetto, dai materiali disponibili e dalle attività richieste per valutare distribuzione, preparazione dell'uscita e coordinamento delle competenze. | Materiali e metadati; Distribuzione; Preparazione dell'uscita |
| Eventi e progetti culturali | Sviluppa un'iniziativa musicale o culturale con le competenze della rete. | Raccontaci formato, obiettivi, pubblico e stato di avanzamento. Valuteremo il contributo di Discografica Romana alla progettazione, alla produzione o a specifiche attività. | Progettazione; Programma e contenuti; Organizzazione e produzione |

I testi sono copy di questa proposta di staging; le voci descrivono ambiti da discutere tramite i brief. Non trasformarle in pacchetti, prestazioni garantite o condizioni commerciali.

### 3.4 Chiusura

- Blocco **Gli spazi e le persone**, testo: **Ogni progetto può coinvolgere studi e competenze differenti. Conosci gli ambienti di Muziki Factory e le realtà con cui costruire il tuo percorso.** Link `Scopri gli studi` a `/studios`.
- Blocco breve **Non sai da dove iniziare?**, testo: **Raccontaci la tua idea: possiamo aiutarti a individuare il percorso più adatto.** Link `Iniziamo a parlarne` a Contatti/F10.
- Nessun form completo nella pagina indice: i form sono nei dettagli e in Contatti.

## 4. Struttura delle pagine di dettaglio

Usare una struttura condivisa con contenuti specifici. Evitare sette pagine visivamente identiche composte soltanto da card.

1. Breadcrumb con ritorno a Produzioni; per Residenze preservare anche la sua posizione nella navigazione principale.
2. Un solo H1 con la denominazione dell’ambito, seguito dall’introduzione e dalla CTA verso `#richiesta`. Titoli e descrizioni nella tabella seguente.
3. Fotografia principale, quando disponibile.
4. **Su cosa possiamo lavorare**: tre sezioni editoriali brevi, con le voci e i testi di §5.
5. **Chi può seguire il progetto**: realtà e alternative pertinenti, secondo §6. Per Residenze aggiungere **Gli spazi della residenza**.
6. Form pertinente, incorporato e già aperto nel percorso corretto, secondo §7. Una separazione visiva distingue il form dal contenuto editoriale.
7. Dopo il form, lasciare spazio prima di **Altri ambiti da esplorare**. Collegamenti a uno o due ambiti affini; articoli, artisti o lavori soltanto se esistono contenuti reali pertinenti.

| Pagina | H1 | Introduzione | CTA verso il form |
|---|---|---|---|
| Sviluppo del progetto | Sviluppo del progetto musicale | Ogni progetto ha un punto di partenza diverso. Raccontaci il tuo: possiamo costruire insieme un percorso che metta in relazione artisti, spazi, strumenti e competenze. | Raccontaci il tuo progetto |
| Produzione musicale | Produzione musicale | Dalla prima idea all'ultima frequenza. Mettiamo in relazione spazi, strumenti e competenze per accompagnare la tua musica nelle diverse fasi della produzione. | Raccontaci il tuo progetto |
| Residenze | Residenze artistiche | Un periodo di lavoro immersivo per sviluppare le tue idee, sperimentare e confrontarti con altri professionisti. Raccontaci il tuo progetto e costruiamo insieme la tua esperienza a Muziki Factory. | Organizza la tua residenza |
| Vinile | Produzione vinile | Dal suono al supporto, ogni disco racconta una scelta artistica. Realizza il tuo vinile attraverso le competenze e le risorse della rete di Discografica Romana. | Configura il tuo vinile |
| Audiovisivo | Foto, video e live session | Ogni progetto ha qualcosa da raccontare. Costruiamo immagini, contenuti e narrazioni visive attraverso l'incontro tra musica, fotografia e filmmaking. | Raccontaci la tua idea |
| Distribuzione | Distribuzione e pubblicazione | Ogni uscita è l'inizio di un nuovo percorso. Dalla preparazione dei materiali alla pubblicazione, individuiamo insieme le risorse e le competenze necessarie per portare la tua musica al pubblico. | Prepara la tua uscita |
| Eventi e progetti culturali | Eventi e progetti culturali | La musica prende vita attraverso gli incontri. Mettiamo in relazione artisti, professionisti, spazi e idee per sviluppare eventi e progetti culturali. | Progettiamo il tuo evento |

Per i dettagli usare gli H1 della tabella, senza sovratitolo duplicato. Le introduzioni editoriali e le CTA provengono dalle schede di `FORMS.md`. Il form incorporato mostra in H2 il titolo del percorso in Contatti, seguito dalla sua introduzione.

## 5. Contenuto delle sezioni di approfondimento

Usare questi testi brevi senza ampliarli autonomamente con FAQ, promesse o esempi di lavori inventati.

| Ambito | Sezione | Testo |
|---|---|---|
| Sviluppo | Il punto di partenza | Un'idea, una demo, un insieme di registrazioni o un'uscita da preparare: partiamo dallo stato reale del progetto. |
| Sviluppo | Le competenze da coinvolgere | Produzione, contenuti visivi, supporti fisici, pubblicazione e live possono entrare nello stesso percorso in funzione degli obiettivi. |
| Sviluppo | Il primo confronto | Raccontaci cosa vuoi ottenere e quali aspetti vuoi sviluppare insieme. Il confronto serve a individuare attività e interlocutori. |
| Musica | Scrittura, arrangiamento e produzione | Mettere a fuoco i brani, gli arrangiamenti e le scelte sonore, partendo dalle idee e dai materiali disponibili. |
| Musica | Registrazione ed editing | Individuare gli spazi, le risorse e le lavorazioni utili alla registrazione o alla preparazione delle tracce già realizzate. |
| Musica | Mix e mastering | Definire le lavorazioni di finalizzazione in base allo stato delle tracce e alle destinazioni previste per la musica. |
| Residenze | Un periodo dedicato al progetto | La residenza può concentrarsi su scrittura, preproduzione, registrazione, sperimentazione o preparazione del live. |
| Residenze | Spazi e risorse | Ambiente, strumentazione e supporto professionale si valutano in relazione agli obiettivi e alle persone coinvolte. |
| Residenze | Durata e organizzazione | Periodo, durata, eventuali necessità di alloggio e sopralluogo fanno parte del brief iniziale. |
| Vinile | Preparare l'audio | Lo stato dei master e le durate dei brani aiutano a valutare le esigenze tecniche dell'edizione. |
| Vinile | Definire l'edizione | Formato, numero di dischi, tiratura e finitura descrivono il supporto che vorresti realizzare. |
| Vinile | Grafiche e confezione | Materiali già pronti o da sviluppare, copertina e confezione completano il progetto del disco. |
| Audiovisivo | Concept e obiettivi | Partiamo da un'idea già definita oppure dagli obiettivi da tradurre in un racconto visivo. |
| Audiovisivo | Produzione e riprese | Tipologia di contenuto, location, partecipanti e risorse aiutano a definire il lavoro necessario. |
| Audiovisivo | Formati e destinazioni | Le modalità di utilizzo dei contenuti orientano formati, versioni e materiali da preparare. |
| Distribuzione | Materiali e stato del progetto | Audio, grafiche, metadati e situazione della pubblicazione costituiscono il punto di partenza. |
| Distribuzione | Distribuzione e catalogo | Raccontaci se si tratta di una nuova uscita, una riedizione o un catalogo e quale supporto stai cercando. |
| Distribuzione | Preparazione dell'uscita | Calendario, contenuti e competenze da coinvolgere si valutano insieme agli obiettivi della pubblicazione. |
| Eventi | Obiettivi, formato e pubblico | Definiamo il contesto dell'iniziativa: a chi si rivolge, cosa vuole proporre e a che punto si trova. |
| Eventi | Programma e risorse | Contenuti, artisti, spazi ed esigenze tecniche aiutano a individuare il contributo richiesto alla rete. |
| Eventi | Organizzazione e produzione | Date, luogo, responsabilità già assegnate e budget disponibile orientano il confronto sul progetto. |

Mix e mastering restano sottosezioni di Produzione musicale in questa fase. Non creare automaticamente pagine per ogni lavorazione o per ogni elemento del gear. Reamp, Dolby Atmos, mastering su nastro, vinyl cut e merchandising rilevati nel sito Residenze entrano nel registro delle informazioni (§10); non diventano automaticamente nuove offerte nel sito principale.

## 6. Realtà, studi e alternative

### 6.1 Modello dei contenuti

Distinguere quattro elementi: ambito del progetto, attività richiesta, realtà/professionista, spazio fisico. Il gear è associato a uno spazio o a una disponibilità documentata. Una realtà può partecipare a più attività; un'attività può coinvolgere più realtà.

Mantenere dati e associazioni in un catalogo locale tipizzato condiviso. Riutilizzare i modelli già presenti, senza un nuovo backend o un sistema astratto di gestione del catalogo. Non unificare automaticamente una realtà nominata con uno studio numerato.

### 6.2 Informazioni utilizzabili per il prototipo di Produzione musicale

La referente ha indicato queste realtà come alternative per mix/mastering e ha fornito le differenze sotto riportate. La fonte è la conversazione di progetto; il team ne valuterà descrizione e presentazione nello staging.

| Realtà | Testo della scheda | Fonte e limiti |
|---|---|---|
| Quiet Chaos | Mix e mastering. | Indicazione della referente. Non aggiungere specializzazioni, gear o tariffe. |
| Enisslab | Mix e mastering. Lavoro con sintetizzatori. | Indicazione della referente sul suo orientamento verso i synth. Non attribuire i synth del catalogo Studio 3 a Enisslab. |
| Bimbo Records | Mix e mastering. In studio: banco analogico. | Indicazione della referente. Non dedurre marca, modello o corrispondenza con Studio 3. |

Titolo della sezione: **Chi può seguire il progetto**. Introduzione: **Più studi possono intervenire sullo stesso progetto con competenze, strumenti e modalità di lavoro differenti. Puoi indicare una preferenza oppure valutare insieme a noi le alternative.**

Mostrare tre schede confrontabili, senza numeri di classifica o badge di qualità. Campi: nome, testo disponibile, eventuale foto verificata, link a una scheda esistente se correttamente associata e azione `Preferisco questo studio` (§7.3). Nessun prezzo in questa fase.

L'assenza di una descrizione aggiuntiva non deve produrre testo fittizio o righe "da completare". È accettabile che la scheda Quiet Chaos sia più breve.

### 6.3 Altri ambiti

- Vinile: AFG Record Manufacturing può essere indicata come realtà di riferimento della rete per la produzione vinile, come previsto in `FORMS.md`. Non attribuirle automaticamente grafiche, distribuzione o tutte le lavorazioni della pagina.
- Residenze: Muziki Factory è il luogo che ospita gli spazi. Non presentarla come sinonimo di DR o come responsabile automatico di ogni attività.
- Sviluppo, audiovisivo, distribuzione ed eventi: finché non ci sono associazioni nominative confermate, usare soltanto il testo **Il team di Discografica Romana individua con te le competenze da coinvolgere in base al progetto.** Non creare schede anonime, professionisti inventati o sezioni vuote.
- Link ufficiali: usare soltanto quelli verificati e già presenti nel progetto. Non costruire URL a partire dai nomi delle realtà.

### 6.4 Spazi della residenza

Le seguenti descrizioni si basano sul configuratore consultato il 5 dicembre 2026:

- **Studio 1** — Residenza autonoma, senza booth, con backline a scelta.
- **Studio 2** — Residenza autonoma, con booth e backline a scelta.
- **Studio 3** — Regia SSL, registrazione e lavorazioni con risorse analogiche; il catalogo comprende pianoforte, Hammond, synth e outboard.

Si possono presentare nella pagina Residenze come ambienti del configuratore. Non associarli alle schede esistenti di `/studios` quando la corrispondenza non è verificata; non sostituire le denominazioni esistenti con deduzioni. Il link generale `Scopri gli studi` resta valido.

La differenza tra 5 giorni di accesso negli Studi 1/2 e 40 ore nello Studio 3 va documentata in vista dell'integrazione, senza introdurre ora selezioni, calcoli o regole di disponibilità nel form F02.

## 7. Form incorporati e preferenza dello studio

### 7.1 Comportamento condiviso

- Riutilizzare motore, configurazioni, validazione, condizioni, riepilogo e conclusione di `src/lib/contact/`. Un componente Svelte condiviso, senza iframe, copie di domande o form riscritti.
- Sulla pagina indice, `Contattaci` continua ad aprire `/contact` con l'identificativo esistente del percorso. Preservare `richiesta`, `attivita`, `tipo` e gli eventuali altri identificativi validi: i codici F01–F10 sono riferimenti documentali.
- Nelle pagine di dettaglio, il percorso è determinato dalla pagina e aperto al primo passaggio. Nessun selettore delle dieci esigenze. Le CTA superiori portano al form già montato, senza navigazione a Contatti e senza reset.
- Nessun salto automatico al form al caricamento normale della pagina. Un accesso diretto con `#richiesta` può portare al titolo del form.
- Usare un contenitore con ID `richiesta`. Mostrare in H2 il titolo e, sotto, la descrizione introduttiva del percorso in Contatti, leggendo entrambi dalla configurazione condivisa. Conservare il titolo del passaggio e l’indicatore di avanzamento.
- Mantenerne il focus e lo scroll sotto l'header fisso con la soluzione già corretta nel progetto. Nessun ritorno allo scroll fluido globale per i controlli del wizard.

### 7.2 Navigazione nel contesto incorporato

- `Torna alle esigenze` resta invariato in Contatti e non compare nel form incorporato. È una differenza del contenitore, non un nuovo percorso.
- `Indietro`, `Continua`, modifica dal riepilogo e conferme di abbandono mantengono il comportamento comune. Scorrere la pagina o aprire una sezione informativa non abbandona né resetta la bozza.
- Navigare verso altre pagine, comprese le schede degli studi, applica la protezione delle bozze già prevista. Annullando si conserva il punto di compilazione.
- Al completamento simulato, la sola area del form mostra la conclusione condivisa. Il resto della pagina rimane consultabile; non spostare l'utente su una route diversa automaticamente.
- Conservare i testi finali approvati: `Richiesta inviata.`, ringraziamento e prossimi passi; `Torna alla home` va a `/`; `Invia un'altra richiesta` va a `/contact` senza preselezione. Entrambe le azioni azzerano la richiesta conclusa. Non creare una nuova semantica del secondo pulsante per il contesto incorporato.
- Nessun invio, persistenza, upload, email o analytics. Nessuna notice dimostrativa nell'interfaccia. Restano valide le condizioni dello staging privato stabilite in `AGENTS.md`.

### 7.3 Unica estensione del brief: preferenza facoltativa in F04

Questa sezione introduce un'aggiunta circoscritta a F04 per rendere utilizzabile il confronto tra studi. Applicarla anche all'accesso da Contatti, così le due presentazioni usano lo stesso form.

- Posizione: primo passaggio di F04, dopo il profilo comune. Nessun nuovo passaggio.
- Domanda: **Hai una preferenza sullo studio?**
- Tipo: scelta singola, facoltativa, senza preselezione all'ingresso generico.
- Opzioni: **Quiet Chaos**; **Enisslab**; **Bimbo Records**; **Vorrei valutare insieme le alternative**.
- Aiuto: **La preferenza ci aiuta a orientare il confronto. Lo studio e le modalità di lavoro saranno concordati insieme.**
- Riepilogo: mostrare **Preferenza sullo studio** solo se compilata, con modifica del primo passaggio.
- `Preferisco questo studio` nella scheda valorizza soltanto questa risposta e porta al form. Al primo accesso mantiene il primo passaggio; se una compilazione è già iniziata conserva il passaggio corrente, gli altri valori e gli errori pertinenti.
- Per rendere comprensibile la preselezione, sopra i passaggi mostrare **Preferenza sullo studio: [nome]** quando è impostata, con `Modifica` che porta al primo passaggio mantenendo la bozza. In assenza di scelta, omettere la riga.
- Cambiare preferenza non modifica attività, budget, domande, studio numerato o form. Non avvia assegnazioni, richieste esterne o prezzi automatici.
- Se il codice contiene già un campo equivalente, riutilizzarlo e adeguarne il testo; non aggiungerne un duplicato.

Questa estensione supera soltanto l'assenza del campo nella versione 1.0 di F04. Non modifica gli altri nove brief e non impone la scelta di un fornitore.

## 8. Immagini e contenuti reali

Predisporre dati per fotografia principale (16:9), foto dell'attività (4:3), foto della realtà/studio (4:3), alt e credito facoltativo. Le proporzioni sono convenzioni di layout, non obblighi di ritaglio che eliminino contenuti rilevanti.

Usare soltanto asset reali già approvati e pertinenti. Una foto generale della factory non deve essere presentata come foto di uno studio specifico. Non scaricare automaticamente dal configuratore immagini di produttori o fotografie di strumenti: il sito distingue foto dello studio, del modello e dei componenti.

Se manca la fotografia principale, usare un'apertura tipografica compatta con il trattamento grafico esistente. Se manca una foto secondaria, omettere il relativo blocco e il suo spazio. Niente immagini rotte, sagome, didascalie "qui andrà una foto" o grandi riquadri vuoti.

Gli slot restano disponibili nei dati per l'inserimento successivo dell'utente. Artisti, eventi, articoli, portfolio, crediti e testimonianze reali saranno aggiunti con i materiali forniti dal team. Le pagine modificate non devono inventarli per apparire complete.

## 9. Interesse e misurazione futura

La struttura distingue esplorazione dell'ambito, approfondimento e richiesta. Per questa fase documentare identificativi stabili e, se utile, attributi HTML non personali. Nessun SDK o invio di eventi.

| Evento futuro | Significato |
|---|---|
| `service_expand` | Apertura di un accordion |
| `service_detail_click` | Clic su Scopri di più |
| `service_detail_view` | Visualizzazione del dettaglio, anche da un accesso esterno |
| `service_contact_click` | Clic su una CTA verso il form |
| `form_start` | Prima compilazione effettiva, da definire nell'integrazione analytics |
| `form_submit_success` | Invio reale confermato dal backend, quando disponibile |

Il completamento simulato non genera una conversione reale. Un clic su `Scopri di più` indica interesse, non intenzione certa di acquisto. L'eventuale piano di misurazione con Xonex dovrà considerare anche accessi diretti e traffico di test. Non trasmettere risposte, recapiti o URL inseriti nei form.

## 10. Registro delle informazioni dal configuratore di Marco

**Fonte:** consultazione interattiva di [Residenze](https://residenze.discograficaromana.it/#residenza) e [Servizi](https://residenze.discograficaromana.it/#post-produzione), 5 dicembre 2026. Non sono state inviate richieste, inseriti recapiti o verificate prenotazioni. Le informazioni riportano ciò che l'interfaccia pubblica mostrava; non certificano disponibilità o condizioni commerciali definitive.

### Studi e tariffe osservate — riferimento interno, non pubblicare nel nuovo sito in questa fase

| Studio | Modalità visualizzata | 1ª settimana | 2ª settimana | 3ª settimana | 4ª settimana |
|---|---|---:|---:|---:|---:|
| Studio 1 | Senza booth; residenza autonoma; 5 giorni lun–ven, 10–22 | 400 € | 400 € | 300 € | 200 € |
| Studio 2 | Con booth; residenza autonoma; 5 giorni lun–ven, 10–22 | 700 € | 600 € | 500 € | 400 € |

Le colonne di Studi 1/2 sono il prezzo di ciascuna settimana aggiunta, non il totale progressivo e non una riduzione retroattiva.

**Studio 3:** regia SSL, **2.000 € per settimana da 40 ore**, con giorni e orari concordati. La schermata presenta una tariffa settimanale e durate in multipli di 40 ore; non è stato eseguito un preventivo completo.

Le condizioni mostrano extra per notte e weekend negli Studi 1/2; il configuratore prevede anche risorse aggiuntive e regole di compatibilità. Queste regole restano nel progetto Residenze fino all'integrazione dedicata.

Il catalogo dello Studio 3 mostra 156 schede complessive e categorie per registrazione, ascolti, conversione, microfoni, outboard, effetti, tastiere/synth, batterie, amplificatori, pedali e software. Tra le schede consultate: SSL 4048E/G, Otari MTR90 MK2, Dolby Atmos con Genelec e DAD MOM, Yamaha C7, Hammond A100 con Leslie 251 e Moog Sub Phatty. Il numero di schede non equivale al numero di strumenti disponibili simultaneamente. Non è stato verificato l'intero inventario.

La sezione Servizi presenta live session, reamp, Dolby Atmos, mastering su nastro, stampa vinile, vinyl cut, grafiche/copertine e sviluppo merchandising, con definizione su richiesta. Il sito comprende inoltre alloggi e informazioni logistiche. Questo conferma che la futura integrazione riguarda catalogo, configurazione e organizzazione, oltre al modulo di contatto.

Nelle sezioni consultate non è riportata la corrispondenza fra Studio 1/2/3 e Quiet Chaos, Enisslab o Bimbo Records. Non dedurla dal prezzo, dagli strumenti o dal nome della regia. I prezzi delle residenze non sono tariffe di mix o mastering.

### Integrazione avanzata successiva

Mantenere il progetto Residenze indipendente per questa fase. In un task successivo:

1. Confermare con Marco identificativi, dati, proprietà delle risorse e regole effettive.
2. Definire un catalogo comune per evitare copie divergenti di spazi, gear e listini.
3. Distinguere brief F02 da configurazione avanzata: chi non conosce il gear deve poter completare il brief.
4. Definire eventuale passaggio confermato dei dati compatibili e gestione della bozza, senza perdita di risposte.
5. Verificare unità dei prezzi, inclusioni, tecnico, condizioni fiscali dichiarate, disponibilità e aggiornamento prima di pubblicare confronti economici.
6. Integrare salvataggio, download o richieste reali soltanto nel relativo incarico backend.

Non aggiungere ora una CTA inattiva `Configurazione avanzata`, un iframe, una copia del configuratore o il suo salvataggio con email.

## 11. Ordine di implementazione e verifiche

### Intervento attuale

1. Inventario circoscritto di route, dati Produzioni, componenti pagina e accessi ai form.
2. Catalogo e pagina indice con testi di questa specifica.
3. Template condiviso e sette pagine canoniche, riutilizzando quelle esistenti.
4. Contesto incorporato dei form e preferenza facoltativa in F04.
5. Dati delle realtà, spazi della residenza e slot fotografici; omissione dei contenuti mancanti secondo le regole sopra.
6. Verifica delle navigazioni e delle regressioni dei form.

Non proseguire automaticamente con integrazione del configuratore, listini, nuove pagine gear o pubblicazione.

### Criteri di completamento

- `/services` ha gerarchia e sei accordion corretti; i sette approfondimenti sono raggiungibili anche con URL diretto.
- Tutti i link `Contattaci` selezionano il form corrispondente; `Scopri di più` raggiunge il dettaglio corretto.
- `/residencies` è l'unica pagina canonica delle residenze. `/events` mantiene calendario/archivio.
- Ogni dettaglio contiene il form corrispondente senza iframe, duplicazioni o selettore delle dieci esigenze.
- Le CTA di pagina mantengono la bozza e rispettano header, scroll e focus. La consultazione delle alternative non cancella le risposte.
- F04 permette la preferenza facoltativa sia inline sia da Contatti; cambiarla non cambia form o attività e il riepilogo la riporta correttamente.
- Nessun importo, disponibilità o associazione studio/realtà inventati; nessun avviso da wireframe; nessuna immagine rotta.
- `npm run check`, `npm run build`, `git diff --check`; browser a circa 1440 e 390 px, anche da tastiera.
- Aggiornare i test pertinenti: accordion e destinazioni, accessi diretti, CTA a form incorporato, conservazione bozza, preferenza F04, conclusione e reset. Eseguire la suite Contatti esistente se il motore condiviso viene modificato; non aumentare timeout o forzare clic per nascondere difetti UI.
- Per i flussi toccati verificare che risposte e completamento restino in memoria, senza invii, storage o logging dei valori. Nessuna verifica su dispositivi fisici o screen reader può essere dichiarata se non effettuata.
- Se il componente condiviso interessa il bundle dei form isolato, verificare anche la build di staging e il test locale pertinente. Nessun deploy.
- Report in italiano: risultato, route effettive, file rilevanti, verifiche, dati ancora da validare e titolo/descrizione del commit in inglese. Descrivere il diff effettivo.

## 12. Questioni da validare con il team

- Corrispondenza tra ambienti numerati e realtà, responsabili o schede studio.
- Descrizioni delle tre alternative di produzione musicale e altri servizi effettivamente svolti da ciascuna.
- Collaboratori di audiovisivo, distribuzione, eventi e coordinamento dei progetti.
- Condizioni e aggiornamento dei prezzi; modalità di confronto fra offerte equivalenti.
- Materiali fotografici, diritti d'uso e associazione corretta agli ambienti.
- Forma finale dell'integrazione avanzata con Marco.

Questi punti restano documentati internamente. Non producono blocchi fittizi o messaggi "in costruzione" nell'interfaccia.
