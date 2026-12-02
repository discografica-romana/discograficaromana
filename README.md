# Discografica Romana

🇬🇧 English · **[Italiano](README.it.md)**

Discografica Romana is an independent music collective that connects artists, spaces, equipment and expertise, from experimentation through release.

The `main` branch contains the first public SvelteKit demo prepared for review with Xonex. The `landing-page` branch contains the source for the static landing page published at [discograficaromana.it](https://discograficaromana.it).

## Public demo

| Route | Content |
| --- | --- |
| `/` | Collective identity, resident artists, activities, collaborations, magazine, network and events |
| `/about` | Mission, expertise, Muziki Factory as the host venue and organisations in the network |
| `/artists` | Resident artists, residency guests and collaborators, with individual profiles |
| `/residencies` and `/studios` | Residency process, workspaces and a request preview |
| `/services` | Music production, vinyl, photo and video, distribution and events, with detail pages |
| `/magazine` | Category filters and article pages, including Gear and Releases |
| `/events` | Sample proposals and archive entries, with event detail pages |
| `/contact` | Project type selection and a preview of the relevant fields |

Public pages use [typed local data](discografica-romana/src/lib/demo/content.ts) and work without a real database. Sample profiles, articles and events are labelled as demo content. Form previews send no email, make no database writes and store no data. Back-office development, live form integration and the residency configurator are planned for later phases.

## Getting started

Use Node.js 22.12 or later in the Node 22 series and npm. From the repository root, install the locked dependencies.

~~~sh
cd discografica-romana
npm ci
~~~

If you do not already have a `.env` file, copy `.env.example` to `.env` in the app directory. Both variables are required when building the demo. These example values are enough to browse the public pages.

~~~env
PUBLIC_SUPABASE_URL=http://127.0.0.1:43918
PUBLIC_SUPABASE_ANON_KEY=staging-audit-placeholder
~~~

Git ignores `.env`. Start the server with `npm run dev` and open `http://localhost:5173`.

### Login and admin

`/login` uses email and password with Supabase Auth. `/admin` redirects to login when there is no session. The existing dashboard inserts records into the `artists`, `events`, `studios` and `publications` tables. To try it, use a test Supabase project with the schema, a user account and access policies configured. Set the project URL and anonymous key in `.env`. Admin inserts are independent of the content shown in the public demo.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run check` | Check types with `svelte-check` |
| `npm run build` | Build the client and server bundles |
| `npm run preview` | Preview the build locally |
| `npm run storybook` | Start Storybook |
| `npm run build-storybook` | Build Storybook as a static site |

## Structure and deployment

The app uses SvelteKit 2, Svelte 5, TypeScript, Vite and Tailwind CSS. `discografica-romana/src/routes/` contains pages and layouts, `src/lib/demo/` holds reusable public components and data, and `static/` contains images, fonts and video. The server-side Supabase client and session handling are in `src/hooks.server.ts`.

The build uses `@sveltejs/adapter-auto`. Staging requires an environment that supports SvelteKit server-side rendering, a compatible adapter and both `PUBLIC_SUPABASE_*` variables.

## Credits

The cover video (`static/video/1920x1080_orange2.mp4`) and its poster image were created by **Jacopo Mancini**, a member of Discografica Romana. All rights belong to Discografica Romana, and they **may not be used**, copied, modified or distributed by others without written permission. Jacopo's official channels are Instagram [@jacopomancini_ar](https://www.instagram.com/jacopomancini_ar/) and [replayfilmaker.com](https://replayfilmaker.com).

## Logo and trademark

The name, logo and visual identity of **Discografica Romana** are the exclusive property of the label and **may not be used**, copied, modified or distributed, in whole or in part, without written permission. This also applies to forks and derivative projects of this repository: if you reuse the code, remove the logo (`static/images/logo.png`, favicon) and every reference to the brand.

## License

All rights reserved © Discografica Romana. The repository may be browsed, but logos, images, fonts and content may not be reused without permission.
