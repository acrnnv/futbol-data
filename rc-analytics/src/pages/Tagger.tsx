import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useParams, useSearchParams } from 'react-router-dom';
import { Star, Trash2, Upload, Pencil, Play, Pause, ChevronLeft, ChevronRight, Scissors } from 'lucide-react';
import { db, uid, getSettings, type TagEvent } from '../db/db';
import { MOMENTS, subprincipleById } from '../data/taxonomy';
import EventForm, { type EventDraft } from '../components/EventForm';
import { fmtTime, matchMinute } from '../lib/stats';

const emptyDraft = (t: number): EventDraft => ({
  t,
  momentId: MOMENTS[0].id,
  principleId: MOMENTS[0].principles[0].id,
  subprincipleId: MOMENTS[0].principles[0].subprinciples[0].id,
  side: 'rival',
  outcome: 'neutro',
  rating: 3,
  tags: [],
  favorite: false,
});

export default function Tagger() {
  const { matchId = '' } = useParams();
  const [params] = useSearchParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>();
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [clipStart, setClipStart] = useState<number>();
  const [draft, setDraft] = useState<EventDraft>(emptyDraft(0));
  const [editingId, setEditingId] = useState<string>();
  const [filterMoment, setFilterMoment] = useState<string>('');
  const [flash, setFlash] = useState<string>();

  const match = useLiveQuery(() => db.matches.get(matchId), [matchId]);
  const teams = useLiveQuery(() => db.teams.toArray(), []) ?? [];
  const settings = useLiveQuery(() => getSettings(), []);
  const events = useLiveQuery(
    async () => (await db.events.where('matchId').equals(matchId).toArray()).sort((a, b) => a.t - b.t),
    [matchId],
  ) ?? [];
  const players = useLiveQuery(async () => {
    if (!match) return [];
    const ids = [match.ownTeamId, match.rivalTeamId].filter(Boolean) as string[];
    return db.players.where('teamId').anyOf(ids).toArray();
  }, [match]) ?? [];

  const rival = teams.find((t) => t.id === match?.rivalTeamId);
  const own = teams.find((t) => t.id === match?.ownTeamId);

  const seek = useCallback((t: number) => {
    if (videoRef.current) videoRef.current.currentTime = Math.max(0, t);
    setCurrent(Math.max(0, t));
  }, []);

  useEffect(() => {
    const jump = params.get('t');
    if (jump && videoUrl) seek(Number(jump));
  }, [params, videoUrl, seek]);

  useEffect(() => {
    if (!editingId) setDraft((d) => ({ ...d, t: current }));
  }, [current, editingId]);

  const saveEvent = useCallback(async () => {
    if (!matchId) return;
    if (editingId) {
      await db.events.update(editingId, { ...draft });
      setEditingId(undefined);
    } else {
      const ev: TagEvent = { ...draft, id: uid(), matchId, createdAt: Date.now() };
      await db.events.add(ev);
      setFlash(`${subprincipleById(ev.subprincipleId)?.name} · ${fmtTime(ev.t)}`);
      setTimeout(() => setFlash(undefined), 1600);
    }
    setDraft((d) => ({ ...emptyDraft(videoRef.current?.currentTime ?? d.t), momentId: d.momentId, principleId: d.principleId, subprincipleId: d.subprincipleId, side: d.side }));
    setClipStart(undefined);
  }, [draft, editingId, matchId]);

  const quickTag = useCallback(
    async (index: number) => {
      const spId = settings?.hotkeys[index];
      if (!spId || !matchId) return;
      const sp = subprincipleById(spId);
      if (!sp) return;
      const t = videoRef.current?.currentTime ?? 0;
      await db.events.add({
        ...emptyDraft(t),
        id: uid(),
        matchId,
        momentId: sp.momentId,
        principleId: sp.principleId,
        subprincipleId: sp.id,
        side: draft.side,
        createdAt: Date.now(),
      });
      setFlash(`${sp.name} · ${fmtTime(t)}`);
      setTimeout(() => setFlash(undefined), 1600);
    },
    [settings, matchId, draft.side],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
      const v = videoRef.current;
      if (typing) {
        if (e.key === 'Enter' && el.tagName !== 'TEXTAREA') {
          e.preventDefault();
          void saveEvent();
        }
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (v) {
          if (v.paused) void v.play();
          else v.pause();
        }
      } else if (e.key === 'j') seek((v?.currentTime ?? 0) - 5);
      else if (e.key === 'l') seek((v?.currentTime ?? 0) + 5);
      else if (e.key === 'ArrowLeft') seek((v?.currentTime ?? 0) - 0.2);
      else if (e.key === 'ArrowRight') seek((v?.currentTime ?? 0) + 0.2);
      else if (e.key === 'q') setClipStart(v?.currentTime ?? 0);
      else if (e.key === 'w') setDraft((d) => ({ ...d, tEnd: v?.currentTime ?? d.t, t: clipStart ?? d.t }));
      else if (e.key === 'Enter') {
        e.preventDefault();
        void saveEvent();
      } else if (/^[1-9]$/.test(e.key)) void quickTag(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [saveEvent, seek, quickTag, clipStart]);

  const shown = useMemo(
    () => (filterMoment ? events.filter((e) => e.momentId === filterMoment) : events),
    [events, filterMoment],
  );

  if (!match) return <div className="p-8 text-sm text-black/60">Partido no encontrado.</div>;

  return (
    <div className="p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title">
            {own?.name ?? 'Equipo propio'} vs {rival?.name ?? 'Rival'}
          </h1>
          <p className="text-xs text-black/50">
            {match.date} · {match.competition} · {match.venue} · {events.length} acciones codificadas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="btn-ghost cursor-pointer">
            <Upload size={15} /> {videoUrl ? 'Cambiar video' : 'Abrir video'}
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setVideoUrl(URL.createObjectURL(file));
                await db.matches.update(matchId, { videoName: file.name });
              }}
            />
          </label>
          <div>
            <span className="label mb-0">Desfase (s)</span>
            <input
              className="input w-24 py-1"
              type="number"
              value={match.videoOffset}
              onChange={(e) => db.matches.update(matchId, { videoOffset: Number(e.target.value) })}
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3">
          <div className="card overflow-hidden bg-black">
            {videoUrl ? (
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                className="max-h-[52vh] w-full bg-black"
                onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            ) : (
              <div className="flex h-64 flex-col items-center justify-center gap-2 text-sm text-white/60">
                <Upload size={26} />
                Abre el archivo de video del partido para empezar a codificar.
                <span className="text-xs text-white/40">El archivo no se sube a ningún servidor: se lee desde tu disco.</span>
              </div>
            )}
          </div>

          <div className="card p-3">
            <div className="flex items-center gap-2">
              <button className="btn-ghost" onClick={() => seek(current - 5)} title="Retroceder 5s (J)">
                <ChevronLeft size={16} />
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  if (v.paused) void v.play();
                  else v.pause();
                }}
                title="Reproducir / pausar (Espacio)"
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button className="btn-ghost" onClick={() => seek(current + 5)} title="Avanzar 5s (L)">
                <ChevronRight size={16} />
              </button>
              <span className="font-mono text-xs">
                {fmtTime(current)} / {fmtTime(duration)} · min {matchMinute(current, match.videoOffset)}'
              </span>
              <select
                className="input ml-auto w-28 py-1"
                defaultValue="1"
                onChange={(e) => {
                  if (videoRef.current) videoRef.current.playbackRate = Number(e.target.value);
                }}
              >
                {[0.25, 0.5, 0.75, 1, 1.5, 2].map((r) => (
                  <option key={r} value={r}>
                    {r}×
                  </option>
                ))}
              </select>
              <button className="btn-ghost" onClick={() => setClipStart(current)} title="Marcar inicio de clip (Q)">
                <Scissors size={15} /> {clipStart !== undefined ? fmtTime(clipStart) : 'In'}
              </button>
              <button
                className="btn-ghost"
                onClick={() => setDraft((d) => ({ ...d, t: clipStart ?? d.t, tEnd: current }))}
                title="Marcar fin de clip (W)"
              >
                Out
              </button>
            </div>

            <div
              className="relative mt-3 h-8 cursor-pointer rounded bg-black/10"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                seek(((e.clientX - rect.left) / rect.width) * (duration || 1));
              }}
            >
              {duration > 0 &&
                events.map((ev) => {
                  const m = MOMENTS.find((x) => x.id === ev.momentId);
                  return (
                    <span
                      key={ev.id}
                      title={`${subprincipleById(ev.subprincipleId)?.name} · ${fmtTime(ev.t)}`}
                      className="absolute top-0 h-full w-[3px] rounded"
                      style={{ left: `${(ev.t / duration) * 100}%`, backgroundColor: m?.color ?? '#333' }}
                    />
                  );
                })}
              <span
                className="absolute top-0 h-full w-[2px] bg-dorado"
                style={{ left: duration ? `${(current / duration) * 100}%` : 0 }}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-[10px] uppercase tracking-wide text-black/45">
              <span>Espacio: play/pausa</span>
              <span>J/L: ±5s</span>
              <span>←/→: ±0,2s</span>
              <span>Q/W: in/out de clip</span>
              <span>Enter: registrar</span>
              <span>1-9: atajos de subprincipio</span>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-2">
              <h2 className="font-display text-lg italic text-vino">Acciones codificadas</h2>
              <select className="input w-56 py-1" value={filterMoment} onChange={(e) => setFilterMoment(e.target.value)}>
                <option value="">Todos los momentos</option>
                {MOMENTS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="max-h-[45vh] overflow-y-auto divide-y divide-black/5">
              {shown.length === 0 && <p className="p-4 text-sm text-black/50">Sin acciones todavía.</p>}
              {shown.map((ev) => {
                const sp = subprincipleById(ev.subprincipleId);
                const player = players.find((p) => p.id === ev.playerId);
                return (
                  <div key={ev.id} className="flex items-start gap-3 px-4 py-2 text-sm hover:bg-black/[0.03]">
                    <button className="mt-0.5 font-mono text-xs text-vino underline" onClick={() => seek(ev.t)}>
                      {fmtTime(ev.t)}
                    </button>
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: sp?.color }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">
                        {sp?.name} {ev.label ? <span className="text-black/50">· {ev.label}</span> : null}
                      </div>
                      <div className="text-[11px] text-black/50">
                        {ev.side} · {ev.outcome} · {ev.zoneFrom ?? '—'}
                        {ev.zoneTo ? `→${ev.zoneTo}` : ''} {player ? `· ${player.name}` : ''}
                      </div>
                      {ev.notes && <div className="mt-0.5 text-[11px] italic text-black/60">{ev.notes}</div>}
                    </div>
                    <button
                      title="Clip destacado"
                      onClick={() => db.events.update(ev.id, { favorite: !ev.favorite })}
                      className={ev.favorite ? 'text-dorado' : 'text-black/20'}
                    >
                      <Star size={15} fill={ev.favorite ? '#C9A227' : 'none'} />
                    </button>
                    <button
                      title="Editar"
                      className="text-black/40 hover:text-vino"
                      onClick={() => {
                        const { id, matchId: _m, createdAt: _c, ...rest } = ev;
                        setEditingId(id);
                        setDraft(rest);
                        seek(ev.t);
                      }}
                    >
                      <Pencil size={15} />
                    </button>
                    <button title="Eliminar" className="text-black/40 hover:text-red-600" onClick={() => db.events.delete(ev.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card h-fit p-4">
          {flash && <div className="mb-2 rounded bg-emerald-600/10 px-3 py-2 text-xs font-semibold text-emerald-800">Registrado: {flash}</div>}
          <EventForm
            draft={draft}
            players={players}
            editing={Boolean(editingId)}
            onChange={setDraft}
            onSubmit={() => void saveEvent()}
            onCancel={editingId ? () => { setEditingId(undefined); setDraft(emptyDraft(current)); } : undefined}
          />
          {settings && settings.hotkeys.some(Boolean) && (
            <div className="mt-4 border-t border-black/10 pt-3">
              <span className="label">Atajos 1-9</span>
              <ol className="space-y-0.5 text-[11px] text-black/60">
                {settings.hotkeys.map((h, i) =>
                  h ? (
                    <li key={i}>
                      <b>{i + 1}</b> · {subprincipleById(h)?.name}
                    </li>
                  ) : null,
                )}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
