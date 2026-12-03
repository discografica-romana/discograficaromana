# Deploy di Discografica Romana

## Ambienti e branch

| Branch | Ruolo |
| --- | --- |
| `main` | Sviluppo del sito SvelteKit. I comandi standard usano l'adapter automatico e la configurazione Supabase locale per le funzionalità che la richiedono. |
| `staging` | Branch da creare manualmente dopo l'approvazione. Raccoglie le revisioni approvate per il collaudo dei form e per il deploy manuale sul Worker dedicato. |
| `landing-page` | Sorgenti della landing pubblica. Il workflow esistente su questo branch compila la landing al push e pubblica il risultato su `gh-pages`. |
| `gh-pages` | Output pubblicato da GitHub Pages per [discograficaromana.it](https://discograficaromana.it). |

Il sito pubblico e lo staging usano ambienti distinti. I comandi di questo documento si eseguono dalla cartella `discografica-romana/` della revisione approvata. Servono Node.js 22.12 o successivo, npm e i permessi di modifica sul Worker esistente per il deploy. In PowerShell, usare `npm.cmd` se l'esecuzione di `npm.ps1` è bloccata.

## Configurazione Cloudflare

Il Worker esistente `discografica-romana-staging` usa l'[hostname workers.dev dedicato](https://discografica-romana-staging.markfender19844.workers.dev). La configurazione è in `src/staging/wrangler.jsonc` e usa la data di compatibilità `2026-12-02`. `ASSETS` è il binding tecnico richiesto dall'adapter per servire i file della build. Lo staging funziona senza variabili, segreti o altri binding, domini personalizzati e route.

La build include Contatti, i dieci percorsi, i riepiloghi e il completamento simulato. `/` rinvia a `/contact`. Le altre pagine e l'hook Supabase sono esclusi dalla build. Le risposte HTML e gli asset espongono `X-Robots-Tag: noindex`, `robots.txt` vieta la scansione e la build è priva di sitemap. La configurazione disattiva le Version URL, l'osservabilità del Worker e la telemetria di Wrangler. Cloudflare Access è la protezione del sito ed è gestita dall'amministratore dell'account.

## Build e collaudo locale

```sh
npm ci --include=dev
npm run check
npm run build
npm run build:staging
npm run staging:dry-run
npm run staging:dev
```

`npm run build` verifica il sito completo con il normale setup locale, che richiede `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`. La build di staging usa una radice separata e scrive l'artefatto in `src/staging/.svelte-kit/`. `npm run staging:dry-run` verifica il pacchetto del Worker senza caricarlo. `npm run staging:dev` avvia il runtime Workers locale su `http://127.0.0.1:8787`.

Se Chromium non è installato, eseguire `npm exec -- playwright install chromium`. Con il Worker locale avviato, lanciare il test da un secondo terminale.

```sh
node --test tests/staging.test.mjs
```

Per la suite Contatti del sito completo, avviare l'anteprima Vite della build standard sulla porta 4178 e lanciare il test da un altro terminale.

```sh
npm run preview -- --host 127.0.0.1 --port 4178 --strictPort
node --test tests/contact.test.mjs
```

Collaudare a circa 1440 e 390 px, anche da tastiera. Verificare che il selettore e i dieci accessi diretti siano utilizzabili, che il focus resti visibile, che il riepilogo sia correggibile e che i pulsanti finali azzerino la richiesta. In rete devono comparire solo richieste di navigazione e asset locali senza valori compilati. Il completamento è una simulazione riservata a tester informati prima dell'accesso.

## Primo deploy manuale

1. Aprire **Workers & Pages → discografica-romana-staging → Settings → Domains & Routes** nell'account corretto. Verificare che l'hostname principale `workers.dev` abbia Cloudflare Access attivo, che le Version URL siano disattivate e che il Worker sia privo di domini e route aggiuntivi. Verificare anche la sezione **Previews** del solo Worker e l'assenza di anteprime attive o integrazioni Git già abilitate. In caso di discrepanza, farla risolvere dall'amministratore prima del deploy.
2. Collaudare Access sull'hostname esistente con una sessione anonima, un'email autorizzata e una non autorizzata. La sessione anonima deve incontrare la richiesta di autenticazione, l'email autorizzata deve poter entrare e quella non autorizzata deve essere respinta. Fare il controllo sull'hostname principale del Worker, includendo l'accesso diretto a `/contact`.
3. Dalla cartella dell'app, autenticarsi personalmente con Wrangler nel browser. In PowerShell, impostare l'ID dell'account verificato in dashboard per questa sessione e verificare che lo storico appartenga al Worker indicato.

```powershell
npm exec -- wrangler login
npm exec -- wrangler whoami
$env:CLOUDFLARE_ACCOUNT_ID = '<ID account Cloudflare verificato>'
npm exec -- wrangler deployments list --config src/staging/wrangler.jsonc
```

4. Eseguire build e dry-run dalla revisione approvata. Dopo aver verificato il nome del target, eseguire il deploy sul Worker esistente.

```sh
npm run build:staging
npm run staging:dry-run
npm exec -- wrangler deploy --config src/staging/wrangler.jsonc
```

5. Prima di condividere l'URL, ricollaudare Access anche su un asset di `/_app/immutable/` e su `/robots.txt`. Da una sessione autorizzata verificare il redirect verso Contatti, il valore `noindex` nelle risposte dell'app e degli asset, `Disallow: /`, l'assenza della sitemap e le risposte `404` sugli URL esclusi, tra cui `/login`, `/register`, `/admin`, `/auth/callback` e `/api/contact`. In dashboard confermare che Version URL e Previews restino disattivate. Informare i tester della natura simulata delle richieste al di fuori dell'interfaccia.

[Cloudflare Access per workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) · [Version URL](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/)

## Aggiornamento e rollback

Per aggiornare il Worker, ripetere build, verifiche e deploy manuale dalla revisione approvata di `staging`. Annotare l'ID della versione attiva prima di pubblicare una modifica. Per ripristinare una versione di staging già verificata, selezionarla in **Deployments** oppure indicarne l'ID a Wrangler. Dopo il rollback, ripetere i controlli su Access, Contatti e Version URL. Se manca una versione precedente di staging verificata, concordare con l'amministratore la procedura di ripristino prima di condividere l'URL.

```sh
npm exec -- wrangler deployments list --config src/staging/wrangler.jsonc
npm exec -- wrangler rollback <VERSION_ID> --config src/staging/wrangler.jsonc
```

[Rollback di un Worker](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

## Integrazione GitHub futura

Dopo un'approvazione separata, valutare un workflow dedicato con trigger sul solo branch `staging` e ambiente GitHub protetto. L'eventuale token di automazione andrà custodito nei segreti dell'ambiente GitHub con i permessi minimi disponibili. La pipeline dovrà usare lo stesso file Wrangler e lo stesso Worker, eseguire build, test e dry-run prima del deploy ed evitare job sulle pull request che pubblichino URL aggiuntivi. Il workflow GitHub Pages resta sul branch `landing-page`.
