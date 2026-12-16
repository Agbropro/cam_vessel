# HO Camera Hub

Cam Vessel is a TypeScript frontend for finding cameras and using their streams in research projects. Open [HO Camera Hub on the LAN](http://192.168.98.6:5173/).

- **Viewer** lets you search by camera name or ID and watch one live WebRTC feed. The browser remembers your latest search across reloads.
- **Stream URLs** lists the camera name and ID, the WebRTC player URL for browser viewing, and the RTSP URL for inference tools. It uses the URLs returned by FastAPI.
- **Admin** is restricted to authorized staff. **Enable** and **Disable** save a camera setting through FastAPI. **Apply to relay** updates MediaMTX. The session stays in memory when switching pages and clears on sign-out, expiry, or full reload. Camera registration and configuration editing require additional backend endpoints.

## Deploy on Server A

### 1. Select Node.js

Use a Node.js version that matches `package.json`. The system Node 18 on Server A is too old for this version of Vite. If the temporary Node 22 runtime is still available, select it in the shell where you will build:

```sh
cd /mnt/secondary/cam_vessel
export PATH="/tmp/cam-vessel-runtime.4cvoX8/node/bin:$PATH"
node --version
```

The temporary runtime is under `/tmp` and may be removed by the system. If it is missing, select a supported Node version from your user-level installation.

### 2. Configure the API and build

From the checkout, create `.env` if you do not already have one:

```sh
test -f .env || cp .env.example .env
```

On the current LAN, the frontend uses:

```dotenv
VITE_API_BASE_URL=http://192.168.98.6:2500
```

Install dependencies on a fresh checkout and build the static site:

```sh
npm ci
npm run build
```

The build runs TypeScript checks and writes the site to `dist/`. Vite embeds `VITE_API_BASE_URL` in the build, so rebuild after changing the URL or frontend code. The API URL is visible to the browser.

### 3. Register the user service and timer

HO Camera Hub uses a systemd user timer to run daily from 08:00 until 17:00 in Server A's local time. Git contains the [frontend service example](scripts/ho-camera-hub.service.example), [schedule service example](scripts/ho-camera-hub-hours.service.example), and [timer example](scripts/ho-camera-hub-hours.timer.example). The active copies in `scripts/` are Git-ignored.

From the checkout, create any missing local units. This preserves local configuration on an existing deployment:

```sh
for unit in ho-camera-hub.service ho-camera-hub-hours.service ho-camera-hub-hours.timer; do
  test -e "scripts/$unit" || cp "scripts/$unit.example" "scripts/$unit"
done
```

The examples use `/mnt/secondary/cam_vessel`. If the checkout is elsewhere, update the paths in the local units and registration commands. Run the systemd commands as `nicho` without `sudo`.

If upgrading from the earlier setup where the frontend service itself was enabled, run `systemctl --user disable ho-camera-hub.service` to remove that startup entry. Stop any manually started server using port 5173 before enabling the timer.

```sh
systemctl --user link \
  /mnt/secondary/cam_vessel/scripts/ho-camera-hub.service \
  /mnt/secondary/cam_vessel/scripts/ho-camera-hub-hours.service
systemctl --user enable --now /mnt/secondary/cam_vessel/scripts/ho-camera-hub-hours.timer
```

The timer is the unit that starts at boot. Lingering is already enabled for `nicho` on Server A, so the timer can run before you log in and after you disconnect from SSH. Check it with `loginctl show-user "$(id -un)" -p Linger`.

### 4. Verify LAN access

- During scheduled hours, open `http://192.168.98.6:5173/` from your PC. Check the camera list and select a camera to test playback.
- Add the exact frontend origin, such as `http://192.168.98.6:5173`, to FastAPI's `CORS_ORIGINS` and restart FastAPI. A change to the frontend hostname, port, or scheme changes the origin.
- The browser needs network access to FastAPI and the MediaMTX player and WebRTC ports. From your PC, open `http://192.168.98.6:2500/cameras` directly to check API reachability.
- When hosting over HTTPS, serve the API and player over HTTPS as well.

### Status and logs

```sh
# Check the next scheduled start or stop and the frontend status.
systemctl --user list-timers --all ho-camera-hub-hours.timer
systemctl --user status ho-camera-hub.service

# Show recent web server and schedule logs.
journalctl --user -u ho-camera-hub.service -u ho-camera-hub-hours.service -n 50 --no-pager

# Follow web server logs until you press Ctrl+C.
journalctl --user -u ho-camera-hub.service -f
```

The timer stays active outside scheduled hours, when the frontend service is normally inactive. To recheck the schedule immediately, run `systemctl --user start ho-camera-hub-hours.service`. To take the site offline and pause the schedule, run:

```sh
systemctl --user disable --now ho-camera-hub-hours.timer
systemctl --user stop ho-camera-hub.service
```

### Deploy an update

Select the supported Node.js runtime, update the checkout, and run `npm ci` if the lockfile changed. Run `npm run build` whenever the frontend code or `VITE_API_BASE_URL` changes. The static server serves the rebuilt files directly. If a unit example changes, review and apply the changes to your local unit. If you edit the local timer unit, run `systemctl --user daemon-reload` and `systemctl --user restart ho-camera-hub-hours.timer`.

## Run in development

Use the same Node selection and `.env` setup, then run `npm run dev` and open `http://localhost:5173`. If the dev server runs on Server A and your browser is on another machine, use SSH port forwarding or run `npm run dev -- --host 0.0.0.0` to listen on the trusted LAN. Restart Vite after changing `.env`.

## Ports and adapters

`main.tsx` creates the React app and passes in the HTTP adapters. The viewer depends on the `CameraReader` port and the admin screen depends on `AdminPort`. These TypeScript interfaces describe which operations each feature needs. The adapters implement those operations against FastAPI and translate response fields into frontend models.

To trace a camera selection, start with `CameraViewer.tsx`. Its `useCameras` hook calls `CameraReader.listCameras`. The HTTP adapter maps FastAPI's `stream_url` to `streamUrl`, which `CameraPlayer.tsx` uses in the iframe.
