import { useEffect, useRef, useState } from 'react';
import { AdminUnauthorized, type AdminPort, type InventoryCamera } from './admin-port';

type Inventory =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; cameras: InventoryCamera[] };

type Operation = { type: 'save'; camera: InventoryCamera } | { type: 'apply' };
type Feedback = { status: 'success' | 'error'; message: string };

export function useAdminInventory(admin: AdminPort, token: string, onExpired: () => void) {
  const [inventory, setInventory] = useState<Inventory>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState<Operation | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const mutation = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    admin.listInventory(token, controller.signal).then((cameras) => {
      if (!controller.signal.aborted) setInventory({ status: 'ready', cameras });
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      if (error instanceof AdminUnauthorized) onExpired();
      else setInventory({ status: 'error' });
    });

    return () => {
      controller.abort();
      mutation.current?.abort();
    };
  }, [admin, token, attempt, onExpired]);

  function retry() {
    setInventory({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }

  async function run(operation: Operation) {
    if (mutation.current || inventory.status !== 'ready') return;
    const controller = new AbortController();
    mutation.current = controller;
    setPending(operation);
    setFeedback(null);

    try {
      if (operation.type === 'save') {
        const camera = operation.camera;
        const saved = await admin.saveEnabled(token, camera.id, !camera.enabled, controller.signal);
        if (controller.signal.aborted) return;
        setInventory({
          status: 'ready',
          cameras: inventory.cameras.map((item) => item.id === saved.id ? saved : item),
        });
        setFeedback({ status: 'success', message: `Saved ${saved.name}. Apply to relay to update MediaMTX.` });
      } else {
        await admin.applyRelay(token, controller.signal);
        if (controller.signal.aborted) return;
        setFeedback({ status: 'success', message: 'Applied to MediaMTX.' });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof AdminUnauthorized) {
        onExpired();
      } else {
        setFeedback({
          status: 'error',
          message: operation.type === 'save'
            ? `Could not confirm the save for ${operation.camera.name}. Try again.`
            : 'Could not confirm the relay update. You can retry Apply.',
        });
      }
    } finally {
      mutation.current = null;
      if (!controller.signal.aborted) setPending(null);
    }
  }

  return { inventory, pending, feedback, retry, run };
}
