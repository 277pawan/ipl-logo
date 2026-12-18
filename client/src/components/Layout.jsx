import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold text-amber-400">
            IPL Team Alerts
          </Link>
          {user && (
            <div className="flex items-center gap-4 text-sm">
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  connected ? 'bg-emerald-900 text-emerald-300' : 'bg-slate-700 text-slate-400'
                }`}
              >
                {connected ? 'Live' : 'Offline'}
              </span>
              <span className="text-slate-400">{user.name}</span>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-amber-300 hover:underline">
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="text-slate-300 hover:text-white"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}