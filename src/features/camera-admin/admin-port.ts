export interface AdminSession {
  token: string;
  expiresInSeconds: number;
}

export interface InventoryCamera {
  id: string;
  name: string;
  enabled: boolean;
}

export class AdminUnauthorized extends Error {}

export interface AdminPort {
  signIn(credential: string, signal: AbortSignal): Promise<AdminSession>;
  listInventory(token: string, signal: AbortSignal): Promise<InventoryCamera[]>;
  saveEnabled(token: string, cameraId: string, enabled: boolean, signal: AbortSignal): Promise<InventoryCamera>;
  applyRelay(token: string, signal: AbortSignal): Promise<void>;
}
