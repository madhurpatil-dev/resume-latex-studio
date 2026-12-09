# Resume LaTeX Studio

A standalone, static Angular application for entering resume details, editing the generated LaTeX, and compiling a PDF locally in the browser.

## Run locally

Use Node.js 26.15.0 or later.

```sh
npm install
npm start
```

Open `http://localhost:4200/`.

## Build and tests

```sh
npm run build
npm test
```

The static site is written to `dist/resume-latex-studio/` and can be deployed to Netlify or another static host. The included `_redirects` and `_headers` files configure SPA fallback and cache/MIME headers on Netlify.

## Privacy and offline use

Resume data is autosaved in this browser's `localStorage`; no resume content is sent to a server. Compilation runs in a Web Worker using the self-hosted Tectonic WebAssembly engine. The engine WASM and compressed TeX bundle are copied from `glyphtex-engine` into the static build and total about 20 MB. The service worker caches these files after the first compile, allowing later use offline while the browser retains the cache.

The template relies on `article`, `geometry`, `hyperref`, and `enumitem`, included in the bundled TeX files. Other LaTeX packages are not guaranteed. The code creates an original Jake's Resume-inspired, single-column layout; it does not load an external resume template.

The `glyphtex-engine` WASM bindings are MIT-licensed. Tectonic and the bundled TeX files retain their own licenses; review the package and distribution notices before redistributing a built copy.
