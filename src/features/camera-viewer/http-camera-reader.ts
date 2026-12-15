import { apiBaseUrl } from '../../api-config';
import type { CameraReader } from './camera-reader';

interface CameraResponse {
  id: string;
  name: string;
  stream_url: string;
  rtsp_url: string;
}

export const httpCameraReader: CameraReader = {
  async listCameras(signal) {
    const response = await fetch(`${apiBaseUrl}/cameras`, { signal });
    if (!response.ok) {
      throw new Error(`Camera API returned HTTP ${response.status}.`);
    }

    const { cameras }: { cameras: CameraResponse[] } = await response.json();
    if (!Array.isArray(cameras)) {
      throw new Error('Camera API returned an invalid list.');
    }

    return cameras.map(({ id, name, stream_url, rtsp_url }) => ({
      id,
      name,
      streamUrl: stream_url,
      rtspUrl: rtsp_url,
    }));
  },
};
