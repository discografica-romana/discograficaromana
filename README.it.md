# Discografica Romana

**[English](README.md)** · 🇮🇹 Italiano

Discografica Romana è un collettivo musicale indipendente che mette in relazione artisti, spazi, strumenti e competenze, dalla sperimentazione alla pubblicazione.

Il branch `main` contiene la prima demo pubblica in SvelteKit, preparata per la revisione con Xonex. Il branch `landing-page` contiene i sorgenti della landing statica pubblicata su [discograficaromana.it](https://discograficaromana.it).

## Demo pubblica

| Percorso | Contenuto |
| --- | --- |
| `/` | Identità del collettivo, artisti resident, attività, collaborazioni, Magazine, rete ed eventi |
| `/about` | Missione, competenze, Muziki Factory come luogo ospitante e realtà della rete |
| `/artists` | Resident, ospiti in residenza e collaborazioni, con schede di dettaglio |
| `/residencies` e `/studios` | Percorso di residenza, spazi di lavoro e anteprima di una richiesta |
| `/services` | Produzione musicale, vinile, foto e video, distribuzione ed eventi, con pagine di dettaglio |
| `/magazine` | Archivio con filtri per categoria e pagine articolo, comprese le sezioni Gear e Uscite |
| `/events` | Proposte e archivio dimostrativo, con schede di dettaglio |
| `/contact` | Scelta del tipo di progetto e anteprima dei campi pertinenti |

Le pagine pubbliche usano [dati locali tipizzati](discografica-romana/src/lib/demo/content.ts) e funzionano senza un database reale. Profili, articoli ed eventi di esempio sono indicati come dimostrativi. Le anteprime dei form non inviano email, non scrivono nel database e non salvano dati. Lo sviluppo del backoffice, l’integrazione dei form operativi e il configuratore delle residenze sono fasi successive.

## Avvio in locale

Servono Node.js 22.12 o successivo della serie 22 e npm. Dalla radice della repository, installa le dipendenze dal lockfile.

~~~sh
cd discografica-romana
npm ci
~~~

Se non hai già un file `.env`, copia `.env.example` in `.env` nella cartella dell’app. Le due variabili devono essere definite anche per compilare la demo. Per esplorare soltanto le pagine pubbliche puoi usare questi valori fittizi.

~~~env
PUBLIC_SUPABASE_URL=http://127.0.0.1:43918
PUBLIC_SUPABASE_ANON_KEY=staging-audit-placeholder
~~~

Il file `.env` è ignorato da Git. Avvia il server con `npm run dev` e apri `http://localhost:5173`.

### Login e area admin

`/login` usa Supabase Auth con email e password. `/admin` reindirizza al login in assenza di una sessione. La dashboard esistente inserisce record nelle tabelle `artists`, `events`, `studios` e `publications`. Per provarla usa un progetto Supabase di test con schema, utente e policy di accesso configurati e imposta URL e chiave anonima del progetto nel tuo `.env`. Gli inserimenti admin sono indipendenti dai dati esposti nella demo pubblica.

### Comandi disponibili

| Comando | Uso |
| --- | --- |
| `npm run dev` | Avvio del server di sviluppo |
| `npm run check` | Controllo dei tipi con `svelte-check` |
| `npm run build` | Build client e server |
| `npm run preview` | Anteprima locale dopo la build |
| `npm run storybook` | Avvio di Storybook |
| `npm run build-storybook` | Build statica di Storybook |

## Struttura e deploy

L’app usa SvelteKit 2, Svelte 5, TypeScript, Vite e Tailwind CSS. `discografica-romana/src/routes/` contiene pagine e layout, `src/lib/demo/` raccoglie dati e componenti pubblici riutilizzabili e `static/` contiene immagini, font e video. Il client Supabase lato server e la gestione della sessione sono in `src/hooks.server.ts`.

La build usa `@sveltejs/adapter-auto`. Lo staging richiede un ambiente che supporti il rendering lato server di SvelteKit, un adapter compatibile e le due variabili `PUBLIC_SUPABASE_*`.

## Crediti

Il video di copertina (`static/video/1920x1080_orange2.mp4`) e la sua immagine di anteprima sono stati realizzati da **Jacopo Mancini**, membro di Discografica Romana. Tutti i diritti appartengono a Discografica Romana e i contenuti **non possono essere utilizzati**, copiati, modificati o distribuiti da altri senza autorizzazione scritta. I canali ufficiali di Jacopo sono Instagram [@jacopomancini_ar](https://www.instagram.com/jacopomancini_ar/) e [replayfilmaker.com](https://replayfilmaker.com).

## Logo e marchio

Il nome, il logo e l'identità visiva di **Discografica Romana** sono di proprietà esclusiva dell'etichetta e **non possono essere utilizzati**, copiati, modificati o distribuiti, in tutto o in parte, senza autorizzazione scritta. Questo vale anche per i fork e per i progetti derivati di questo repository: se riutilizzi il codice, rimuovi il logo (`static/images/logo.png`, favicon) e ogni riferimento al marchio.

## Licenza

Tutti i diritti riservati © Discografica Romana. Il repository è consultabile, ma loghi, immagini, font e contenuti non sono riutilizzabili senza autorizzazione.
