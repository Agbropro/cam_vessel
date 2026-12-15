import { AdminInventory } from './AdminInventory';
import { AdminSignIn } from './AdminSignIn';
import type { AdminPort } from './admin-port';
import type { useAdminSession } from './useAdminSession';
import './camera-admin.css';

type CameraAdminProps = ReturnType<typeof useAdminSession> & { admin: AdminPort };

export function CameraAdmin({ admin, session, notice, setSession, expireSession, signOut }: CameraAdminProps) {

  return (
    <main className="admin-workspace">
      {session ? (
        <AdminInventory
          admin={admin}
          token={session.token}
          onExpired={expireSession}
          onSignOut={signOut}
        />
      ) : (
        <AdminSignIn signIn={admin.signIn} notice={notice} onSuccess={setSession} />
      )}
    </main>
  );
}
