import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { MOMENTS } from '../data/taxonomy';
import { db } from '../db/db';
import { ZONES } from '../data/zones';

export default function Taxonomy() {
  const [openMoment, setOpenMoment] = useState<string>(MOMENTS[0].id);
  const events = useLiveQuery(() => db.events.toArray(), []) ?? [];

  return (
    <div className="p-6">
      <h1 className="section-title">Taxonomía táctica</h1>
      <p className="mb-4 max-w-3xl text-xs leading-relaxed text-black/55">
        Seis momentos de juego, con principios y subprincipios. Cada subprincipio lleva sus observables —qué mirar en el video— y, cuando existe, la
        tensión metodológica que no conviene resolver de oficio (marcaje al hombre vs zona, verticalidad vs control): se registra como variable, no se
        asume. Las referencias de escuela son atribuciones de estilo, no citas de texto primario.
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {MOMENTS.map((m) => (
          <button
            key={m.id}
            onClick={() => setOpenMoment(m.id)}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: openMoment === m.id ? m.color : `${m.color}80` }}
          >
            {m.name} · {events.filter((e) => e.momentId === m.id).length}
          </button>
        ))}
      </div>

      {MOMENTS.filter((m) => m.id === openMoment).map((m) => (
        <div key={m.id} className="space-y-4">
          <p className="max-w-3xl text-sm text-black/70">{m.definition}</p>
          {m.principles.map((p) => (
            <div key={p.id} className="card p-4">
              <h2 className="font-display text-xl italic text-vino">{p.name}</h2>
              <p className="mb-3 text-xs text-black/55">{p.definition}</p>
              <div className="grid gap-3 md:grid-cols-2">
                {p.subprinciples.map((s) => (
                  <div key={s.id} className="rounded-lg border border-black/10 p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg italic">{s.name}</h3>
                      <span className="chip bg-black/5">{s.scale}</span>
                    </div>
                    <p className="mt-1 text-xs text-black/65">{s.definition}</p>
                    <ul className="mt-2 list-disc pl-4 text-[11px] text-black/55">
                      {s.observables.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                    {s.school && <div className="mt-2 text-[11px] text-black/45">Escuela: {s.school}</div>}
                    {s.tension && <div className="mt-1 text-[11px] text-amber-700">⚠ {s.tension}</div>}
                    <div className="mt-2 text-[11px] font-semibold text-vino">
                      {events.filter((e) => e.subprincipleId === s.id).length} acciones codificadas
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      <div className="card mt-6 p-4">
        <h2 className="font-display text-xl italic text-vino">Cuadrícula de 15 zonas</h2>
        <div className="mt-2 grid grid-cols-3 gap-1 text-[11px] text-black/60 md:grid-cols-5">
          {ZONES.map((z) => (
            <div key={z.id} className="rounded border border-black/10 px-2 py-1">
              <b>{z.label}</b> · {z.description}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
