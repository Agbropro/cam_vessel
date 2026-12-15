import { apiBaseUrl } from '../../api-config';
import { AdminUnauthorized, type AdminPort } from './admin-port';

interface AdminSessionResponse {
  access_token: string;
  expires_in: number;
}

interface InventoryResponse {
  cameras: { id: string; name: string; enabled: boolean }[];
}

export const httpAdmin: AdminPort = {
  async signIn(credential, signal) {
    const response = await fetch(`${apiBaseUrl}/auth/admin/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${credential}` },
      signal,
    });

    if (response.status === 401) throw new AdminUnauthorized('Invalid admin credential.');
    if (!response.ok) throw new Error('Could not sign in to the camera API.');

    const { access_token, expires_in }: AdminSessionResponse = await response.json();
    return { token: access_token, expiresInSeconds: expires_in };
  },

  async listInventory(token, signal) {
    const response = await fetch(`${apiBaseUrl}/cameras?mode=admin`, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });

    if (response.status === 401) throw new AdminUnauthorized('Session expired. Sign in again.');
    if (!response.ok) throw new Error('Could not load the camera inventory.');

    const { cameras }: InventoryResponse = await response.json();
    return cameras.map(({ id, name, enabled }) => ({ id, name, enabled }));
  },

  async saveEnabled(token, cameraId, enabled, signal) {
    const response = await fetch(`${apiBaseUrl}/cameras/${encodeURIComponent(cameraId)}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ enabled }),
      signal,
    });

    if (response.status === 401) throw new AdminUnauthorized('Session expired. Sign in again.');
    if (!response.ok) throw new Error('Could not save the camera setting.');

    const { id, name, enabled: savedEnabled }: InventoryResponse['cameras'][number] = await response.json();
    return { id, name, enabled: savedEnabled };
  },

  async applyRelay(token, signal) {
    const response = await fetch(`${apiBaseUrl}/mediamtx/config/apply`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });

    if (response.status === 401) throw new AdminUnauthorized('Session expired. Sign in again.');
    if (!response.ok) throw new Error('Could not confirm the relay configuration.');
    const { applied }: { applied: boolean } = await response.json();
    if (applied !== true) throw new Error('Could not confirm the relay configuration.');
  },
};
