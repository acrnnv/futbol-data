import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Database, Download, FileCode2, Upload } from 'lucide-react';
import { db, getSettings } from '../db/db';
import { ALL_SUBPRINCIPLES } from '../data/taxonomy';
import { exportBackup, exportEventsCsv, exportInstancesXml, importBackup, importInstancesXml } from '../lib/dataIO';

export default function SettingsPage() {
  const settings = useLiveQuery(() => getSettings(), []);
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const matches = useLiveQuery(async () => (await db.matches.toArray()).sort((a, b) => b.date.localeCompare(a.date)), []) ?? [];
  const [xmlMatch, setXmlMatch] = useState('');
  const [msg, setMsg] = useState('');
  const importRef = useRef<HTMLInputElement>(null);

  if (!settings) return null;

  const patch = (p: Partial<typeof settings>) => db.settings.update('app', p);

  return (
    <div className="p-6">
      <h1 className="section-title">Ajustes</h1>
      <p className="mb-4 text-xs text-black/50">Identidad, atajos de codificación y copias de seguridad.</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Identidad</h2>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <span className="label">Club / marca</span>
              <input className="input" value={settings.clubName} onChange={(e) => void patch({ clubName: e.target.value })} />
            </div>
            <div>
              <span className="label">Analista</span>
              <input className="input" value={settings.analyst} onChange={(e) => void patch({ analyst: e.target.value })} />
            </div>
            <div className="col-span-2">
              <span className="label">Equipo propio por defecto</span>
              <select className="input" value={settings.ownTeamId ?? ''} onChange={(e) => void patch({ ownTeamId: e.target.value || undefined })}>
                <option value="">—</option>
                {teams.filter((t) => t.isOwn).map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Atajos del codificador (1-9)</h2>
          <p className="mb-2 text-[11px] text-black/50">Asigna los subprincipios que más codificas para registrarlos con una sola tecla.</p>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            {settings.hotkeys.map((h, i) => (
              <div key={i}>
                <span className="label">Tecla {i + 1}</span>
                <select
                  className="input"
                  value={h ?? ''}
                  onChange={(e) => {
                    const next = [...settings.hotkeys];
                    next[i] = e.target.value || undefined;
                    void patch({ hotkeys: next });
                  }}
                >
                  <option value="">—</option>
                  {ALL_SUBPRINCIPLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.momentName.slice(0, 12)} · {s.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Copia de seguridad</h2>
          <p className="mb-3 text-[11px] text-black/50">
            Todo vive en IndexedDB de este navegador. Exporta el respaldo antes de limpiar datos del navegador o para llevar el trabajo a otro equipo.
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => void exportBackup()}>
              <Database size={15} /> Exportar respaldo JSON
            </button>
            <button className="btn-ghost" onClick={() => importRef.current?.click()}>
              <Upload size={15} /> Importar respaldo
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                await importBackup(f);
                setMsg('Respaldo importado.');
              }}
            />
            <button className="btn-ghost" onClick={() => void exportEventsCsv()}>
              <Download size={15} /> Exportar todos los eventos (CSV)
            </button>
          </div>
        </div>

        <div className="card p-4">
          <h2 className="font-display text-xl italic text-vino">Intercambio con LongoMatch / Nacsport / PlayBase</h2>
          <p className="mb-3 text-[11px] text-black/50">
            Formato XML de instancias (start/end/code/labels), el mismo que leen esas herramientas para recibir o entregar codificaciones.
          </p>
          <select className="input mb-2" value={xmlMatch} onChange={(e) => setXmlMatch(e.target.value)}>
            <option value="">Elige un partido…</option>
            {matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.date} · {m.competition}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" disabled={!xmlMatch} onClick={() => void exportInstancesXml(xmlMatch)}>
              <FileCode2 size={15} /> Exportar XML
            </button>
            <button className="btn-ghost" disabled={!xmlMatch} onClick={() => void exportEventsCsv(xmlMatch)}>
              <Download size={15} /> Exportar CSV del partido
            </button>
            <label className={`btn-ghost ${xmlMatch ? 'cursor-pointer' : 'pointer-events-none opacity-40'}`}>
              <Upload size={15} /> Importar XML
              <input
                type="file"
                accept=".xml"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f || !xmlMatch) return;
                  const res = await importInstancesXml(f, xmlMatch);
                  setMsg(`Importadas ${res.imported} instancias (${res.unmatched} sin subprincipio equivalente, revísalas).`);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {msg && <p className="mt-4 rounded bg-emerald-600/10 px-3 py-2 text-sm text-emerald-800">{msg}</p>}
    </div>
  );
}
