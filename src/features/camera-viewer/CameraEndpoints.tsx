import type { CameraReader } from './camera-reader';
import { useCameras } from './useCameras';
import './camera-endpoints.css';

export function CameraEndpoints({ reader }: { reader: CameraReader }) {
  const { list, retry } = useCameras(reader);

  return (
    <main className="endpoints-page">
      <section className="panel endpoints-panel" aria-labelledby="endpoints-title">
        <h2 id="endpoints-title">Camera stream URLs</h2>
        {list.status === 'loading' && <p role="status">Loading cameras…</p>}
        {list.status === 'error' && (
          <div>
            <p role="alert">{list.message}</p>
            <button type="button" className="retry" onClick={retry}>Retry</button>
          </div>
        )}
        {list.status === 'ready' && (
          list.cameras.length === 0 ? <p role="status">No cameras are available.</p> : (
            <table>
              <thead>
                <tr>
                  <th scope="col">Camera</th>
                  <th scope="col">Browser player (WebRTC)</th>
                  <th scope="col">Inference (RTSP)</th>
                </tr>
              </thead>
              <tbody>
                {list.cameras.map((camera) => (
                  <tr key={camera.id}>
                    <th scope="row">{camera.name}<small>{camera.id}</small></th>
                    <td><code>{camera.streamUrl}</code></td>
                    <td><code>{camera.rtspUrl}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </section>
    </main>
  );
}
