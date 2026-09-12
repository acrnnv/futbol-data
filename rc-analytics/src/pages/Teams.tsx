import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import { db, uid, type Player, type Team } from '../db/db';

export default function Teams() {
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const players = useLiveQuery(() => db.players.toArray(), []) ?? [];
  const [team, setTeam] = useState({ name: '', category: 'Sub-17', baseFormation: '1-4-3-3', isOwn: false, coach: '' });
  const [playerForm, setPlayerForm] = useState<Record<string, { name: string; number: string; position: string }>>({});

  const addTeam = async () => {
    if (!team.name.trim()) return;
    const t: Team = { id: uid(), ...team, name: team.name.trim(), createdAt: Date.now() };
    await db.teams.add(t);
    setTeam({ name: '', category: team.category, baseFormation: team.baseFormation, isOwn: false, coach: '' });
  };

  const addPlayer = async (teamId: string) => {
    const f = playerForm[teamId];
    if (!f?.name?.trim()) return;
    const p: Player = {
      id: uid(),
      teamId,
      name: f.name.trim(),
      number: f.number ? Number(f.number) : undefined,
      position: f.position || undefined,
    };
    await db.players.add(p);
    setPlayerForm({ ...playerForm, [teamId]: { name: '', number: '', position: '' } });
  };

  return (
    <div className="p-6">
      <h1 className="section-title">Equipos y jugadores</h1>
      <p className="mb-4 text-xs text-black/50">Marca tu equipo como propio para que los informes de Módulo 2 y 3 lo reconozcan.</p>

      <div className="card mb-6 grid grid-cols-2 gap-3 p-4 md:grid-cols-6">
        <div className="md:col-span-2">
          <span className="label">Nombre</span>
          <input className="input" value={team.name} onChange={(e) => setTeam({ ...team, name: e.target.value })} />
        </div>
        <div>
          <span className="label">Categoría</span>
          <input className="input" value={team.category} onChange={(e) => setTeam({ ...team, category: e.target.value })} />
        </div>
        <div>
          <span className="label">Sistema base</span>
          <input className="input" value={team.baseFormation} onChange={(e) => setTeam({ ...team, baseFormation: e.target.value })} />
        </div>
        <div>
          <span className="label">Entrenador</span>
          <input className="input" value={team.coach} onChange={(e) => setTeam({ ...team, coach: e.target.value })} />
        </div>
        <div className="flex items-end gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" className="accent-vino" checked={team.isOwn} onChange={(e) => setTeam({ ...team, isOwn: e.target.checked })} />
            Propio
          </label>
          <button className="btn-primary" onClick={() => void addTeam()}>
            <Plus size={15} />
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {teams.map((t) => {
          const squad = players.filter((p) => p.teamId === t.id).sort((a, b) => (a.number ?? 99) - (b.number ?? 99));
          const f = playerForm[t.id] ?? { name: '', number: '', position: '' };
          return (
            <div key={t.id} className="card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl italic text-vino">
                    {t.name} {t.isOwn && <span className="chip bg-dorado/30 align-middle text-[10px]">propio</span>}
                  </h2>
                  <p className="text-xs text-black/50">
                    {t.category} · {t.baseFormation} {t.coach ? `· ${t.coach}` : ''}
                  </p>
                </div>
                <button className="text-black/30 hover:text-red-600" onClick={() => { void db.players.where('teamId').equals(t.id).delete(); void db.teams.delete(t.id); }}>
                  <Trash2 size={15} />
                </button>
              </div>

              <ul className="mt-3 divide-y divide-black/5 text-sm">
                {squad.map((p) => (
                  <li key={p.id} className="flex items-center gap-2 py-1">
                    <span className="w-6 text-right font-mono text-xs text-black/50">{p.number ?? '–'}</span>
                    <span className="flex-1">{p.name}</span>
                    <span className="text-xs text-black/40">{p.position}</span>
                    <button className="text-black/25 hover:text-red-600" onClick={() => db.players.delete(p.id)}>
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
                {squad.length === 0 && <li className="py-1 text-xs text-black/40">Sin jugadores cargados.</li>}
              </ul>

              <div className="mt-3 flex gap-2">
                <input className="input w-16" placeholder="#" value={f.number} onChange={(e) => setPlayerForm({ ...playerForm, [t.id]: { ...f, number: e.target.value } })} />
                <input className="input flex-1" placeholder="Nombre" value={f.name} onChange={(e) => setPlayerForm({ ...playerForm, [t.id]: { ...f, name: e.target.value } })} />
                <input className="input w-28" placeholder="Puesto" value={f.position} onChange={(e) => setPlayerForm({ ...playerForm, [t.id]: { ...f, position: e.target.value } })} />
                <button className="btn-ghost" onClick={() => void addPlayer(t.id)}>
                  <UserPlus size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
