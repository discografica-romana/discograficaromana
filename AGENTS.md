# AGENTS.md — Discografica Romana

Istruzioni di progetto per gli agenti di sviluppo. Si applicano alla repository `discograficaromana` e alla sua applicazione web. Le specifiche del singolo intervento completano queste regole; non autorizzano implicitamente attività fuori perimetro.

## 1. Ruolo dell'agente e fonti di riferimento

- Il team di Discografica Romana decide strategia, offerta, UX, direzione artistica e contenuti. L'agente implementa le decisioni ricevute ed è autonomo sulle scelte tecniche di dettaglio compatibili con esse.
- Attieniti ai testi, alle domande, alle opzioni, alle condizioni e alle gerarchie indicati nelle specifiche. Non riscriverli o ampliarli senza richiesta.
- Non inventare artisti, biografie, eventi, lavori realizzati, testimonianze, partner, link, prezzi, disponibilità, prestazioni o condizioni commerciali. Non trasformare ipotesi e interessi espressi nei form in offerte garantite.
- Se manca una decisione progettuale rilevante o due specifiche sono incompatibili, segnala il punto e proponi una soluzione; esegui le parti non bloccate senza decidere arbitrariamente. Per i dettagli tecnici non controversi scegli la soluzione più semplice e motivala se rilevante.
- Consulta i documenti pertinenti in `docs/`, se presenti, e il codice interessato. Non leggere indiscriminatamente tutta la repository o ripetere audit già svolti per interventi circoscritti.
- Le decisioni approvate più recenti sostituiscono le precedenti. In caso di conflitto non risolvibile, segnalalo. Non considerare una proposta in discussione come approvata. Non modificare questo file o le specifiche approvate senza autorizzazione.
- Rispondi e documenta le decisioni in italiano; usa identificativi tecnici coerenti con il codice e commit in inglese.

## 2. Contesto del prodotto

Discografica Romana è un collettivo musicale indipendente che mette in relazione artisti, spazi, strumenti e competenze per sperimentare, produrre e pubblicare. Valorizza la rete e il coordinamento dei progetti attraverso un referente, senza ridursi a un catalogo di servizi.

- Muziki Factory, a Formello, è il luogo che ospita il lavoro del collettivo; non confondere le due identità né attribuire automaticamente a DR servizi o responsabilità dei partner.
- Distingui artisti resident, ospiti in residenza e collaborazioni. Il Magazine racconta il collettivo, gli artisti, le residenze, il gear, le uscite e la scena musicale.
- Distingui la produzione di eventi per committenti dalla pagina Eventi rivolta al pubblico.
- Preserva i collegamenti coerenti tra contenuti, attività e richieste. Non cambiare navigazione, URL pubblici o struttura dei percorsi fuori dallo scope approvato.
- Xonex svolge consulenza strategica di marketing; il sito e i contenuti vengono realizzati internamente.

## 3. Repository e Git

- L'applicazione SvelteKit si trova in `discografica-romana/`. Lo stack attuale comprende Svelte 5, TypeScript, Vite, Tailwind e una configurazione Supabase già presente. Verifica le versioni effettive nei manifest; non presupporre versioni immutabili.
- Esegui i comandi npm dalla cartella dell'applicazione. Usa il lockfile e `npm ci --include=dev` se serve reinstallare le dipendenze.
- Prima di modificare file, controlla il branch e `git status --short`. Preserva le modifiche locali, comprese quelle non committate, e non sovrascrivere il lavoro altrui.
- Il ramo di lavoro predefinito è `main`. Non creare, cambiare o eliminare branch senza richiesta esplicita; se non sei sul ramo previsto, segnala la situazione.
- `landing-page` e `gh-pages` sono riservati alla landing pubblica esistente e al relativo deploy. Non modificarli né alterarli durante il lavoro sul nuovo sito.
- Non eseguire commit, push, merge, deploy, reset distruttivi o pubblicazioni senza autorizzazione esplicita.
- Al termine di un intervento di sviluppo proponi sempre un titolo e una descrizione del commit in inglese, separati e riferiti al diff effettivo.

## 4. Implementazione e manutenzione

- Mantieni il perimetro del task: niente refactoring generale, aggiornamenti di dipendenze o modifiche a backend e infrastruttura non richiesti.
- Riutilizza componenti, token grafici, tipi e convenzioni esistenti. Preferisci modifiche piccole, verificabili e manutenibili.
- Mantieni la tipizzazione TypeScript; evita `any`, soppressioni degli errori o workaround che nascondono problemi invece di risolverli.
- Separa dati e configurazioni dalla presentazione e dalla logica. Usa identificativi stabili, non le etichette italiane, come chiavi logiche.
- Evita duplicazioni e componenti monolitici. Non introdurre astrazioni o dipendenze non necessarie. Motiva eventuali nuove dipendenze e richiedi approvazione prima di aggiungerle.
- Non usare `npm audit fix --force` né effettuare migrazioni major per correggere problemi estranei al task. Non cancellare il lockfile per aggirare conflitti.
- Non inserire segreti, credenziali reali o dati personali nei sorgenti, nei log, nei test, nelle fixture o nei documenti versionati.

## 5. UI, UX e contenuti

- Rispetta l'identità grafica esistente: logo, palette nero/giallo DR, tipografia e componenti. Cambiamenti di direzione artistica richiedono specifiche.
- Privilegia leggibilità, gerarchia e spazio. Riserva il font display geometrico ai titoli appropriati; per domande, campi, pulsanti e testi lunghi privilegia la leggibilità.
- Evita l'aspetto da dashboard o template generico: griglie e card ripetitive, bordi superflui, gradienti arbitrari, animazioni decorative e spazi lasciati vuoti senza funzione.
- Predisponi spazi fotografici quando richiesto, con proporzioni, fallback e dati facilmente sostituibili. Non generare né scegliere immagini definitive senza indicazioni. Non lasciare in UI istruzioni editoriali come "qui andrà una foto".
- Usa contenuti reali forniti e approvati dal team. Se mancano dati, ometti gli elementi non disponibili o usa stati vuoti coerenti; non presentare contenuti inventati come reali. Eventuali fixture temporanee devono restare riconoscibili nei sorgenti e confinate al test.
- Rispetta i testi e le CTA approvati. Mantieni link funzionanti e non inventare destinazioni.
- Progetta per desktop e mobile: niente overflow orizzontale, controlli raggiungibili e leggibili, focus visibile, ordine di navigazione coerente, header sticky che non copra il contenuto.
- Usa HTML semantico, label associate, gruppi di opzioni accessibili e messaggi di errore collegati ai campi. Non comunicare stati o selezioni soltanto attraverso il colore.

## 6. Form e acquisizione delle richieste

Queste regole si applicano quando il task interessa i form pubblici. Le specifiche dei singoli percorsi definiscono domande, testi, opzioni e obbligatorietà; non sostituirle con form generici.

- Mantieni un motore condiviso con configurazioni tipizzate, validazione, condizioni, stato, riepiloghi e componenti specializzati solo dove servono. Lo stesso percorso deve poter essere raggiunto da Contatti e dalle CTA contestuali senza duplicare implementazioni.
- La pagina `/contact` presenta inizialmente dieci esigenze come grandi pulsanti a tutta larghezza, in una sola colonna. Niente menu laterale, pannello vuoto di destra, radio persistenti, numerazione visibile o preselezioni all'accesso generico.
- Ordine: progetto musicale completo, residenze, produzione musicale, vinile, foto/video/live session, uscita discografica, eventi, studi, collaborazioni, orientamento. Gli accessi diretti possono preselezionare solo il percorso pertinente.
- Scelta e compilazione sono stati mutuamente esclusivi. Dopo la scelta mostra solo il form centrato; nascondi gli altri selettori. Non introdurre cambi di percorso accidentali.
- Mostra un passaggio alla volta, un indicatore di avanzamento e azioni coerenti. `Indietro` torna al passaggio precedente senza validare quello abbandonato o perdere risposte. `Continua` valida i campi pertinenti. Dal riepilogo, `Modifica` consente di correggere la sezione e ritornare al riepilogo dopo la validazione.
- `Torna alle esigenze` è l'azione esplicita di uscita. Se l'utente ha modificato risposte, chiedi conferma; annullando conserva esattamente passaggio, dati e focus. Confermando, elimina le risposte specifiche e mantieni soltanto quelle comuni compatibili secondo le regole del trasferimento. Proteggi anche le navigazioni interne e la cronologia senza bloccare permanentemente l'uscita dal sito.
- Conserva le risposte compatibili quando si naviga avanti/indietro. Campi non più visibili non devono essere validati o inclusi nel riepilogo o nel payload attivo. I campi obbligatori sono solo quelli definiti dalle specifiche. Prevedi risposte non tecniche come `Da definire` quando indicate.
- Non duplicare domande comuni o chiedere specifiche di un altro percorso senza necessità. I suggerimenti di Orientamento devono essere deterministici, facoltativi e non cambiare automaticamente form.
- Non inserire risposte personali in URL, query string o cronologia. Gli identificativi non personali di percorso sono ammessi.
- Dopo il completamento mostra una schermata dedicata, senza introduzione del form, riepilogo o selettori. Le azioni finali azzerano la richiesta precedente; non riaprire una richiesta completata dalla cronologia.

## 7. Stato attuale: staging non operativo

**Regole temporanee, da aggiornare su autorizzazione quando si passa all'integrazione reale.**

- Lo staging serve alla revisione interna del team e di Xonex. L'interfaccia deve riprodurre il sito reale: niente notice "Utilizza dati di fantasia", "Anteprima dimostrativa", "Versione di anteprima" o analoghe durante la compilazione. Evita anche i testi da wireframe nel resto del sito, quando il task ne prevede la revisione.
- Le richieste restano simulate localmente: nessun invio, email, API, server action di invio, salvataggio, upload, persistenza, analytics dei valori, logging dei campi, cookie, localStorage o sessionStorage per le risposte.
- La schermata finale approvata ("Richiesta inviata.", ringraziamento, prossimi passi, "Torna alla home", "Invia un'altra richiesta") è una simulazione riservata ai tester informati. Mantieni la logica simulata distinta dall'invio reale e identificabile nel codice. Non usare una falsa conferma nel sito operativo o in un ambiente accessibile a visitatori non informati.
- Prima di condividere lo staging fuori dal gruppo di sviluppo, richiedi verifica della protezione degli accessi e della non indicizzazione, e informazione ai tester esterna al flusso UX. Prima del rilascio reale, subordina la conferma all'esito effettivo dell'invio; prevedi errori e retry appropriati. Non pubblicare autonomamente.
- Non integrare ancora il configuratore avanzato delle residenze: il sito e la repository dedicati restano indipendenti fino a una migrazione approvata.
- Non attivare prezzi, disponibilità, prenotazioni o preventivi automatici. Il catalogo delle prestazioni, i rapporti discografici, il modello economico, la gestione delle richieste e la scelta definitiva del backend sono da validare con il team.
- Preserva l'autenticazione e il backoffice esistenti; non cambiarne l'architettura o la configurazione Supabase senza un task dedicato. Non considerare sicuro un accesso admin sulla sola base della UI o di un login simulato.

## 8. Verifiche e Definition of Done

Per gli interventi applicativi, esegui le verifiche proporzionate al diff:

- `npm run check` e `npm run build` dalla cartella dell'applicazione. Obiettivo: zero errori e avvisi non introdotti; segnala eventuali avvisi preesistenti.
- Aggiorna ed esegui i test pertinenti con gli strumenti già presenti. Per i form usa la suite Playwright esistente (`tests/contact.test.mjs`, se ancora presente), rispettando i comandi effettivi del progetto.
- Per interventi UI verifica i percorsi modificati nel browser a circa 1440 px e 390 px, anche da tastiera; controlla focus, overflow, link e regressioni pertinenti. Non dichiarare verifiche su dispositivi fisici o screen reader se non effettuate.
- Per i form verifica obbligatorietà, condizioni, avanti/indietro, conferma di uscita, annullamento, riepilogo, reset, accessi diretti, cronologia e assenza di trasmissione o persistenza dei dati compilati, anche al completamento.
- Se modifichi dipendenze, verifica installazione pulita, audit completo e `npm audit --omit=dev`; documenta i residui. Se il task è solo documentale, non eseguire inutilmente build e test applicativi.
- Controlla `git diff --check` e il diff finale, includendo i file nuovi: nessun cambiamento fuori perimetro, file generato accidentale, credenziale o regressione nota.
- Se una verifica non è eseguibile, esplicita il motivo e il rischio residuo. Non aggirare i controlli o dichiarare test mai eseguiti.

## 9. Report e passaggio di consegne

Al termine, restituisci un report sintetico in italiano con:

1. Risultato e comportamento implementato.
2. File rilevanti creati o modificati.
3. Eventuali cause dei bug corretti e decisioni tecniche rilevanti.
4. Comandi e test realmente eseguiti, con risultati.
5. Limiti, blocchi, aspetti da validare e attività rimaste fuori perimetro.
6. Titolo e descrizione del commit in inglese, se l'intervento ha modificato file.

Non eseguire il commit. Attendi la revisione umana prima di iniziare fasi successive non richieste.

## 10. Documenti di progetto

`AGENTS.md` contiene regole trasversali, non il testo di ogni singolo task. Quando il team introduce documenti in `docs/`, usa quelli pertinenti all'intervento (roadmap, UX dei form, contenuti, architettura o rilascio). Non presupporre che tali documenti esistano già. Le specifiche di fase approvate e i nuovi vincoli espliciti del team sono il riferimento per i dettagli. Aggiorna la documentazione soltanto quando il task lo prevede; distingui sempre decisioni approvate, proposte e questioni aperte.

## 11. Decision integrity and scope control

Le decisioni strategiche, funzionali, editoriali e grafiche già approvate costituiscono vincoli di progetto.

Gli esempi, i wireframe, i prototipi e i riferimenti visivi hanno valore esplorativo, salvo esplicita approvazione come specifiche definitive.

Non interpretare un riferimento estetico come autorizzazione a modificare priorità commerciali, architettura informativa, contenuti, identità visiva o funzionalità.

Quando una nuova proposta entra in conflitto con una decisione precedente, interrompere l'intervento interessato, evidenziare il conflitto e richiedere una decisione esplicita prima di procedere.

Non prendere autonomamente decisioni strategiche o ampliare il perimetro dell'incarico.
