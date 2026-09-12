import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useParams } from 'react-router-dom';
import { Check, Download, FileDown, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { db, getSettings, uid, type PredictionItem, type Report } from '../db/db';
import { moduleFor } from '../data/reportTemplates';
import { clipList, draftSection } from '../lib/autoDraft';
import { exportReportDocx } from '../lib/exportDocx';
import { exportReportPdf } from '../lib/exportPdf';
import { predictionAccuracy } from '../lib/stats';
import Pitch from '../components/Pitch';
import { zoneHeat } from '../lib/stats';

export default function ReportEditor() {
  const { reportId = '' } = useParams();
  const report = useLiveQuery(() => db.reports.get(reportId), [reportId]);
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const matches = useLiveQuery(async () => (await db.matches.toArray()).sort((a, b) => b.date.localeCompare(a.date)), []) ?? [];
  const allPlayers = useLiveQuery(() => db.players.toArray(), []) ?? [];
  const settings = useLiveQuery(() => getSettings(), []);
  const [newPrediction, setNewPrediction] = useState('');

  const events = useLiveQuery(async () => {
    if (!report?.matchIds.length) return [];
    return db.events.where('matchId').anyOf(report.matchIds).toArray();
  }, [report?.matchIds.join(',')]) ?? [];

  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(false), 1200);
    return () => clearTimeout(id);
  }, [saved]);

  const patch = async (p: Partial<Report>) => {
    await db.reports.update(reportId, { ...p, updatedAt: Date.now() });
    setSaved(true);
  };

  const mod = report ? moduleFor(report.type) : null;
  const acc = report ? predictionAccuracy([report]) : null;
  const heat = useMemo(() => zoneHeat(events.filter((e) => (report?.type === 'rival' ? e.side === 'rival' : e.side === 'propio'))), [events, report?.type]);

  if (!report || !mod) return <div className="p-8 text-sm text-black/60">Informe no encontrado.</div>;

  const players = allPlayers.filter((p) => !report.teamId || p.teamId === report.teamId);

  const exportCtx = { report, events, teams, players: allPlayers, clubName: settings?.clubName ?? 'RC' };

  const addPrediction = () => {
    if (!newPrediction.trim()) return;
    const item: PredictionItem = { id: uid(), text: newPrediction.trim(), confirmed: null };
    void patch({ predictions: [...report.predictions, item] });
    setNewPrediction('');
  };

  const setPrediction = (id: string, p: Partial<PredictionItem>) =>
    patch({ predictions: report.predictions.map((x) => (x.id === id ? { ...x, ...p } : x)) });

  return (
    <div className="p-6">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-[20rem] flex-1">
          <input
            className="w-full border-b border-transparent bg-transparent font-display text-3xl italic text-vino outline-none focus:border-dorado"
            value={report.title}
            onChange={(e) => void patch({ title: e.target.value })}
          />
          <p className="text-xs text-black/50">
            {mod.name} · {mod.purpose}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-xs text-emerald-700">guardado</span>}
          <button className="btn-ghost" onClick={() => void exportReportDocx(exportCtx)}>
            <Download size={15} /> Word
          </button>
          <button className="btn-primary" onClick={() => exportReportPdf(exportCtx)}>
            <FileDown size={15} /> PDF
          </button>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-4">
          {mod.sections.map((s) => {
            const auto = s.auto ? draftSection(s, { events, players: allPlayers, report }) : '';
            const clips = s.key === 'clips' ? clipList(events) : '';
            const suggestion = clips || auto;
            return (
              <div key={s.key} className="card p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl italic text-vino">{s.title}</h2>
                  {suggestion && (
                    <button
                      className="btn-ghost py-1 text-xs"
                      title="Insertar borrador generado desde las acciones codificadas"
                      onClick={() =>
                        void patch({
                          sections: {
                            ...report.sections,
                            [s.key]: [report.sections[s.key], suggestion].filter(Boolean).join('\n'),
                          },
                        })
                      }
                    >
                      <Sparkles size={14} /> Insertar datos codificados
                    </button>
                  )}
                </div>
                <p className="mb-2 text-[11px] text-black/50">{s.help}</p>
                <textarea
                  className="input min-h-[8rem] resize-y font-sans text-sm leading-relaxed"
                  value={report.sections[s.key] ?? ''}
                  placeholder="Escribe aquí. Usa '- ' al inicio de línea para viñetas; se convierten en listas reales en Word y PDF."
                  onChange={(e) => void patch({ sections: { ...report.sections, [s.key]: e.target.value } })}
                />
                {suggestion && !report.sections[s.key] && (
                  <pre className="mt-2 whitespace-pre-wrap rounded bg-black/[0.03] p-2 text-[11px] text-black/55">{suggestion}</pre>
                )}
              </div>
            );
          })}

          <div className="card p-4">
            <h2 className="font-display text-xl italic text-vino">Predicciones verificables</h2>
            <p className="mb-2 text-[11px] text-black/50">
              La métrica que separa un sistema de análisis de una colección de plantillas: ¿lo que anticipaste ocurrió?
              {acc?.rate !== null && acc && <> Tasa actual: <b>{Math.round((acc.rate ?? 0) * 100)}%</b> ({acc.confirmed}/{acc.checked}).</>}
            </p>
            <div className="mb-3 flex gap-2">
              <input
                className="input flex-1"
                placeholder="p. ej. El lateral derecho deja la espalda en transición tras pérdida en campo rival"
                value={newPrediction}
                onChange={(e) => setNewPrediction(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPrediction()}
              />
              <button className="btn-ghost" onClick={addPrediction}>
                <Plus size={15} />
              </button>
            </div>
            <ul className="space-y-2">
              {report.predictions.map((p) => (
                <li key={p.id} className="rounded-lg border border-black/10 p-2">
                  <div className="flex items-start gap-2">
                    <span className="flex-1 text-sm">{p.text}</span>
                    <button
                      className={`rounded p-1 ${p.confirmed === true ? 'bg-emerald-600 text-white' : 'bg-black/5 text-black/50'}`}
                      title="Confirmada"
                      onClick={() => void setPrediction(p.id, { confirmed: p.confirmed === true ? null : true })}
                    >
                      <Check size={14} />
                    </button>
                    <button
                      className={`rounded p-1 ${p.confirmed === false ? 'bg-red-600 text-white' : 'bg-black/5 text-black/50'}`}
                      title="No confirmada"
                      onClick={() => void setPrediction(p.id, { confirmed: p.confirmed === false ? null : false })}
                    >
                      <X size={14} />
                    </button>
                    <button
                      className="rounded p-1 text-black/40 hover:text-red-600"
                      onClick={() => void patch({ predictions: report.predictions.filter((x) => x.id !== p.id) })}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input
                    className="input mt-2 py-1 text-xs"
                    placeholder="Evidencia (minuto, clip, dato)"
                    value={p.evidence ?? ''}
                    onChange={(e) => void setPrediction(p.id, { evidence: e.target.value })}
                  />
                </li>
              ))}
              {report.predictions.length === 0 && <li className="text-xs text-black/40">Sin predicciones registradas.</li>}
            </ul>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <span className="label">Equipo</span>
            <select className="input mb-2" value={report.teamId ?? ''} onChange={(e) => void patch({ teamId: e.target.value || undefined })}>
              <option value="">—</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            {report.type === 'individual' && (
              <>
                <span className="label">Jugador</span>
                <select className="input mb-2" value={report.playerId ?? ''} onChange={(e) => void patch({ playerId: e.target.value || undefined })}>
                  <option value="">—</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </>
            )}
            <span className="label">Analista</span>
            <input className="input mb-2" value={report.analyst} onChange={(e) => void patch({ analyst: e.target.value })} />
            <span className="label">Contexto</span>
            <input
              className="input mb-2"
              placeholder="Microciclo, condiciones, limitaciones de la observación"
              value={report.context ?? ''}
              onChange={(e) => void patch({ context: e.target.value })}
            />
            <span className="label">Estado</span>
            <select className="input mb-2" value={report.status} onChange={(e) => void patch({ status: e.target.value as Report['status'] })}>
              <option value="borrador">Borrador</option>
              <option value="revisado">Revisado</option>
              <option value="entregado">Entregado</option>
            </select>
            <span className="label">Minutos invertidos (KPI)</span>
            <input
              className="input"
              type="number"
              value={report.minutesSpent ?? ''}
              onChange={(e) => void patch({ minutesSpent: e.target.value ? Number(e.target.value) : undefined })}
            />
          </div>

          <div className="card p-4">
            <span className="label">Partidos incluidos</span>
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {matches.map((m) => {
                const checked = report.matchIds.includes(m.id);
                const rivalName = teams.find((t) => t.id === m.rivalTeamId)?.name ?? 'Rival';
                return (
                  <label key={m.id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      className="accent-vino"
                      checked={checked}
                      onChange={() =>
                        void patch({
                          matchIds: checked ? report.matchIds.filter((x) => x !== m.id) : [...report.matchIds, m.id],
                        })
                      }
                    />
                    {m.date} · {rivalName}
                  </label>
                );
              })}
              {matches.length === 0 && <p className="text-xs text-black/40">Sin partidos cargados.</p>}
            </div>
            <p className="mt-2 text-[11px] text-black/45">{events.length} acciones disponibles para autogenerar secciones.</p>
          </div>

          <div className="card p-4">
            <span className="label">Mapa de zonas del informe</span>
            <Pitch heat={heat} compact />
          </div>
        </aside>
      </div>
    </div>
  );
}
