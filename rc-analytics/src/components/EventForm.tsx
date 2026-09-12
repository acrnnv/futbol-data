import { useEffect, useState } from 'react';
import type { Outcome, Player, Side, TagEvent } from '../db/db';
import { MOMENTS, subprincipleById } from '../data/taxonomy';
import Pitch from './Pitch';
import { fmtTime } from '../lib/stats';

export type EventDraft = Omit<TagEvent, 'id' | 'matchId' | 'createdAt'>;

interface Props {
  draft: EventDraft;
  players: Player[];
  onChange: (draft: EventDraft) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  editing: boolean;
}

const OUTCOMES: Outcome[] = ['positivo', 'neutro', 'negativo'];
const SIDES: Side[] = ['propio', 'rival'];

export default function EventForm({ draft, players, onChange, onSubmit, onCancel, editing }: Props) {
  const [zoneTarget, setZoneTarget] = useState<'from' | 'to'>('from');
  const moment = MOMENTS.find((m) => m.id === draft.momentId) ?? MOMENTS[0];
  const principle = moment.principles.find((p) => p.id === draft.principleId) ?? moment.principles[0];
  const sp = subprincipleById(draft.subprincipleId);

  useEffect(() => {
    if (!moment.principles.some((p) => p.id === draft.principleId)) {
      const p = moment.principles[0];
      onChange({ ...draft, principleId: p.id, subprincipleId: p.subprinciples[0].id });
    }
  }, [draft, moment, onChange]);

  const set = (patch: Partial<EventDraft>) => onChange({ ...draft, ...patch });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="section-title text-xl">{editing ? 'Editar acción' : 'Nueva acción'}</h3>
        <span className="rounded bg-black/5 px-2 py-1 font-mono text-xs">
          {fmtTime(draft.t)}
          {draft.tEnd ? ` → ${fmtTime(draft.tEnd)}` : ''}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="label">Momento</span>
          <select className="input" value={draft.momentId} onChange={(e) => {
            const m = MOMENTS.find((x) => x.id === e.target.value)!;
            set({ momentId: m.id, principleId: m.principles[0].id, subprincipleId: m.principles[0].subprinciples[0].id });
          }}>
            {MOMENTS.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div>
          <span className="label">Protagonista</span>
          <div className="flex gap-1">
            {SIDES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set({ side: s })}
                className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold capitalize ${
                  draft.side === s ? 'border-vino bg-vino text-white' : 'border-black/15 bg-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <span className="label">Principio</span>
        <select
          className="input"
          value={principle.id}
          onChange={(e) => {
            const p = moment.principles.find((x) => x.id === e.target.value)!;
            set({ principleId: p.id, subprincipleId: p.subprinciples[0].id });
          }}
        >
          {moment.principles.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div>
        <span className="label">Subprincipio</span>
        <select className="input" value={draft.subprincipleId} onChange={(e) => set({ subprincipleId: e.target.value })}>
          {principle.subprinciples.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        {sp && (
          <p className="mt-1 text-[11px] leading-snug text-black/55">
            {sp.definition}
            {sp.tension ? <span className="text-amber-700"> ⚠ {sp.tension}</span> : null}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="label mb-0">Zona</span>
          <div className="mb-1 flex gap-1 text-[11px]">
            {(['from', 'to'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setZoneTarget(k)}
                className={`rounded px-2 py-0.5 font-semibold ${zoneTarget === k ? 'bg-vino text-white' : 'bg-black/5'}`}
              >
                {k === 'from' ? `Origen ${draft.zoneFrom ?? '—'}` : `Destino ${draft.zoneTo ?? '—'}`}
              </button>
            ))}
            <button type="button" className="rounded bg-black/5 px-2 py-0.5" onClick={() => set({ zoneFrom: undefined, zoneTo: undefined })}>
              limpiar
            </button>
          </div>
        </div>
        <Pitch
          compact
          selected={draft.zoneFrom}
          secondary={draft.zoneTo}
          onSelect={(z) => (zoneTarget === 'from' ? set({ zoneFrom: z }) : set({ zoneTo: z }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="label">Resultado</span>
          <div className="flex gap-1">
            {OUTCOMES.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => set({ outcome: o })}
                className={`flex-1 rounded-lg border px-1 py-2 text-[11px] font-semibold capitalize ${
                  draft.outcome === o ? 'border-vino bg-vino text-white' : 'border-black/15 bg-white'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Relevancia ({draft.rating})</span>
          <input
            type="range"
            min={1}
            max={5}
            value={draft.rating}
            onChange={(e) => set({ rating: Number(e.target.value) })}
            className="w-full accent-vino"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="label">Jugador</span>
          <select className="input" value={draft.playerId ?? ''} onChange={(e) => set({ playerId: e.target.value || undefined })}>
            <option value="">—</option>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.number ? `${p.number}. ` : ''}
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className="label">Etiqueta corta</span>
          <input className="input" value={draft.label ?? ''} onChange={(e) => set({ label: e.target.value })} placeholder="p. ej. 2º gol" />
        </div>
      </div>

      <div>
        <span className="label">Notas / evidencia</span>
        <textarea className="input h-20 resize-none" value={draft.notes ?? ''} onChange={(e) => set({ notes: e.target.value })} />
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold">
        <input type="checkbox" className="accent-vino" checked={draft.favorite} onChange={(e) => set({ favorite: e.target.checked })} />
        Marcar como clip para el plantel
      </label>

      <div className="flex gap-2">
        <button type="button" className="btn-primary flex-1 justify-center" onClick={onSubmit}>
          {editing ? 'Guardar cambios' : 'Registrar acción (Enter)'}
        </button>
        {onCancel && (
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}
