import { useState } from 'react';
import type { AdminPort } from './features/camera-admin/admin-port';
import type { CameraReader } from './features/camera-viewer/camera-reader';
import { CameraAdmin } from './features/camera-admin/CameraAdmin';
import { useAdminSession } from './features/camera-admin/useAdminSession';
import { CameraEndpoints } from './features/camera-viewer/CameraEndpoints';
import { CameraViewer } from './features/camera-viewer/CameraViewer';

export function App({ cameraReader, admin }: { cameraReader: CameraReader; admin: AdminPort }) {
  const [page, setPage] = useState<'viewer' | 'endpoints' | 'admin'>('viewer');
  const adminSession = useAdminSession();

  return (
    <>
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true"><span className="camera-icon" /></div>
        <h1>Cam Vessel</h1>
        <nav className="topbar-nav" aria-label="Workspace">
          <button type="button" aria-pressed={page === 'viewer'} onClick={() => setPage('viewer')}>Viewer</button>
          <button type="button" aria-pressed={page === 'endpoints'} onClick={() => setPage('endpoints')}>Stream URLs</button>
          <button type="button" aria-pressed={page === 'admin'} onClick={() => setPage('admin')}>Admin</button>
        </nav>
      </header>
      {page === 'viewer' && <CameraViewer reader={cameraReader} />}
      {page === 'endpoints' && <CameraEndpoints reader={cameraReader} />}
      {page === 'admin' && <CameraAdmin admin={admin} {...adminSession} />}
    </>
  );
}
