import clsx from 'clsx';
import { ZONES } from '../data/zones';

interface Props {
  selected?: string;
  secondary?: string;
  heat?: Record<string, number>;
  onSelect?: (zoneId: string) => void;
  compact?: boolean;
}

export default function Pitch({ selected, secondary, heat, onSelect, compact }: Props) {
  const max = heat ? Math.max(1, ...Object.values(heat)) : 0;

  return (
    <div className="w-full">
      <div
        className={clsx(
          'relative grid w-full grid-cols-5 grid-rows-3 gap-[2px] overflow-hidden rounded-lg border-2 border-white/60 bg-emerald-700',
          compact ? 'h-40' : 'h-64',
        )}
      >
        {[1, 2, 3].map((lane) =>
          [1, 2, 3, 4, 5].map((col) => {
            const zone = ZONES.find((z) => z.laneY === lane && z.corridorX === col)!;
            const intensity = heat ? (heat[zone.id] ?? 0) / max : 0;
            const isSel = selected === zone.id;
            const isSec = secondary === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                title={`${zone.label} · ${zone.description}${heat ? ` · ${heat[zone.id] ?? 0} acciones` : ''}`}
                onClick={onSelect ? () => onSelect(zone.id) : undefined}
                className={clsx(
                  'relative flex items-center justify-center text-[11px] font-semibold text-white/80 transition',
                  onSelect ? 'cursor-pointer hover:ring-2 hover:ring-dorado' : 'cursor-default',
                  isSel && 'ring-2 ring-dorado',
                  isSec && 'ring-2 ring-white',
                )}
                style={{
                  backgroundColor: heat
                    ? `rgba(107, 16, 40, ${0.08 + intensity * 0.85})`
                    : isSel
                      ? 'rgba(201,162,39,0.55)'
                      : 'rgba(255,255,255,0.08)',
                }}
              >
                <span>{heat ? (heat[zone.id] ? Math.round(heat[zone.id]) : '') : zone.label}</span>
              </button>
            );
          }),
        )}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/50" />
      </div>
      <div className="mt-1 flex justify-between text-[10px] uppercase tracking-widest text-black/40">
        <span>◀ portería propia</span>
        <span>sentido del ataque</span>
        <span>portería rival ▶</span>
      </div>
    </div>
  );
}
