# AIO Force

A compact, always-on-top Tauri search panel for notes, links, and tasks. Results filter as you type and are stored locally in the browser's `localStorage`; no data is sent to a server.

## Run

```sh
npm install
npm run dev
```

For the native floating window, install the [Rust toolchain](https://www.rust-lang.org/tools/install) and the [Windows Tauri prerequisites](https://tauri.app/start/prerequisites/), then run:

```sh
npm run tauri:dev
```

Use `npm run build` for a frontend production build, `npm run tauri:build` for a native bundle, and `npm run lint` for ESLint.

## Backend environment

Frontend backend settings are kept in the Vite environment files so switching between development and production does not require source code edits:

- `.env.development` points the frontend at the local backend on port 5050 through the Vite `/api` proxy.
- `.env.production` sets the production backend URL. Replace `YOUR-SERVER-NAME` with the backend machine's domain DNS name before running `npm run build` or `npm run tauri:build`.

Vite automatically loads `.env.development` for `npm run dev` and `.env.production` for production builds. If a browser hosted at a different origin calls the backend directly, add that frontend origin to the backend's `SearchBackend__CorsOrigins` setting.

## Local data

The starter index is saved under `nook-search.items.v1` in `localStorage`. Each record has an `id`, `title`, `detail`, `category`, `source`, `updated`, and `tags` field. Replace the starter records in `src/App.tsx` or seed that key with your own records.

## Reading

https://chatgpt.com/share/6b2e7e8c-62f4-83ea-8338-dd431b48c448
https://www.mediafire.com/folder/bnc17jhgoji95/GTM+Tips

https://chatgpt.com/s/t_6b328c0b12748191a99e1828058d6a1b
