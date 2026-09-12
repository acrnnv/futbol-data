import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { db } from '../db/db';
import { MOMENTS } from '../data/taxonomy';
import Pitch from '../components/Pitch';
import { countByMoment, countBySubprinciple, efficiencyTrend, outcomeBalance, predictionAccuracy, zoneHeat } from '../lib/stats';
import { OUTCOME_COLORS } from '../brand';

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-black/45">{label}</div>
      <div className="font-display text-3xl italic text-vino">{value}</div>
      {hint && <div className="text-[11px] text-black/45">{hint}</div>}
    </div>
  );
}

export default function Dashboard() {
  const events = useLiveQuery(() => db.events.toArray(), []) ?? [];
  const matches = useLiveQuery(() => db.matches.toArray(), []) ?? [];
  const reports = useLiveQuery(() => db.reports.toArray(), []) ?? [];
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];

  const acc = predictionAccuracy(reports);
  const eff = efficiencyTrend(reports);
  const balance = outcomeBalance(events);
  const byMoment = countByMoment(events);
  const top = countBySubprinciple(events).slice(0, 8);
  const heat = zoneHeat(events);

  const rivalReports = reports.filter((r) => r.type === 'rival').length;
  const ownReports = reports.filter((r) => r.type === 'propio').length;

  return (
    <div className="p-6">
      <header className="mb-4">
        <h1 className="section-title">Panel de control</h1>
        <p className="text-xs text-black/50">
          El sistema no se valida solo: la métrica que importa es si el informe de rival predice algo que después se confirma en el partido.
        </p>
      </header>

      <div className="mb-4 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Partidos" value={String(matches.length)} hint={`${teams.length} equipos cargados`} />
        <Kpi label="Acciones codificadas" value={String(events.length)} hint={`${events.filter((e) => e.favorite).length} clips destacados`} />
        <Kpi label="Informes de rival" value={String(rivalReports)} />
        <Kpi label="Informes propios" value={String(ownReports)} />
        <Kpi
          label="Acierto predictivo"
          value={acc.rate === null ? '—' : `${Math.round(acc.rate * 100)}%`}
          hint={acc.rate === null ? 'Verifica predicciones en el Módulo 2' : `${acc.confirmed}/${acc.checked} verificadas`}
        />
        <Kpi
          label="Tiempo por informe"
          value={eff ? `${Math.round(eff.last)} min` : '—'}
          hint={eff ? `${eff.deltaPct >= 0 ? '−' : '+'}${Math.abs(Math.round(eff.deltaPct))}% vs primeros informes` : 'Registra minutos en cada informe'}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Volumen por momento de juego</h2>
          {byMoment.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={byMoment}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={0} angle={-12} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Acciones">
                  {byMoment.map((m) => (
                    <Cell key={m.key} fill={m.color ?? '#6B1028'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-sm text-black/40">Codifica acciones para ver la distribución.</p>
          )}
        </div>

        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Balance de resultado</h2>
          {balance.total ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Positivo', value: balance.positivo, key: 'positivo' },
                    { name: 'Neutro', value: balance.neutro, key: 'neutro' },
                    { name: 'Negativo', value: balance.negativo, key: 'negativo' },
                  ]}
                  dataKey="value"
                  outerRadius={85}
                  label
                >
                  {['positivo', 'neutro', 'negativo'].map((k) => (
                    <Cell key={k} fill={OUTCOME_COLORS[k]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-sm text-black/40">Sin datos todavía.</p>
          )}
        </div>

        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Subprincipios más registrados</h2>
          {top.length ? (
            <ul className="mt-2 space-y-2">
              {top.map((c) => (
                <li key={c.key}>
                  <div className="flex justify-between text-xs">
                    <span className="truncate pr-2">{c.label}</span>
                    <span className="font-mono">{c.count}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded bg-black/5">
                    <div className="h-full rounded" style={{ width: `${(c.count / top[0].count) * 100}%`, backgroundColor: c.color ?? '#6B1028' }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-black/40">Sin datos todavía.</p>
          )}
        </div>

        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Mapa de calor por zona</h2>
          <div className="mt-3">
            <Pitch heat={heat} />
          </div>
        </div>
      </div>

      <div className="card mt-4 p-4">
        <h2 className="font-display text-xl italic text-vino">Cómo se usa este sistema</h2>
        <ol className="mt-2 grid gap-3 text-sm text-black/70 md:grid-cols-5">
          {[
            ['1 · Carga', 'Da de alta tu equipo, el rival y el partido con su video.', '/equipos'],
            ['2 · Codifica', 'Marca acciones con subprincipio, zona y resultado sobre el video.', '/partidos'],
            ['3 · Redacta', 'Genera el informe insertando los datos codificados y escribe la lectura.', '/informes'],
            ['4 · Predice', 'Deja predicciones verificables antes del partido.', '/informes'],
            ['5 · Verifica', 'Después del partido marca qué se cumplió: eso mide el sistema.', '/'],
          ].map(([title, text, to]) => (
            <li key={title} className="rounded-lg border border-black/10 p-3">
              <Link to={to} className="font-semibold text-vino hover:underline">
                {title}
              </Link>
              <p className="mt-1 text-xs text-black/60">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[11px] text-black/45">
          Momentos cubiertos por la taxonomía: {MOMENTS.map((m) => m.short).join(' · ')}.
        </p>
      </div>
    </div>
  );
}
