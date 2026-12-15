# Cam Vessel

TypeScript viewer for the camera inventory and MediaMTX WebRTC streams exposed by `cam_ingestion`.

## Run locally

Use Node.js 20.19+ or 22.12+ as defined in `package.json`.

```sh
npm ci
npm run dev
```

Open `http://localhost:5173`. The default API is `http://192.168.98.6:2500`. To use a different backend, copy `.env.example` to `.env`, set `VITE_API_BASE_URL`, and restart Vite. The value is public and is set at build time for production builds.

FastAPI must allow the exact frontend origin in `CORS_ORIGINS`. The browser also needs network access to the MediaMTX host and WebRTC ports. If hosting over HTTPS, serve the API and player over HTTPS as well.

The camera list comes from `GET /cameras`. Selecting a camera opens its returned `stream_url` in the live view. Open **Admin** to sign in with the backend admin credential and view the full camera inventory, including disabled cameras. The session stays in memory while you switch between Admin and Viewer. It clears on sign-out, expiry, or page reload. The Viewer remembers its latest search in the browser across reloads. The Enable and Disable buttons save each camera setting. Select **Apply to relay** to update MediaMTX. Returning to **Viewer** reloads its camera list.

```sh
npm run build
```

The build runs TypeScript checks and outputs static files to `dist/`.

## Ports and adapters

`main.tsx` creates the React app and passes in the HTTP adapters. The viewer depends on the `CameraReader` port and the admin screen depends on `AdminPort`. These TypeScript interfaces describe which operations each feature needs. The adapters implement those operations against FastAPI and translate response fields into frontend models.

To trace a camera selection, start with `CameraViewer.tsx`. Its `useCameras` hook calls `CameraReader.listCameras`. The HTTP adapter maps FastAPI's `stream_url` to `streamUrl`, which `CameraPlayer.tsx` uses in the iframe.
