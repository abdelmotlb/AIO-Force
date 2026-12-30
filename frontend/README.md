# AIO Force

A Tauri desktop app that opens with a feature launcher. **Search** opens the searchable-sentences panel, while **Textify** reads the latest image from the clipboard and sends it to the OCR service when you press `F7` or `Ctrl+Alt+C`. Selecting a feature reuses the main window and updates its taskbar icon with a feature badge; OCR results continue to appear in the auxiliary result window.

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
