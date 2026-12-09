# PRODUCTIONS.md — Discografica Romana

**Versione:** 1.1 — 6 dicembre 2026.

**Destinazione:** `docs/PRODUCTIONS.md` nella radice della repository.

**Stato:** specifica operativa per la revisione interna con il team e Xonex. Consolida i contenuti editoriali, le associazioni e gli ingombri approvati per questa fase. Il catalogo commerciale resta da validare.

## 1. Obiettivo e perimetro

Rendere Produzioni una presentazione credibile delle possibilità di lavoro con Discografica Romana. L'utente deve comprendere un ambito, approfondire le alternative e compilare la richiesta pertinente direttamente nella pagina di dettaglio.

Decisioni espresse dalla referente:

- Accordion nella pagina Produzioni, con anteprima, `Scopri di più` e `Contattaci`.
- Pagine di dettaglio per gli ambiti; stesso form già presente in Contatti, incorporato nella pagina.
- Produzione musicale in posizione prioritaria, insieme a residenze e vinile.
- Spazio per fotografie; contenuti rivolti al visitatore, senza istruzioni da wireframe.
- Presentazione delle realtà che possono occuparsi del lavoro, anche quando più studi offrono lo stesso intervento.
- Integrazione successiva del configuratore di Marco come configurazione avanzata delle residenze.

Applicare `AGENTS.md` e le sezioni pertinenti di `docs/FORMS.md`. Questa specifica autorizza la revisione delle pagine Produzioni e Residenze, degli accessi contestuali e del contesto incorporato dei form. La revisione editoriale 1.1 conserva il funzionamento dei brief e la preferenza facoltativa dello studio già implementata in F04 (§7).

Lavorare su `main`, dopo aver verificato branch e modifiche locali. Il branch `staging` e il Worker dei form pubblicato per il team restano il riferimento del collaudo corrente. Non eseguire commit, push, merge o deploy. Non modificare la landing pubblica, GitHub Pages, autenticazione, backoffice, Supabase, dipendenze o infrastruttura.

## 2. Gerarchia e route canoniche

La pagina indice resta `/services`, con etichetta **Produzioni**. Presenta per primo il percorso trasversale e poi i sei accordion nell'ordine indicato. Gli accessi diretti e le preselezioni di Contatti riutilizzano gli identificativi esistenti.

| Ambito | Form | Route canonica |
|---|---|---|
| Sviluppo del progetto musicale | F01 | `/services/project-development` |
| Produzione musicale | F04 | `/services/produzione-musicale` |
| Residenze artistiche | F02 | `/residencies` |
| Produzione vinile | F03 | `/services/vinile` |
| Foto, video e live session | F05 | `/services/foto-video-live-session` |
| Distribuzione e pubblicazione | F06 | `/services/distribuzione-uscita` |
| Eventi e progetti culturali | F07 | `/services/eventi-progetti-culturali` |

`/studios` è la route di **Spazi**, pagina autonoma nel menu desktop e mobile dopo Produzioni e prima di Magazine, presente anche nel footer. `/about#chi-fa-parte-di-dr` porta alla directory, con ancore basate sugli slug condivisi. `/about#rete` porta alle realtà della rete. `/events` è la pagina degli appuntamenti e dell'archivio.

| Origine | Collegamento | Destinazione |
|---|---|---|
| Home | Esplora gli spazi | `/studios#muziki-factory` |
| La discografica | Conosci gli spazi | `/studios#muziki-factory` |
| Produzione musicale | Esplora gli studi | `/studios#studi-di-produzione` |
| Residenze | Scopri gli ambienti | `/studios#ambienti-di-lavoro` |
| Produzione vinile | Conosci AFG | `/studios#afg` |

Spazi presenta Muziki Factory come luogo ospitante a Formello, Bimbo Records, Enisslab e Quiet Chaos come realtà produttive, e Studio 1, Studio 2 e Studio 3 come ambienti fisici già descritti in Residenze. Accanto a Muziki Factory si trova AFG, realtà dedicata alla produzione del vinile. La vicinanza fisica non stabilisce rapporti di proprietà o controllo.

Dopo gli studi musicali, la Home presenta Studio video, grafica e web, Area tecnica multifunzione, Laboratorio di falegnameria e scenografia e AFG Record Manufacturing, con un collegamento per scheda alla sezione di Spazi corrispondente. In Spazi, `#studio-video-grafica-web` distingue Foto e video, Grafica e identità visiva e Web e digital design. `#area-tecnica-multifunzione` presenta gli utilizzi confermati e `#laboratorio-falegnameria-scenografia` presenta il lavoro su elementi scenici e allestimenti. Le competenze, gli utilizzi e le collaborazioni sono censiti in `COLLECTIVE.md`.

Gli studi rimandano alla Produzione musicale e ai profili della directory, AFG alla Produzione vinile e gli ambienti alle Residenze. `#oltre-la-factory` rimanda a `/about#rete`. `#strumenti-e-tecnologie` comprende anche le categorie Produzione audiovisiva, Illuminazione e allestimenti e Lavorazione scenografica. `#lavora-con-noi` raccoglie i collegamenti alle tre produzioni pertinenti e `#vieni-a-conoscerci` offre i due accessi F08. Restano da confermare l'eventuale corrispondenza tra ambienti e realtà produttive, le dotazioni effettive e le condizioni di accesso.

## 3. Indice Produzioni

### Apertura e percorso trasversale

**Produzioni**

Spazi, strumenti e competenze per dare forma ai progetti musicali.

Discografica Romana mette in relazione artisti, studi e professionisti per sviluppare percorsi produttivi e realizzare singole lavorazioni.

Ci rivolgiamo ad artisti, etichette, management e realtà culturali, costruendo collaborazioni a partire dalle esigenze di ciascun progetto.

**Sviluppa il tuo progetto musicale.**

Ogni progetto ha un punto di partenza diverso.

Che tu abbia un'idea da sviluppare, dei brani da registrare o un disco da pubblicare, possiamo individuare insieme le attività, gli spazi e le competenze necessari per realizzarlo.

Un percorso costruito intorno alle tue esigenze, nel rispetto della tua identità artistica e delle collaborazioni che hai già avviato.

`Scopri di più` apre il dettaglio F01. `Contattaci` apre `/contact?richiesta=progetto-musicale`.

### Su cosa vuoi lavorare?

Sei accordion in una colonna, chiusi all'ingresso e apribili indipendentemente. Da chiusi mostrano titolo e sintesi. Da aperti conservano le descrizioni estese già approvate, mostrano le possibilità produttive e le realtà coinvolgibili, e aggiungono foto, `Scopri di più` e `Contattaci`. Su mobile la foto segue il testo.

| Ambito | Sintesi | Possibilità produttive | Realtà coinvolgibili |
|---|---|---|---|
| Produzione musicale | Dalla scrittura alla finalizzazione del suono. | Scrittura e arrangiamento. Produzione e sound design. Registrazione ed editing. Mix e mastering. | Enisslab, Bimbo Records, Quiet Chaos. |
| Residenze artistiche | Tempo, spazio e risorse da dedicare al proprio progetto. | Scrittura e sperimentazione. Preproduzione e registrazione. Preparazione del live. Spazi e supporto professionale. | Muziki Factory e professionalità del collettivo. |
| Produzione vinile | Dalla preparazione dell'audio alla realizzazione del disco. | Preparazione dei master. Formato e tiratura. Produzione fisica. Grafiche e confezione. | AFG Record Manufacturing e competenze complementari della rete. |
| Foto, video e live session | Tradurre l'identità musicale in un racconto visivo. | Concept e regia. Fotografia, shooting e videoclip. Live session e podcast. Montaggio e post-produzione. Grafica, identità visiva e progettazione UI/UX. | Replay Filmmaker, Jacopo Mancini, Micol Salomone e competenze audiovisive del collettivo. |
| Distribuzione e pubblicazione | Preparare e accompagnare l'uscita di un progetto musicale. | Materiali e metadati. Distribuzione fisica e digitale. Pianificazione dell'uscita. Contenuti e comunicazione. | Space Cadets per la distribuzione fisica. MZK Lab per eventuali collaborazioni discografiche ed editoriali. |
| Eventi e progetti culturali | Creare occasioni di incontro attraverso la musica. | Progettazione culturale. Programmazione artistica. Produzione tecnica. Live e attività partecipative. | CTRL+Z e competenze tecniche, audiovisive e scenografiche del collettivo. |

### Dopo gli accordion

- **Un progetto, molte possibilità.** Le attività possono essere richieste singolarmente oppure combinate all'interno di un percorso produttivo più ampio. Partiamo dalle esigenze del progetto, individuando insieme le competenze e le risorse necessarie. CTA `Sviluppa il tuo progetto musicale` al dettaglio F01.
- **Gli spazi e le persone** mantiene il testo già approvato. Link `Esplora gli studi` verso `/studios#studi-di-produzione` e `Chi fa parte di DR` verso la directory.
- **Progetti realizzati** predispone due ingombri per la revisione interna.
- **Non sai da dove iniziare?** conserva testo e CTA `Iniziamo a parlarne` verso Orientamento. I form completi si trovano nei dettagli e in Contatti.

## 4. Template condiviso dei dettagli

Ritorno a Produzioni, H1 dell'ambito, introduzione e CTA verso `#richiesta`, foto principale, attività, realtà e competenze, portfolio, form incorporato e altri ambiti da esplorare. Residenze aggiunge modalità, spazi e organizzazione del periodo di lavoro. Titoli e introduzioni dei form continuano a provenire dalla configurazione condivisa.

| Dettaglio | Contenuto editoriale approvato | CTA verso il form |
|---|---|---|
| Sviluppo del progetto musicale | Tre esempi illustrativi di combinazioni: idee da sviluppare con residenza, arrangiamento e produzione; disco registrato con mix, mastering, vinile e distribuzione; uscita in preparazione con identità visiva, video e presentazione live. Link alle attività pertinenti. | Raccontaci il tuo progetto |
| Produzione musicale | Scrittura e arrangiamento, preproduzione, produzione e sound design, registrazione, editing, mix, mastering. Tre studi con pari rilevanza, schede e preferenza F04. | Raccontaci il tuo progetto |
| Residenze artistiche | Apertura «Una residenza è un tempo dedicato alla musica.» Spazio per sviluppare idee, sperimentare, confrontarsi, registrare e preparare il live. Modalità «Lavorare in autonomia» e «Lavorare insieme». Studio 1 senza booth, Studio 2 con booth, entrambi con backline a scelta. Studio 3 con regia SSL, registrazione e risorse analogiche. Periodo, strumentazione, supporto tecnico e artistico, alloggio e sopralluogo si discutono in funzione del progetto. Link agli ambienti in Spazi, a Muziki Factory e a Produzione musicale. | Organizza la tua residenza |
| Produzione vinile | Preparazione audio (master, durate e caratteristiche), definizione dell'edizione (formato, tiratura e colore), produzione fisica, grafica e confezione. Link al sito di AFG, alla Produzione musicale, alla Distribuzione e pubblicazione e alle sezioni di Spazi pertinenti ad AFG, agli studi audio e alla grafica. | Configura il tuo vinile |
| Foto, video e live session | Fotografia e shooting, videoclip, live session, contenuti editoriali e podcast, grafica e identità visiva, web e digital design. Link agli spazi e alla directory. Portfolio predisposto per video e showreel. | Raccontaci la tua idea |
| Distribuzione e pubblicazione | Materiali e metadati, distribuzione fisica e digitale, eventuali collaborazioni discografiche ed editoriali con MZK Lab, contenuti e presentazione. | Prepara la tua uscita |
| Eventi e progetti culturali | Progettazione, programmazione artistica e attività teatrali, produzione tecnica, scenografia e allestimenti, documentazione e partecipazione. Link alle risorse in Spazi, ai professionisti e al calendario pubblico tramite `Scopri gli eventi`. | Progettiamo il tuo evento |

Le singole lavorazioni e i percorsi integrati sono accessibili a chi lavora fuori dal collettivo e a prescindere da una residenza o da un accordo con MZK Lab. Le realtà mantengono identità e autonomia. Gli esempi non costituiscono pacchetti, fasi obbligatorie o portfolio.

## 5. Associazioni confermate

`COLLECTIVE.md` resta il riferimento anagrafico. Il sito riusa i profili, le organizzazioni e le affiliazioni già condivisi con Home, Artisti e La discografica.

- **Bimbo Records** — Cristian Buccioli / Bimbo. Mix, mastering, banco analogico, risorse strumentali, lavorazioni su nastro e Dolby Atmos.
- **Enisslab** — Giuseppe Tillieci / Neel. Produzione, post-produzione, mix, mastering e sintesi sonora. Il profilo artistico di Neel è raggiungibile da Produzione musicale.
- **Quiet Chaos** — Nicholas Rutigliano (fondatore), Claudio Giordano e Michael Tonanzi (membri). Arrangiamento, sound design, sperimentazione, costruzione di progetti, mix e mastering.
- **Residenze** — Muziki Factory ospita gli ambienti. La numerazione degli studi identifica gli spazi fisici.
- **Vinile** — AFG Record Manufacturing produce il supporto fisico. Andrea Ferrari è fondatore di AFG. Micol Salomone ha competenze di visual design e grafica. Space Cadets opera nella distribuzione fisica.
- **Audiovisivo** — Lo Studio video, grafica e web mette in relazione Replay Filmmaker, Jacopo Mancini e Micol Salomone. Jacopo cura regia, montaggio e filmmaking ed è fondatore di Replay Film Studio. Micol collabora con Jacopo nella produzione audiovisiva e nella comunicazione visiva e contribuisce con grafica, identità visiva, UI/UX design per siti e applicazioni e accessibilità digitale. Nicholas Rutigliano ha competenze di videomaking e suono. Replay Film Studio e Replay Filmmaker restano registrazioni distinte in attesa di conferma. I crediti di Memoriter seguono `EDITORIAL.md`.
- **Uscite** — MZK Lab, fondata da Marco Gargani, opera all'interno di DR come etichetta discografica e si occupa di produzione discografica ed editoria musicale. I profili di Quattordici, Nùma e i Numeri a Caso e Marco Russo documentano l'affiliazione confermata. Le collaborazioni discografiche si valutano singolarmente nel rispetto dei percorsi già avviati.
- **Eventi** — CTRL+Z opera fra live, jam e scena romana. Michael Tonanzi è fondatore di CTRL+Z. L'Area tecnica multifunzione può accogliere teatro, eventi e performance, oltre alle configurazioni audiovisive censite. Il Laboratorio di falegnameria e scenografia è una risorsa per elementi scenici e allestimenti. Luca Giordano ha competenze di scenografia e macchinistica teatrale.

Le competenze riportate per gli studi descrivono le realtà. I ruoli dei singoli e i crediti di una produzione richiedono un'associazione specifica.

## 6. Possibilità di collaborazione

Per le residenze, il collettivo può contribuire secondo obiettivi e modalità condivisi. Per il vinile, si valutano lavorazioni audio con gli studi, grafica, distribuzione fisica e contributi di cartotecniche e tipografie. Per audiovisivi ed eventi, si individuano risorse tecniche, set e competenze scenografiche secondo il progetto. L'Area tecnica multifunzione può ospitare anche shooting, produzioni video, live session e podcast. Space Cadets riguarda la distribuzione fisica. Per quella digitale si individuano modalità e risorse in base all'uscita. Le eventuali collaborazioni con MZK Lab si valutano separatamente dalla distribuzione.

Lo Studio video, grafica e web è collegato a Foto, video e live session e richiamato quando servono materiali visivi per il vinile o per un'uscita. L'Area tecnica multifunzione e il Laboratorio di falegnameria e scenografia sono collegati a Foto, video e live session e a Eventi e progetti culturali. Gli spazi e le competenze ampliano i contenuti dei percorsi esistenti.


## 7. Form incorporati e preferenza dello studio

### 7.1 Comportamento condiviso

- Riutilizzare motore, configurazioni, validazione, condizioni, preparazione dei dati e conclusione di `src/lib/contact/`. Un componente Svelte condiviso, senza iframe, copie di domande o form riscritti.
- Sulla pagina indice, `Contattaci` continua ad aprire `/contact` con l'identificativo esistente del percorso. Preservare `richiesta`, `attivita`, `tipo` e gli eventuali altri identificativi validi: i codici F01–F10 sono riferimenti documentali.
- Nelle pagine di dettaglio, il percorso è determinato dalla pagina. La prima sezione è inizialmente aperta e le successive sono consultabili secondo le regole di [FORMS.md](FORMS.md). Nessun selettore delle dieci esigenze. Le CTA superiori portano al form già montato, senza navigazione a Contatti e senza reset.
- Nessun salto automatico al form al caricamento normale della pagina. Un accesso diretto con `#richiesta` può portare al titolo del form.
- Usare un contenitore con ID `richiesta`. Mostrare in H2 il titolo e, sotto, la descrizione introduttiva del percorso in Contatti, leggendo entrambi dalla configurazione condivisa. Mostrare tutte le intestazioni. Superato il titolo del form, mostrare l’header contestuale con il nome del percorso e l’avanzamento. La CTA di completamento diretto compare in fondo al form quando tutte le sezioni sono valide.
- Mantenerne il focus e lo scroll sotto l'header fisso con la soluzione già corretta nel progetto. Nessun ritorno allo scroll fluido globale per i controlli del wizard.

### 7.2 Navigazione nel contesto incorporato

- `Torna alle esigenze` resta invariato in Contatti e non compare nel form incorporato. È una differenza del contenitore, non un nuovo percorso.
- L'accesso alle sezioni, lo sblocco automatico, il completamento diretto e le conferme di abbandono seguono il comportamento comune. L’header contestuale segue la visibilità del form incorporato e scompare nelle sezioni editoriali esterne. Scorrere la pagina o aprire una sezione informativa conserva la bozza.
- Navigare verso altre pagine, comprese Spazi, Artisti e gli altri approfondimenti, applica la protezione della bozza tramite la modale condivisa descritta in `FORMS.md` §2.2. La conferma resta visibile anche se il form è fuori dal viewport. Annullando si mantengono bozza, posizione di scorrimento e focus di origine.
- Al completamento simulato, la sola area del form mostra la conclusione condivisa. Il resto della pagina rimane consultabile; non spostare l'utente su una route diversa automaticamente.
- Conservare i testi finali approvati: `Richiesta inviata.`, ringraziamento e prossimi passi; `Torna alla home` va a `/`; `Invia un'altra richiesta` va a `/contact` senza preselezione. Entrambe le azioni azzerano la richiesta conclusa. Non creare una nuova semantica del secondo pulsante per il contesto incorporato.
- Nessun invio, persistenza, upload, email o analytics. Nessuna notice dimostrativa nell'interfaccia. Restano valide le condizioni dello staging privato stabilite in `AGENTS.md`.

### 7.3 Unica estensione del brief: preferenza facoltativa in F04

Questa sezione introduce un'aggiunta circoscritta a F04 per rendere utilizzabile il confronto tra studi. Applicarla anche all'accesso da Contatti, così le due presentazioni usano lo stesso form.

- Posizione: prima sezione di F04, dopo il profilo comune.
- Domanda: **Hai una preferenza sullo studio?**
- Tipo: scelta singola, facoltativa, senza preselezione all'ingresso generico.
- Opzioni: **Quiet Chaos**; **Enisslab**; **Bimbo Records**; **Vorrei valutare insieme le alternative**.
- Aiuto: **La preferenza ci aiuta a orientare il confronto. Lo studio e le modalità di lavoro saranno concordati insieme.**
- Riepilogo: mostrare **Preferenza sullo studio** solo se compilata, con modifica della prima sezione.
- `Preferisco questo studio` nella scheda valorizza soltanto questa risposta e porta al form, conservando lo stato di apertura delle sezioni, gli altri valori e gli errori pertinenti. La validità si aggiorna automaticamente.
- Per rendere comprensibile la preselezione, sopra le sezioni mostrare **Preferenza sullo studio: [nome]** quando è impostata, con `Modifica` che apre la prima sezione mantenendo la bozza. In assenza di scelta, omettere la riga.
- Cambiare preferenza non modifica attività, budget, domande, studio numerato o form. Non avvia assegnazioni, richieste esterne o prezzi automatici.
- Se il codice contiene già un campo equivalente, riutilizzarlo e adeguarne il testo; non aggiungerne un duplicato.

Questa estensione supera soltanto l'assenza del campo nella versione 1.0 di F04. Non modifica gli altri nove brief e non impone la scelta di un fornitore.

## 8. Ingombri per la revisione interna e portfolio futuri

Riutilizzare il componente fotografico di Home, con immagine sostituibile, testo alternativo, ritaglio configurabile e credito. Gli ingombri neutri di revisione non hanno didascalie editoriali o immagini stock, generate o scaricate.

| Posizione | Proporzione |
|---|---|
| Apertura dell'indice | 21:9 |
| Percorso trasversale nell'indice, aperture dei dettagli | 16:9 |
| Accordion aperti, spazi e persone, realtà operative e ambienti | 4:3 |
| Quattro momenti del vinile | 4:3 |
| Quattro ambiti audiovisivi | 16:9 |
| Ritratti eventuali | 3:4 |
| Portfolio | 16:9 per gli slot iniziali |
| Form | Nessuna immagine |

L'indice e ciascun dettaglio hanno due slot neutri iniziali. Il catalogo del portfolio può rappresentare titolo, artista o committente, attività, persone, realtà, crediti, immagine e approfondimento quando disponibile. Le edizioni possono avere caratteristiche specifiche. Video e showreel possono essere collegati a materiali confermati. Gli slot dell'anteprima interna sono disattivabili per la pubblicazione, così una sezione senza progetti completi può essere omessa. L'inserimento dei lavori richiede materiali, crediti e destinazioni approvati dal team.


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

## 11. Verifiche e interventi rimandati

- Verificare indice e sette route canoniche a 1440 e 390 px, anche da tastiera, con screenshot a pagina intera. Controllare aperture indipendenti, collegamenti, focus, scroll, overflow e preselezioni.
- Eseguire `npm run check`, `npm run build`, `git diff --check` e la suite Contatti del sito completo. Verificare i form incorporati, le bozze, le protezioni di navigazione, la preferenza F04, il completamento, il reset e l'assenza di trasmissione o persistenza dei dati compilati.
- Restano rimandati il configuratore avanzato, i prezzi, le disponibilità, le prenotazioni, l'integrazione reale dei form e le pagine dedicate a singole lavorazioni, persone, gear o portfolio.

## 12. Informazioni da validare con il team

- Materiali fotografici, diritti d'uso, ritagli e crediti. Progetti, edizioni, video e showreel da pubblicare.
- Eventuale relazione fra Replay Film Studio e Replay Filmmaker. Denominazioni definitive di CTRL+Z e Quiet Chaos.
- Fotografie e crediti, dotazioni tecniche e modalità di utilizzo dei tre nuovi ambienti censiti in `COLLECTIVE.md`. In Home sono previsti quattro ingombri 16:9, compreso AFG. Nella pagina Spazi i tre nuovi ambienti hanno rispettivamente due, tre e due ingombri 4:3.
- Corrispondenza fra ambienti numerati e realtà operative, responsabilità sui singoli lavori e risorse effettivamente disponibili.
- Partner e modalità per la distribuzione digitale, condizioni commerciali e futura integrazione del configuratore con Marco.
