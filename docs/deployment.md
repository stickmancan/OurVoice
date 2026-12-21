# Deploying OurVoice

OurVoice has two connected parts. GitHub Pages publishes the dependency-free notebook and its sourced reading material. The separate Community service provides sign-in, a durable database and human review. The first Community deployment is an owner-only pilot; public membership is not open.

The native service is at https://ourvoice-community.stickmancan.chatgpt.site and its complete source is mirrored under `community/`. The notebook's Community navigation links to it. Following that link does not transfer private journal data.

## Run locally

Use Node.js 24, then run these commands from the project folder:

```sh
npm test
npm run dev
```

Open **http://127.0.0.1:4173/**. No dependency installation is needed. The server listens only on the local computer unless an explicit `HOST` is supplied. Set `PORT` to use a different port. Stop the server with Ctrl+C.

To inspect the exact production build:

```sh
npm run build
node scripts/serve.mjs --dist
```

The build copies an explicit list of website files into `dist/`. It excludes development scripts, tests, Git history and working notes. It also creates a separate `OurVoice-preview.html` in the project root, containing the app, styles, icon and original TriMarc PDF when available. That preview is intended for opening directly in a modern browser. A browser may restrict persistent storage for a local file; use the local server or the published site for the most consistent experience.

The standard website has a Content Security Policy that permits its own scripts and styles. The portable preview has a separate policy allowing its embedded data modules and inline styles. It makes no background network requests. Following an external source link opens the publisher's website.

## Publish the repository and website

1. Create a GitHub repository named **OurVoice** in the intended account. Use the desired repository visibility. GitHub Pages availability for a private repository depends on the account's plan; public repositories are supported by GitHub Free.
2. Commit and push the complete project to the repository's `main` branch. Include `.github/workflows/deploy.yml` and the `scripts/` folder. Do not commit personal JSON backups, access tokens or browser data.
3. Open the repository's **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source. This is an owner or administrator setting; a connected code editor may not have permission to change it.
4. Open **Actions → Test and deploy OurVoice** and select **Run workflow**, or push another commit to `main`.
5. The build job runs notebook tests and the community's SQLite-backed permission tests, creates `dist/` and uploads the website artifact. The deployment job publishes the notebook to the `github-pages` environment. Use the resulting deployment URL as the verified live link.

For a normal project repository, the expected address follows `https://ACCOUNT.github.io/OurVoice/`. Treat it as a proposed address until the deployment succeeds and the site opens. All asset paths are relative, and in-app navigation uses hashes, so the app can operate beneath the `/OurVoice/` path.

The included workflow runs on pushes to `main` and manual requests. It grants `contents: read` and `pages: read` for the build, and `pages: write` plus `id-token: write` for deployment. It does not need a personal access token or a third-party hosting account. Repository/environment restrictions can still require approval from an authorised owner.

### What success looks like

- The test and build steps are green.
- The deployment step reports a live URL.
- The live site opens its navigation, the TriMarc controls and the original PDF.
- A saved position survives a reload in the same browser.
- A downloaded personal backup can be restored in another browser through the app's import control.

Code appearing in GitHub does not, by itself, mean that Pages publishing has completed. Check the deployment outcome and the live page.

## Personal-data behaviour

Personal ideas, reception positions, TriMarc beliefs and bookmarks are stored in that browser's `localStorage`. They are not committed to GitHub or collected in a shared service. Different browsers, devices and site addresses have separate storage. Clearing site data removes the local copy. Use the app's JSON export before switching devices or clearing data, and keep that file private: it contains the views you entered.

The app does not claim that the example statements represent members of a real community or that your personal choices measure wider public opinion. Reception of another person's view and the three TriMarc markers describing one's own belief remain separate concepts.

## Deploying the community service

Community runs as a Sites-hosted Cloudflare Worker with D1, using the platform's sign-in. Its source, lockfile, generated schema migrations and tests are under `community/`. See its README and `lib/community/API.md` for the operating model and endpoint contract.

Publishing a GitHub Pages update does not deploy the native service. Use the Sites workflow against the service's source repository and preserved `.openai/hosting.json` identity. That workflow builds and packages the Worker and migrations, saves the source version and publishes it to the existing audience. Keep runtime secrets outside source, especially `OURVOICE_OWNER_EMAIL`.

The current audience is restricted to the owner. The Sites sharing tool requires an explicit audience decision before opening the new service publicly. Do not modify access as a side effect of a source build. The founder can use the private deployment to inspect sign-in, moderation and publication controls first.

Sign-in never grants ordinary members approval automatically. A real introduction and a recorded human membership decision precede contribution rights. Statements, replies and meetup proposals require human review. Individual reception choices join aggregate counts only through an explicit choice; private reasons are not published. The community has no seeded members, posts, votes or events and does not present self-selected responses as representative public opinion.

## Official deployment references

Verified on 21 December 2026:

- [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Configuring a publishing source for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Checkout action releases — version 7](https://github.com/actions/checkout/releases)
- [Setup Node action releases — version 7](https://github.com/actions/setup-node/releases)
- [Configure Pages action releases — version 6](https://github.com/actions/configure-pages/releases)
- [Upload Pages artifact releases — version 5](https://github.com/actions/upload-pages-artifact/releases)
- [Deploy Pages action releases — version 5](https://github.com/actions/deploy-pages/releases)

The workflow uses these supported major tags. GitHub's documentation examples may show older majors; the action release pages establish the versions used here.
