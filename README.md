# Morning Press

A printable personal newspaper and editorial studio based on the Gemini prototype. The sample includes four US Letter pages, edition preferences, a print inspector, and puzzles.

## Run locally

Use Node.js 20 or newer.

```sh
npm install
npm run dev
```

Create the production bundle with `npm run build` and preview it with `npm run preview`.

## Deploy

Import the repository into Vercel using the Vite preset. The build command is `npm run build` and the output directory is `dist`.

The prototype uses fixture data and simulated integrations. OAuth, external providers, subscription billing, and scheduled delivery need a server implementation before they can be used with real accounts. Sample stories and quotes illustrate the page layout.
