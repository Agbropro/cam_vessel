import type { Camera } from './camera-reader';

export function CameraPlayer({ camera }: { camera: Camera | undefined }) {
  return (
    <section className="panel viewer" aria-labelledby="viewer-title">
      <div className="viewer-header">
        <h2 id="viewer-title">{camera ? camera.name : 'Live view'}</h2>
        {camera && <span className="camera-id">{camera.id}</span>}
      </div>
      <div className="screen">
        {camera ? (
          <iframe
            key={camera.id}
            src={camera.streamUrl}
            title={`WebRTC player for ${camera.name} (${camera.id})`}
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="screen-empty">
            <span className="empty-icon" aria-hidden="true"><span className="camera-icon" /></span>
            <p>Select a camera to start viewing.</p>
          </div>
        )}
      </div>
    </section>
  );
}
