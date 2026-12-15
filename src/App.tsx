import { useState } from 'react';
import type { AdminPort } from './features/camera-admin/admin-port';
import type { CameraReader } from './features/camera-viewer/camera-reader';
import { CameraAdmin } from './features/camera-admin/CameraAdmin';
import { useAdminSession } from './features/camera-admin/useAdminSession';
import { CameraViewer } from './features/camera-viewer/CameraViewer';

export function App({ cameraReader, admin }: { cameraReader: CameraReader; admin: AdminPort }) {
  const [showAdmin, setAdmin] = useState(false);
  const adminSession = useAdminSession();

  return (
    <>
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true"><span className="camera-icon" /></div>
        <h1>Cam Vessel</h1>
        <nav className="topbar-nav" aria-label="Workspace">
          <button type="button" aria-pressed={!showAdmin} onClick={() => setAdmin(false)}>Viewer</button>
          <button type="button" aria-pressed={showAdmin} onClick={() => setAdmin(true)}>Admin</button>
        </nav>
      </header>
      {showAdmin ? <CameraAdmin admin={admin} {...adminSession} /> : <CameraViewer reader={cameraReader} />}
    </>
  );
}
