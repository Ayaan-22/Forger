# React + Vite

This is the Forger Chat frontend. The sections below describe the Vite tooling used by the app.

## Forger Chat setup

From `client/`, run `npm ci`, then `npm run dev`. Set `VITE_API_URL=http://localhost:5001` in `.env.local` for local development. Start the server separately using the [root setup guide](../README.md).

Use `npm run lint` for ESLint, `npm run build` for the production bundle and `npm run preview` to preview that bundle.

For Vercel, select `client` as the root, `dist` as the output directory and set `VITE_API_URL` to the public Render origin before building. The server must allow the Vercel origin through `CLIENT_URL`. Keep secrets on the server.

The app uses `@vercel/analytics/react` for page views. Enable Web Analytics in Vercel and redeploy to collect data.

## Client structure

- `src/pages/` contains login, signup, home, profile and settings views.
- `src/components/` contains the navigation, contact list, chat interface and loading skeletons.
- `src/store/` holds authentication, conversation and theme state.
- `src/lib/axios.js` configures the API base URL and credentialed requests. Socket.IO uses the same backend origin.
- `src/main.jsx` mounts the router and Web Analytics component.

## Environment and troubleshooting

`VITE_API_URL` is a build-time public URL. Use the backend origin without `/api`. Changing it in Vercel requires a new deployment. Without this variable, development uses `http://localhost:5001`. The production build uses the same origin if it is unset.

`VITE_SITE_URL` is an optional build-time public origin (for example `https://your-site-domain.com`) used to generate canonical links, Open Graph URLs, `robots.txt` sitemap references, and `sitemap.xml`. On Vercel, `VERCEL_PROJECT_PRODUCTION_URL` is used automatically when `VITE_SITE_URL` is unset.

If the app cannot sign in, check the backend health endpoint, the deployed API URL and the server's `CLIENT_URL`. Browsers may block cross-site cookies. If a direct link returns 404, confirm the Vercel project root includes `vercel.json`.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
