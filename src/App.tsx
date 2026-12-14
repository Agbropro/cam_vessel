import { CameraViewer } from './features/camera-viewer/CameraViewer';

export function App() {
  return (
    <>
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true"><span className="camera-icon" /></div>
        <h1>Cam Vessel</h1>
      </header>
      <CameraViewer />
    </>
  );
}
