export interface Camera {
  id: string;
  name: string;
  streamUrl: string;
  rtspUrl: string;
}

export interface CameraReader {
  listCameras(signal: AbortSignal): Promise<Camera[]>;
}
