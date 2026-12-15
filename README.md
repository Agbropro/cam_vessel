# HO Camera Hub

Cam Vessel is a TypeScript frontend for finding cameras and using their streams in research projects. Open [HO Camera Hub on the LAN](http://192.168.98.6:5173/).

- **Viewer** lets you search by camera name or ID and watch one live WebRTC feed. The browser remembers your latest search across reloads.
- **Stream URLs** lists the camera name and ID, the WebRTC player URL for browser viewing, and the RTSP URL for inference tools. It uses the URLs returned by FastAPI.
- **Admin** is restricted to authorized staff. **Enable** and **Disable** save a camera setting through FastAPI. **Apply to relay** updates MediaMTX. The session stays in memory when switching pages and clears on sign-out, expiry, or full reload. Camera registration and configuration editing require additional backend endpoints.

## Build and serve on Server A

Use a Node.js version that matches `package.json`. The system Node 18 on Server A is too old for this version of Vite. If the temporary Node 22 runtime is still available, select it in the shell where you will build:

```sh
cd /mnt/secondary/cam_vessel
export PATH="/tmp/cam-vessel-runtime.4cvoX8/node/bin:$PATH"
node --version
```

The temporary runtime is under `/tmp` and may be removed by the system. If it is missing, select a supported Node version from your user-level installation.

If `.env` is missing, copy `.env.example` to `.env`. On the current LAN, the frontend uses:

```dotenv
VITE_API_BASE_URL=http://192.168.98.6:2500
```

Install dependencies on a fresh checkout and build the static site:

```sh
npm ci
npm run build
```

The build runs TypeScript checks and writes the site to `dist/`. Vite embeds `VITE_API_BASE_URL` in the build, so rebuild after changing the URL or frontend code. The API URL is visible to the browser.

If Vite is running on port 5173, stop it with `Ctrl+C` in its terminal. For a quick LAN run, serve the built files from the project directory:

```sh
python3 -m http.server 5173 --bind 0.0.0.0 --directory dist
```

Open `http://192.168.98.6:5173/` from your PC. The Python server runs in the foreground and serves the site without npm or Node.

### Run as a service on the LAN

Build `dist/` first. On Server A, create `/etc/systemd/system/ho-camera-hub.service` with `sudoedit /etc/systemd/system/ho-camera-hub.service` and paste this unit:

```ini
[Unit]
Description=HO Camera Hub static frontend
RequiresMountsFor=/mnt/secondary/cam_vessel/dist

[Service]
Type=exec
User=nicho
WorkingDirectory=/mnt/secondary/cam_vessel/dist
ExecStart=/usr/bin/python3 -m http.server 5173 --bind 0.0.0.0 --directory /mnt/secondary/cam_vessel/dist
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Stop Vite or any manually started server currently using port 5173 before starting the service:

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now ho-camera-hub.service
systemctl status ho-camera-hub.service
```

The service starts on boot and keeps running after you disconnect from SSH. The LAN URL stays `http://192.168.98.6:5173/`. Check service logs with `journalctl -u ho-camera-hub.service -n 50 --no-pager`. After code or API URL changes, rebuild `dist/`. The service reads the updated files directly, so a frontend rebuild needs no service restart.

### Backend and network settings

- Add the exact frontend origin, such as `http://192.168.98.6:5173`, to FastAPI's `CORS_ORIGINS` and restart FastAPI. A change to the frontend hostname, port, or scheme changes the origin.
- The browser needs network access to FastAPI and the MediaMTX player and WebRTC ports. From your PC, open `http://192.168.98.6:2500/cameras` directly to check API reachability.
- When hosting over HTTPS, serve the API and player over HTTPS as well.

## Run in development

Use the same Node selection and `.env` setup, then run `npm run dev` and open `http://localhost:5173`. If the dev server runs on Server A and your browser is on another machine, use SSH port forwarding or run `npm run dev -- --host 0.0.0.0` to listen on the trusted LAN. Restart Vite after changing `.env`.

## Ports and adapters

`main.tsx` creates the React app and passes in the HTTP adapters. The viewer depends on the `CameraReader` port and the admin screen depends on `AdminPort`. These TypeScript interfaces describe which operations each feature needs. The adapters implement those operations against FastAPI and translate response fields into frontend models.

To trace a camera selection, start with `CameraViewer.tsx`. Its `useCameras` hook calls `CameraReader.listCameras`. The HTTP adapter maps FastAPI's `stream_url` to `streamUrl`, which `CameraPlayer.tsx` uses in the iframe.
