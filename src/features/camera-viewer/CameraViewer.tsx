import { useState } from 'react';
import { CameraDirectory } from './CameraDirectory';
import { CameraPlayer } from './CameraPlayer';
import { useCameras } from './useCameras';
import './camera-viewer.css';

export function CameraViewer() {
  const { list, retry } = useCameras();
  const [selectedId, setSelectedId] = useState<string>();
  const selectedCamera = list.status === 'ready'
    ? list.cameras.find((camera) => camera.id === selectedId)
    : undefined;

  return (
    <main className="workspace">
      <CameraDirectory
        list={list}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onRetry={retry}
      />
      <CameraPlayer camera={selectedCamera} />
    </main>
  );
}
