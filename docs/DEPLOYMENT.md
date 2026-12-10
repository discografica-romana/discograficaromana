# Deploy di Discografica Romana

## Ambienti e branch

| Branch | Ruolo |
| --- | --- |
| `main` | Sviluppo del sito SvelteKit. I comandi standard usano l'adapter automatico e la configurazione Supabase locale per le funzionalità che la richiedono. |
| `staging` | Branch esistente per il collaudo interno e il deploy manuale sul Worker dedicato. Si aggiorna alla revisione approvata con fast-forward. |
| `landing-page` | Sorgenti della landing pubblica. Il workflow esistente su questo branch compila la landing al push e pubblica il risultato su `gh-pages`. |
| `gh-pages` | Output pubblicato da GitHub Pages per [discograficaromana.it](https://discograficaromana.it). |

Il sito pubblico e lo staging usano ambienti distinti. I comandi di questo documento si eseguono dalla cartella `discografica-romana/` della revisione approvata. Servono Node.js 22.12 o successivo, npm e i permessi di modifica sul Worker esistente per il deploy. In PowerShell, usare `npm.cmd` se l'esecuzione di `npm.ps1` è bloccata.

## Perimetro dello staging v02

Lo staging serve alla revisione interna del team e alla consulenza con Xonex. La build locale riprende la navigazione, il footer e i contenuti dell'applicazione corrente. L'inventario comprende 30 destinazioni con risposta `200`, escluse le varianti con parametri dei form.

| Destinazioni | Percorsi |
| --- | --- |
| Nove pagine principali | Home `/`, La discografica `/about`, Artisti `/artists`, Produzioni `/services`, Residenze `/residencies`, Spazi `/studios`, Magazine `/magazine`, Eventi `/events` e Contatti `/contact` |
| Sei approfondimenti sotto `/services/` | `project-development`, `produzione-musicale`, `vinile`, `foto-video-live-session`, `distribuzione-uscita`, `eventi-progetti-culturali` |
| Sette profili sotto `/artists/` | `marco-russo`, `neel`, `numa-e-i-numeri-a-caso`, `quattordici`, `yuman`, `ospite-a`, `collaborazione-a` |
| Quattro dettagli sotto `/magazine/` | `memoriter`, `artisti-resident`, `residenze`, `dentro-gli-spazi` |
| Quattro dettagli sotto `/events/` | `ctrl-z-tempo-sotterraneo-ritmo-umano`, `punto-critico-quattordici-castelletto-art-fest`, `discografica-romana`, `arrakis` |

Gli otto URL dimostrativi ritirati rispondono con `301` verso il rispettivo indice. L'elenco è in [EDITORIAL.md](EDITORIAL.md).

Home e Spazi includono lo Studio video, grafica e web e l'Area tecnica multifunzione. Le pagine pertinenti descrivono la collaborazione tra Replay Filmmaker, Jacopo Mancini e Micol Salomone, che contribuisce con il design UI/UX per siti e applicazioni. MZK Lab compare come etichetta discografica e per le attività di produzione discografica ed editoria musicale. Falegnameria e scenografia compaiono come competenze produttive con Cristian Buccioli e Luca Giordano come referenti. Il laboratorio fisico, i suoi link e ingombri e le relative informazioni interne sono esclusi.

Contatti, Residenze e i sei approfondimenti di Produzioni condividono l'esperienza di [PUBLIC_FORMS.md](PUBLIC_FORMS.md), con autovalutazione, attività facoltative e moduli specialistici. I recapiti sono accessibili anche con «Preferisco parlarne direttamente» o aprendo la sezione senza rispondere all'autovalutazione. Le risposte vivono nella memoria della pagina, la bozza è protetta dalla conferma di abbandono e la schermata finale dichiara che la richiesta non è stata inviata. I dieci brief di [FORMS.md](FORMS.md), compreso il loro testo di completamento, sono esclusi dai bundle pubblici e si collaudano con il runner locale isolato.

`src/staging/prepare.mjs` prepara le route elencate esplicitamente come riferimenti ai moduli pubblici e seleziona gli asset statici necessari. SvelteKit compila questa radice con l'hook dedicato di staging. Autenticazione, registrazione, backoffice, API private, Supabase, analytics, documenti interni e asset non selezionati restano fuori dall'artefatto. Il Worker serve richieste `GET` e `HEAD` e restituisce `405` per gli altri metodi. La build è priva di Formspree, upload, invii e persistenza delle risposte.

## Configurazione Cloudflare

Il Worker esistente `discografica-romana-staging` usa l'[hostname workers.dev dedicato](https://discografica-romana-staging.markfender19844.workers.dev). La configurazione è in `src/staging/wrangler.jsonc` e usa la data di compatibilità `2026-12-02`. `ASSETS` è il binding tecnico richiesto dall'adapter per servire i file della build. Lo staging funziona senza variabili, segreti o altri binding, domini personalizzati e route.

Le risposte dell'app e degli asset espongono `X-Robots-Tag: noindex`, `robots.txt` vieta la scansione e la build è priva di sitemap. L'hook imposta `Cache-Control: no-store` per le risposte dell'app. La configurazione disattiva le Version URL, l'osservabilità del Worker e la telemetria di Wrangler. Cloudflare Access protegge il sito ed è gestito dall'amministratore dell'account.

## Build e collaudo locale

```powershell
npm.cmd ci --include=dev
npm.cmd run check
npm.cmd run build
npm.cmd run build:staging
npm.cmd run staging:dry-run
npm.cmd run staging:dev
```

`npm run build` verifica il sito completo con il normale setup locale, che richiede `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`. La build di staging usa una radice separata, non carica il file Vite `.env` dell'app e scrive l'artefatto in `src/staging/.svelte-kit/`. Verificare che il dry run individui solo `discografica-romana-staging` in configurazione e riporti soltanto il binding `ASSETS`. `npm run staging:dev` avvia il runtime Workers locale su `http://127.0.0.1:8787`.

Se Chromium non è installato, eseguire `npm.cmd exec -- playwright install chromium`. Con il Worker locale avviato, lanciare le suite da un secondo terminale, sempre dalla cartella dell'applicazione.

```powershell
$env:CONTACT_TEST_URL = 'http://127.0.0.1:8787'
$env:ABOUT_TEST_URL = $env:CONTACT_TEST_URL
$env:SPACES_TEST_URL = $env:CONTACT_TEST_URL
node --test --experimental-strip-types tests/staging.test.mjs tests/public-form-browser.test.mjs tests/public-forms.test.mjs tests/about.test.mjs tests/spaces.test.mjs tests/magazine.test.mjs tests/events.test.mjs
Remove-Item Env:CONTACT_TEST_URL, Env:ABOUT_TEST_URL, Env:SPACES_TEST_URL
git diff --check
```

Per la suite Contatti del sito completo, avviare l'anteprima Vite della build standard sulla porta 4178 e lanciare i test da un altro terminale. La suite del registro copre i moduli pubblici e quella dello schema controlla il catalogo operativo.

```powershell
npm.cmd run preview -- --host 127.0.0.1 --port 4178 --strictPort
node --test --experimental-strip-types tests/public-form-browser.test.mjs tests/public-forms.test.mjs tests/operational-schema.test.mjs
```

Per l'isolamento dei brief, arrestare i server locali e generare entrambe le build con mappe. Rigenerare la build di staging senza mappe dopo il controllo, prima del dry run finale. La suite storica monta le fixture della revisione `9aa7a54` in un ambiente temporaneo su localhost.

```powershell
npm.cmd run build -- --sourcemap
npm.cmd run build:staging -- --sourcemap
node --test tests/public-form-build.test.mjs
node tests/run-operational-tests.mjs
npm.cmd run build:staging
npm.cmd run staging:dry-run
```

Le suite verificano bundle e binding, route pubbliche, ricaricamento e ancore, menu e footer, asset, accordioni, directory e profili, Spazi e flussi dei form a 1440 e 390 px. Verificare al collaudo la modale anche risalendo fino al menu con il form fuori dal viewport. In rete devono comparire solo richieste di navigazione e asset locali senza valori compilati.

Le suite Magazine ed Eventi usano il Worker locale sulla porta 8787 come impostazione predefinita. Il test Eventi importa il modulo TypeScript del calendario tramite `--experimental-strip-types`. Il loader pubblico `events/+layout.server.ts` condivide con il browser la data di riferimento usata nel rendering. I test verificano i filtri editoriali e le associazioni a più realtà, le anteprime in Home, i dettagli privi di metadati editoriali da assegnare e i redirect dei contenuti ritirati.

## Allineamento del branch staging

Eseguire dopo approvazione e commit della revisione v02 su `main`, dalla radice della repository. Impostare lo SHA esatto del commit approvato. Verificare in `git status --short --branch` che le modifiche locali siano al sicuro prima di cambiare branch. `git merge-base --is-ancestor` deve restituire `0` in entrambi i controlli. Altrimenti fermarsi e far esaminare la storia. Anche un errore di fetch, di cambio branch o di fast-forward interrompe la procedura.

```powershell
git status --short --branch
git fetch origin
if ($LASTEXITCODE -ne 0) { throw 'Fetch di origin non riuscito' }
$revisioneStaging = '<SHA approvato per staging v02>'
git merge-base --is-ancestor origin/staging $revisioneStaging
if ($LASTEXITCODE -ne 0) { throw 'origin/staging non è un antenato della revisione approvata' }
git merge-base --is-ancestor staging $revisioneStaging
if ($LASTEXITCODE -ne 0) { throw 'staging locale non è un antenato della revisione approvata' }
git switch staging
if ($LASTEXITCODE -ne 0) { throw 'Cambio branch non riuscito' }
git merge --ff-only $revisioneStaging
if ($LASTEXITCODE -ne 0) { throw 'Fast-forward non riuscito' }
git log -1 --oneline
```

Per aggiornare anche il branch remoto dopo autorizzazione, usare `git push origin staging` dalla revisione allineata. Il deploy Cloudflare resta manuale.

## Aggiornamento manuale del Worker esistente

1. Aprire **Workers & Pages → discografica-romana-staging → Settings → Domains & Routes** nell'account corretto. Verificare che l'hostname principale `workers.dev` abbia Cloudflare Access attivo, che le Version URL siano disattivate e che il Worker sia privo di domini e route aggiuntivi. Verificare anche la sezione **Previews** del solo Worker, l'assenza di anteprime attive o integrazioni Git e che l'unico binding sia `ASSETS`, senza variabili o segreti. In caso di discrepanza, farla risolvere dall'amministratore prima del deploy.
2. Collaudare Access sull'hostname esistente con una sessione anonima, un'email autorizzata e una non autorizzata. La sessione anonima deve incontrare la richiesta di autenticazione, l'email autorizzata deve poter entrare e quella non autorizzata deve essere respinta. Fare il controllo sull'hostname principale del Worker, includendo l'accesso diretto a `/contact`.
3. Dalla cartella dell'app, autenticarsi personalmente con Wrangler nel browser. In PowerShell, impostare l'ID dell'account verificato in dashboard per questa sessione e verificare che lo storico appartenga al Worker indicato.

```powershell
npm.cmd exec -- wrangler login
npm.cmd exec -- wrangler whoami
$env:CLOUDFLARE_ACCOUNT_ID = '<ID account Cloudflare verificato>'
npm.cmd exec -- wrangler deployments list --config src/staging/wrangler.jsonc
```

4. Annotare l'ID della versione attiva prima di aggiornare. Dalla cartella `discografica-romana/` della revisione approvata, ripetere build e dry run. A collaudo superato e con il target confermato, eseguire il deploy sul Worker esistente.

```powershell
npm.cmd run build:staging
if ($LASTEXITCODE -ne 0) { throw 'Build staging non riuscita' }
npm.cmd run staging:dry-run
if ($LASTEXITCODE -ne 0) { throw 'Dry run non riuscito' }
npm.cmd exec -- wrangler deploy --config src/staging/wrangler.jsonc
```

## Collaudo dopo il deploy

- Ripetere i controlli Cloudflare Access con sessione anonima, email autorizzata e non autorizzata. Provare `/`, `/contact`, una route di dettaglio, `/robots.txt` e un asset di `/_app/immutable/` sull'hostname principale. In dashboard confermare binding, Version URL e Previews.
- Da una sessione autorizzata verificare Home su `/` con `200`, `X-Robots-Tag: noindex` su pagine e asset, `Disallow: /` in `/robots.txt`, assenza della sitemap e risposte `404` per `/login`, `/register`, `/admin`, `/auth/callback` e `/api/contact`.
- A 1440 e 390 px percorrere menu e footer, aprire dettagli e profili anche da URL diretto con ricaricamento, provare gli accordion di Produzioni e i collegamenti di Spazi. Provare una preselezione, l'apertura dei recapiti senza autovalutazione, «Preferisco parlarne direttamente» e un form incorporato. Con dati sintetici verificare annullamento e conferma della modale dal menu, simulazione e reset. Controllare in DevTools che le risposte non compaiano nelle richieste o nello storage.
- Dalla Home verificare Memoriter e le anteprime dei due appuntamenti più recenti. Aprire Magazine ed Eventi, verificare i filtri e la presenza di Arrakis sia sotto AFG sia sotto Enisslab, e provare un URL ritirato per ciascun indice.
- Informare i tester della natura simulata delle richieste al di fuori dell'interfaccia. Condividere l'URL solo dopo esito positivo dei controlli, inclusi Access e non indicizzazione.

[Cloudflare Access per workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) · [Version URL](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/)

## Rollback

Per ripristinare la versione precedente già verificata sullo stesso Worker, selezionarla in **Deployments** oppure indicarne l'ID a Wrangler. Dopo il rollback, ripetere i controlli su Access, Contatti, non indicizzazione, binding e Version URL. Verificare le route e gli asset attesi per la versione ripristinata. Se manca una versione precedente verificata, concordare il ripristino con l'amministratore prima di condividere l'URL.

```powershell
npm.cmd exec -- wrangler deployments list --config src/staging/wrangler.jsonc
$versioneStagingPrecedente = '<ID della versione staging verificata>'
npm.cmd exec -- wrangler rollback $versioneStagingPrecedente --config src/staging/wrangler.jsonc
```

[Rollback di un Worker](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

## Integrazione GitHub futura

Dopo un'approvazione separata, valutare un workflow dedicato con trigger sul solo branch `staging` e ambiente GitHub protetto. L'eventuale token di automazione andrà custodito nei segreti dell'ambiente GitHub con i permessi minimi disponibili. La pipeline dovrà usare lo stesso file Wrangler e lo stesso Worker, eseguire build, test e dry-run prima del deploy ed evitare job sulle pull request che pubblichino URL aggiuntivi. Il workflow GitHub Pages resta sul branch `landing-page`.
