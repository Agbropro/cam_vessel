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

The camera list comes from `GET /cameras`. Selecting a camera opens its returned `stream_url` in the live view. Camera administration depends on the backend's planned admin inventory and update endpoints.

```sh
npm run build
```

The build runs TypeScript checks and outputs static files to `dist/`.
