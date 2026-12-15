export interface Camera {
  id: string;
  name: string;
  streamUrl: string;
}

export interface CameraReader {
  listCameras(signal: AbortSignal): Promise<Camera[]>;
}
