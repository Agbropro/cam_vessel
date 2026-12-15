import type { AdminPort } from './admin-port';
import { useAdminInventory } from './useAdminInventory';

interface AdminInventoryProps {
  admin: AdminPort;
  token: string;
  onExpired: () => void;
  onSignOut: () => void;
}

export function AdminInventory({ admin, token, onExpired, onSignOut }: AdminInventoryProps) {
  const { inventory, pending, feedback, retry, run } = useAdminInventory(admin, token, onExpired);

  return (
    <section className="admin-card" aria-labelledby="inventory-title">
      <div className="admin-heading">
        <h2 id="inventory-title">Camera inventory</h2>
        <button type="button" onClick={onSignOut} disabled={pending !== null}>Sign out</button>
      </div>
      {inventory.status === 'loading' && <p role="status">Loading inventory…</p>}
      {inventory.status === 'error' && (
        <div>
          <p role="alert">Could not load the camera inventory.</p>
          <button type="button" onClick={retry}>Retry</button>
        </div>
      )}
      {inventory.status === 'ready' && (
        <>
          <div className="admin-heading">
            <p>Enable and Disable save the camera setting. Apply updates the running relay.</p>
            <button type="button" disabled={pending !== null} onClick={() => void run({ type: 'apply' })}>
              {pending?.type === 'apply' ? 'Applying…' : 'Apply to relay'}
            </button>
          </div>
          {feedback && <p role={feedback.status === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}
          {inventory.cameras.length === 0 ? <p role="status">The inventory is empty.</p> : (
            <table>
              <thead>
                <tr><th scope="col">Camera</th><th scope="col">Saved status</th><th scope="col">Action</th></tr>
              </thead>
              <tbody>
                {inventory.cameras.map((camera) => {
                  const action = camera.enabled ? 'Disable' : 'Enable';
                  const saving = pending?.type === 'save' && pending.camera.id === camera.id;
                  return (
                    <tr key={camera.id}>
                      <th scope="row">{camera.name}<small>{camera.id}</small></th>
                      <td>{camera.enabled ? 'Enabled' : 'Disabled'}</td>
                      <td>
                        <button
                          type="button"
                          aria-label={saving ? `Saving ${camera.name}` : `${action} ${camera.name}`}
                          disabled={pending !== null}
                          onClick={() => void run({ type: 'save', camera })}
                        >
                          {saving ? 'Saving…' : action}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}
