export interface Camera {
  id: string;
  name: string;
  stream_url: string;
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://192.168.98.6:2500')
  .replace(/\/+$/, '');

export async function getCameras(signal: AbortSignal): Promise<Camera[]> {
  const response = await fetch(`${apiBaseUrl}/cameras`, { signal });
  if (!response.ok) {
    throw new Error(`Camera API returned HTTP ${response.status}.`);
  }

  const { cameras }: { cameras: Camera[] } = await response.json();
  if (!Array.isArray(cameras)) {
    throw new Error('Camera API returned an invalid list.');
  }

  return cameras;
}
