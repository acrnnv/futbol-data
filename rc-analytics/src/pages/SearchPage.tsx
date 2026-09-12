import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import { db } from '../db/db';
import { MOMENTS, subprincipleById } from '../data/taxonomy';
import { ZONES } from '../data/zones';
import { moduleFor } from '../data/reportTemplates';
import { fmtTime } from '../lib/stats';

export default function SearchPage() {
  const events = useLiveQuery(() => db.events.toArray(), []) ?? [];
  const matches = useLiveQuery(() => db.matches.toArray(), []) ?? [];
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const players = useLiveQuery(() => db.players.toArray(), []) ?? [];
  const reports = useLiveQuery(() => db.reports.toArray(), []) ?? [];

  const [q, setQ] = useState('');
  const [moment, setMoment] = useState('');
  const [subprinciple, setSubprinciple] = useState('');
  const [zone, setZone] = useState('');
  const [side, setSide] = useState('');
  const [outcome, setOutcome] = useState('');
  const [teamId, setTeamId] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);

  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const query = norm(q);

  const results = useMemo(() => {
    return events
      .filter((e) => {
        const m = matches.find((x) => x.id === e.matchId);
        const sp = subprincipleById(e.subprincipleId);
        if (moment && e.momentId !== moment) return false;
        if (subprinciple && e.subprincipleId !== subprinciple) return false;
        if (zone && e.zoneFrom !== zone && e.zoneTo !== zone) return false;
        if (side && e.side !== side) return false;
        if (outcome && e.outcome !== outcome) return false;
        if (onlyFav && !e.favorite) return false;
        if (teamId && m?.rivalTeamId !== teamId && m?.ownTeamId !== teamId) return false;
        if (query) {
          const hay = norm(
            [sp?.name, sp?.momentName, e.label, e.notes, e.tags.join(' '), players.find((p) => p.id === e.playerId)?.name].filter(Boolean).join(' '),
          );
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => b.rating - a.rating || a.t - b.t)
      .slice(0, 300);
  }, [events, matches, players, query, moment, subprinciple, zone, side, outcome, teamId, onlyFav]);

  const reportHits = useMemo(() => {
    if (!query) return [];
    return reports.filter((r) =>
      norm([r.title, r.context ?? '', Object.values(r.sections).join(' '), r.predictions.map((p) => p.text).join(' ')].join(' ')).includes(query),
    );
  }, [reports, query]);

  const label = (id?: string) => teams.find((t) => t.id === id)?.name ?? '—';

  return (
    <div className="p-6">
      <h1 className="section-title">Buscador</h1>
      <p className="mb-4 text-xs text-black/50">
        Todo lo codificado y todo lo escrito, en un solo índice. Cada resultado salta al minuto exacto del video.
      </p>

      <div className="card mb-4 p-4">
        <div className="flex items-center gap-2">
          <Search size={16} className="text-black/40" />
          <input
            className="input"
            placeholder="Busca por subprincipio, nota, jugador, etiqueta o texto de informe…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-6">
          <select className="input" value={moment} onChange={(e) => { setMoment(e.target.value); setSubprinciple(''); }}>
            <option value="">Momento</option>
            {MOMENTS.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <select className="input" value={subprinciple} onChange={(e) => setSubprinciple(e.target.value)}>
            <option value="">Subprincipio</option>
            {MOMENTS.filter((m) => !moment || m.id === moment).flatMap((m) =>
              m.principles.flatMap((p) => p.subprinciples.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)),
            )}
          </select>
          <select className="input" value={zone} onChange={(e) => setZone(e.target.value)}>
            <option value="">Zona</option>
            {ZONES.map((z) => (
              <option key={z.id} value={z.id}>{z.label} · {z.description}</option>
            ))}
          </select>
          <select className="input" value={side} onChange={(e) => setSide(e.target.value)}>
            <option value="">Lado</option>
            <option value="propio">Propio</option>
            <option value="rival">Rival</option>
          </select>
          <select className="input" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
            <option value="">Resultado</option>
            <option value="positivo">Positivo</option>
            <option value="neutro">Neutro</option>
            <option value="negativo">Negativo</option>
          </select>
          <select className="input" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            <option value="">Equipo</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" className="accent-vino" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />
          Solo clips destacados
        </label>
      </div>

      {reportHits.length > 0 && (
        <div className="card mb-4 divide-y divide-black/5">
          <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-black/50">Informes ({reportHits.length})</div>
          {reportHits.map((r) => (
            <Link key={r.id} to={`/informes/${r.id}`} className="block px-4 py-2 text-sm hover:bg-black/[0.03]">
              <b>{r.title}</b> <span className="text-xs text-black/45">· {moduleFor(r.type).name}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="card divide-y divide-black/5">
        <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-black/50">Acciones ({results.length})</div>
        {results.map((e) => {
          const sp = subprincipleById(e.subprincipleId);
          const m = matches.find((x) => x.id === e.matchId);
          const player = players.find((p) => p.id === e.playerId);
          return (
            <div key={e.id} className="flex items-start gap-3 px-4 py-2 text-sm hover:bg-black/[0.03]">
              <Link className="font-mono text-xs text-vino underline" to={`/partidos/${e.matchId}?t=${Math.floor(e.t)}`}>
                {fmtTime(e.t)}
              </Link>
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: sp?.color }} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">
                  {sp?.name} {e.favorite && <Star size={12} className="inline text-dorado" />}
                </div>
                <div className="text-[11px] text-black/50">
                  {m ? `${m.date} · ${label(m.ownTeamId)} vs ${label(m.rivalTeamId)}` : ''} · {e.side} · {e.outcome}
                  {e.zoneFrom ? ` · ${e.zoneFrom}` : ''} {player ? `· ${player.name}` : ''}
                </div>
                {(e.label || e.notes) && <div className="text-[11px] italic text-black/60">{e.label ?? e.notes}</div>}
              </div>
            </div>
          );
        })}
        {results.length === 0 && <p className="p-4 text-sm text-black/50">Sin coincidencias.</p>}
      </div>
    </div>
  );
}
