import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const FIELDS = ['captain', 'coach', 'homeCity', 'points', 'wins', 'losses'];

export default function Admin() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [edits, setEdits] = useState({});
  const [status, setStatus] = useState('');

  useEffect(() => {
    api('/api/teams').then((data) => setTeams(data.teams));
  }, []);

  if (!user) return null;
  if (user.role !== 'admin') return <Navigate to="/" replace />;

  function setField(teamId, key, value) {
    setEdits((prev) => ({
      ...prev,
      [teamId]: { ...(prev[teamId] || {}), [key]: value },
    }));
  }

  async function save(teamId) {
    const body = edits[teamId];
    if (!body || Object.keys(body).length === 0) {
      setStatus('Change at least one field before saving.');
      return;
    }
    setStatus('');
    const payload = {};
    for (const key of FIELDS) {
      if (body[key] === undefined || body[key] === '') continue;
      payload[key] = ['points', 'wins', 'losses'].includes(key) ? Number(body[key]) : body[key];
    }
    try {
      const res = await api(`/api/admin/teams/${teamId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setTeams((list) => list.map((t) => (t._id === teamId ? res.team : t)));
      setEdits((prev) => {
        const next = { ...prev };
        delete next[teamId];
        return next;
      });
      setStatus('Saved — subscribers get notified via change stream.');
    } catch (e) {
      setStatus(e.message);
    }
  }

  return (
    <div>
      <h2 className="mb-2 text-lg font-semibold">Admin — update team data</h2>
      <p className="mb-4 text-sm text-slate-400">
        Updates go to MongoDB and trigger change streams. Users subscribed to these teams (or fields) get notifications.
      </p>
      {status && <p className="mb-4 text-sm text-amber-200">{status}</p>}
      <div className="space-y-6">
        {teams.map((team) => (
          <div key={team._id} className="rounded-lg border border-slate-800 p-4">
            <p className="mb-3 font-medium">
              {team.shortName} — {team.name}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FIELDS.map((field) => (
                <label key={field} className="text-sm">
                  {field}
                  <input
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1"
                    placeholder={String(team[field] ?? '')}
                    value={edits[team._id]?.[field] ?? ''}
                    onChange={(e) => setField(team._id, field, e.target.value)}
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => save(team._id)}
              className="mt-3 rounded bg-amber-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-amber-400"
            >
              Save changes
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}