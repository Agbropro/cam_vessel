import { useState } from 'react';
import type { CameraList } from './useCameras';

interface CameraDirectoryProps {
  list: CameraList;
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onRetry: () => void;
}

export function CameraDirectory({ list, selectedId, onSelect, onRetry }: CameraDirectoryProps) {
  const [query, setQuery] = useState('');
  const cameras = list.status === 'ready' ? list.cameras : [];
  const search = query.trim().toLowerCase();
  const matches = cameras.filter((camera) =>
    camera.name.toLowerCase().includes(search) || camera.id.toLowerCase().includes(search),
  );

  return (
    <section className="panel directory" aria-labelledby="cameras-title">
      <div className="directory-header">
        <div className="section-heading">
          <h2 id="cameras-title">Cameras</h2>
          {list.status === 'ready' && <span className="count">{cameras.length}</span>}
        </div>
        {cameras.length > 0 && (
          <input
            type="search"
            aria-label="Filter cameras by name or ID"
            placeholder="Search by name or ID"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        )}
      </div>

      {list.status === 'loading' && <p className="list-message" role="status">Loading cameras…</p>}
      {list.status === 'error' && (
        <div className="list-message">
          <p role="alert">{list.message}</p>
          <button className="retry" onClick={onRetry}>Retry</button>
        </div>
      )}
      {list.status === 'ready' && matches.length === 0 && (
        <p className="list-message" role="status">
          {cameras.length === 0 ? 'No cameras are available.' : 'No cameras match your search.'}
        </p>
      )}
      {matches.length > 0 && (
        <ul className="camera-list">
          {matches.map((camera) => (
            <li key={camera.id}>
              <button
                className="camera-button"
                aria-pressed={camera.id === selectedId}
                onClick={() => onSelect(camera.id)}
              >
                <span className="camera-tile" aria-hidden="true"><span className="camera-icon" /></span>
                <span className="camera-text">
                  <span className="camera-name">{camera.name}</span>
                  <span className="camera-id">{camera.id}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
