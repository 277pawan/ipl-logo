import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useSocket } from '../context/SocketContext';

export default function Dashboard() {
  const { socket } = useSocket();
  const [teams, setTeams] = useState([]);
  const [watchableFields, setWatchableFields] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedFields, setSelectedFields] = useState({});
  const [msg, setMsg] = useState('');

  const loadAll = useCallback(async () => {
    const [teamsRes, subsRes, notesRes] = await Promise.all([
      api('/api/teams'),
      api('/api/subscriptions'),
      api('/api/notifications'),
    ]);
    setTeams(teamsRes.teams);
    setWatchableFields(teamsRes.watchableFields || []);
    setSubscriptions(subsRes.subscriptions);
    setNotifications(notesRes.notifications);
    setUnreadCount(notesRes.unreadCount);
  }, []);

  useEffect(() => {
    loadAll().catch((e) => setMsg(e.message));
  }, [loadAll]);

  useEffect(() => {
    if (!socket) return;
    function onNotification(note) {
      setNotifications((prev) => [note, ...prev]);
      setUnreadCount((c) => c + 1);
    }
    socket.on('notification', onNotification);
    return () => socket.off('notification', onNotification);
  }, [socket]);

  function isSubscribed(teamId) {
    return subscriptions.some((s) => s.team?._id === teamId);
  }

  function subFields(teamId) {
    const sub = subscriptions.find((s) => s.team?._id === teamId);
    return sub?.fields || [];
  }

  function toggleField(teamId, field) {
    setSelectedFields((prev) => {
      const current = prev[teamId] || [];
      const next = current.includes(field)
        ? current.filter((f) => f !== field)
        : [...current, field];
      return { ...prev, [teamId]: next };
    });
  }

  async function subscribe(teamId) {
    setMsg('');
    const fields = selectedFields[teamId] || [];
    try {
      await api('/api/subscriptions', {
        method: 'POST',
        body: JSON.stringify({ teamId, fields }),
      });
      await loadAll();
      setMsg('Subscribed. You will get alerts when team data changes.');
    } catch (e) {
      setMsg(e.message);
    }
  }

  async function unsubscribe(teamId) {
    setMsg('');
    try {
      await api(`/api/subscriptions/${teamId}`, { method: 'DELETE' });
      await loadAll();
    } catch (e) {
      setMsg(e.message);
    }
  }

  async function markRead(id) {
    await api(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((list) =>
      list.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }

  async function markAllRead() {
    await api('/api/notifications/read-all', { method: 'POST' });
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <h2 className="mb-3 text-lg font-semibold">Your IPL teams</h2>
        {msg && <p className="mb-3 text-sm text-amber-200">{msg}</p>}
        <ul className="space-y-4">
          {teams.map((team) => {
            const subscribed = isSubscribed(team._id);
            const fields = selectedFields[team._id] ?? subFields(team._id);
            return (
              <li
                key={team._id}
                className="rounded-lg border border-slate-800 bg-slate-900/50 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {team.shortName} — {team.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Captain: {team.captain} · Points: {team.points} · W/L: {team.wins}/{team.losses}
                    </p>
                  </div>
                  {subscribed ? (
                    <button
                      type="button"
                      onClick={() => unsubscribe(team._id)}
                      className="shrink-0 text-sm text-red-300 hover:underline"
                    >
                      Unsubscribe
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => subscribe(team._id)}
                      className="shrink-0 rounded bg-emerald-600 px-3 py-1 text-sm hover:bg-emerald-500"
                    >
                      Subscribe
                    </button>
                  )}
                </div>
                {!subscribed && (
                  <div className="mt-3">
                    <p className="text-xs text-slate-500">
                      Field alerts (leave empty = all fields):
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {watchableFields.map((field) => (
                        <label
                          key={field}
                          className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 px-2 py-1 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={fields.includes(field)}
                            onChange={() => toggleField(team._id, field)}
                          />
                          {field}
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                {subscribed && fields.length > 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    Watching: {fields.join(', ')}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Notifications {unreadCount > 0 && `(${unreadCount} new)`}
          </h2>
          {unreadCount > 0 && (
            <button type="button" onClick={markAllRead} className="text-sm text-amber-400 hover:underline">
              Mark all read
            </button>
          )}
        </div>
        <p className="mb-3 text-sm text-slate-500">
          Stored in the database — still here after you log out and come back.
        </p>
        <ul className="max-h-[70vh] space-y-2 overflow-y-auto">
          {notifications.length === 0 && (
            <li className="text-sm text-slate-500">No notifications yet.</li>
          )}
          {notifications.map((n) => (
            <li
              key={n._id}
              className={`rounded border p-3 text-sm ${
                n.read ? 'border-slate-800 bg-slate-900/30' : 'border-amber-900/50 bg-amber-950/20'
              }`}
            >
              <p>{n.message}</p>
              {n.changedFields?.length > 0 && (
                <p className="mt-1 text-xs text-slate-500">Fields: {n.changedFields.join(', ')}</p>
              )}
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>{new Date(n.createdAt).toLocaleString()}</span>
                {!n.read && (
                  <button type="button" onClick={() => markRead(n._id)} className="text-amber-400 hover:underline">
                    Mark read
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}