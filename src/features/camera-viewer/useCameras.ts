import { useEffect, useState } from 'react';
import type { Camera, CameraReader } from './camera-reader';

export type CameraList =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; cameras: Camera[] };

export function useCameras(reader: CameraReader) {
  const [list, setList] = useState<CameraList>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCameras() {
      try {
        const cameras = await reader.listCameras(controller.signal);
        if (!controller.signal.aborted) {
          setList({ status: 'ready', cameras });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          const message = error instanceof TypeError
            ? 'Could not reach the camera API.'
            : 'Could not load the camera list.';
          setList({ status: 'error', message });
        }
      }
    }

    void loadCameras();
    return () => controller.abort();
  }, [attempt, reader]);

  function retry() {
    setList({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }

  return { list, retry };
}
