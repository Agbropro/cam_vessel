import { useEffect, useState } from 'react';
import { getCameras, type Camera } from './camera-api';

export type CameraList =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; cameras: Camera[] };

export function useCameras() {
  const [list, setList] = useState<CameraList>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCameras() {
      try {
        const cameras = await getCameras(controller.signal);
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
  }, [attempt]);

  function retry() {
    setList({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }

  return { list, retry };
}
