import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { db, getSettings, uid, type Report, type ReportType } from '../db/db';
import { MODULES, moduleFor } from '../data/reportTemplates';

export default function Reports() {
  const nav = useNavigate();
  const reports = useLiveQuery(async () => (await db.reports.toArray()).sort((a, b) => b.updatedAt - a.updatedAt), []) ?? [];
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const [type, setType] = useState<ReportType>('rival');

  const create = async () => {
    const settings = await getSettings();
    const mod = moduleFor(type);
    const r: Report = {
      id: uid(),
      type,
      title: `${mod.name.split('·')[1]?.trim() ?? mod.name} — sin título`,
      matchIds: [],
      analyst: settings.analyst,
      status: 'borrador',
      sections: {},
      predictions: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await db.reports.add(r);
    nav(`/informes/${r.id}`);
  };

  return (
    <div className="p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title">Informes</h1>
          <p className="text-xs text-black/50">Cuatro módulos. El de equipo propio cierra el ciclo verificando las predicciones del informe de rival.</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <span className="label">Módulo</span>
            <select className="input w-64" value={type} onChange={(e) => setType(e.target.value as ReportType)}>
              {MODULES.map((m) => (
                <option key={m.type} value={m.type}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <button className="btn-primary" onClick={() => void create()}>
            <Plus size={16} /> Nuevo informe
          </button>
        </div>
      </header>

      <div className="mb-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {MODULES.map((m) => (
          <div key={m.type} className="card p-4">
            <h2 className="font-display text-lg italic text-vino">{m.name}</h2>
            <p className="mt-1 text-xs leading-relaxed text-black/60">{m.purpose}</p>
            <p className="mt-2 text-[11px] text-black/40">{m.sections.length} secciones</p>
          </div>
        ))}
      </div>

      <div className="card divide-y divide-black/5">
        {reports.map((r) => (
          <div key={r.id} className="flex items-center gap-3 px-4 py-3">
            <FileText size={16} className="text-vino" />
            <Link to={`/informes/${r.id}`} className="flex-1 truncate font-medium hover:underline">
              {r.title}
            </Link>
            <span className="chip bg-black/5">{moduleFor(r.type).name.split('·')[0].trim()}</span>
            <span className="chip bg-black/5">{teams.find((t) => t.id === r.teamId)?.name ?? 'sin equipo'}</span>
            <span className="chip bg-dorado/25">{r.status}</span>
            <span className="text-xs text-black/40">{new Date(r.updatedAt).toLocaleDateString('es')}</span>
            <button className="text-black/30 hover:text-red-600" onClick={() => db.reports.delete(r.id)}>
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {reports.length === 0 && <p className="p-4 text-sm text-black/50">Sin informes todavía.</p>}
      </div>
    </div>
  );
}
