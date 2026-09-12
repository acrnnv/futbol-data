import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { Film, Plus, Trash2 } from 'lucide-react';
import { db, uid, type Match } from '../db/db';

export default function Matches() {
  const matches = useLiveQuery(async () => (await db.matches.toArray()).sort((a, b) => b.date.localeCompare(a.date)), []) ?? [];
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const events = useLiveQuery(() => db.events.toArray(), []) ?? [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    competition: '',
    ownTeamId: '',
    rivalTeamId: '',
    venue: 'casa' as Match['venue'],
    formationOwn: '',
    formationRival: '',
  });

  const create = async () => {
    const m: Match = {
      id: uid(),
      date: form.date,
      competition: form.competition || 'Sin competición',
      ownTeamId: form.ownTeamId || undefined,
      rivalTeamId: form.rivalTeamId || undefined,
      venue: form.venue,
      videoOffset: 0,
      formationOwn: form.formationOwn || undefined,
      formationRival: form.formationRival || undefined,
      createdAt: Date.now(),
    };
    await db.matches.add(m);
    setOpen(false);
  };

  const name = (id?: string) => teams.find((t) => t.id === id)?.name ?? '—';

  return (
    <div className="p-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="section-title">Partidos y video</h1>
          <p className="text-xs text-black/50">Cada partido es un contenedor de acciones codificadas sobre su video.</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen((o) => !o)}>
          <Plus size={16} /> Nuevo partido
        </button>
      </header>

      {open && (
        <div className="card mb-4 grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
          <div>
            <span className="label">Fecha</span>
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <span className="label">Competición</span>
            <input className="input" value={form.competition} onChange={(e) => setForm({ ...form, competition: e.target.value })} />
          </div>
          <div>
            <span className="label">Equipo propio</span>
            <select className="input" value={form.ownTeamId} onChange={(e) => setForm({ ...form, ownTeamId: e.target.value })}>
              <option value="">—</option>
              {teams.filter((t) => t.isOwn).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="label">Rival</span>
            <select className="input" value={form.rivalTeamId} onChange={(e) => setForm({ ...form, rivalTeamId: e.target.value })}>
              <option value="">—</option>
              {teams.filter((t) => !t.isOwn).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="label">Condición</span>
            <select className="input" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value as Match['venue'] })}>
              <option value="casa">Casa</option>
              <option value="fuera">Fuera</option>
              <option value="neutral">Neutral</option>
            </select>
          </div>
          <div>
            <span className="label">Sistema propio</span>
            <input className="input" placeholder="1-4-3-3" value={form.formationOwn} onChange={(e) => setForm({ ...form, formationOwn: e.target.value })} />
          </div>
          <div>
            <span className="label">Sistema rival</span>
            <input className="input" placeholder="1-4-4-2" value={form.formationRival} onChange={(e) => setForm({ ...form, formationRival: e.target.value })} />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full justify-center" onClick={() => void create()}>
              Crear
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((m) => {
          const n = events.filter((e) => e.matchId === m.id).length;
          return (
            <div key={m.id} className="card flex flex-col p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-display text-xl italic text-vino">
                    {name(m.ownTeamId)} <span className="text-black/30">vs</span> {name(m.rivalTeamId)}
                  </div>
                  <div className="text-xs text-black/50">
                    {m.date} · {m.competition} · {m.venue}
                  </div>
                </div>
                <button className="text-black/30 hover:text-red-600" onClick={() => { void db.events.where('matchId').equals(m.id).delete(); void db.matches.delete(m.id); }}>
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-black/60">
                <span className="chip bg-black/5">{n} acciones</span>
                {m.videoName && <span className="chip bg-black/5 truncate max-w-[12rem]">{m.videoName}</span>}
              </div>
              <Link to={`/partidos/${m.id}`} className="btn-gold mt-4 justify-center">
                <Film size={15} /> Codificar
              </Link>
            </div>
          );
        })}
        {matches.length === 0 && <p className="text-sm text-black/50">Todavía no hay partidos.</p>}
      </div>
    </div>
  );
}
