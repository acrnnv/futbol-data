import type { Player, Report, TagEvent } from '../db/db';
import { subprincipleById } from '../data/taxonomy';
import { ZONES, zoneById } from '../data/zones';
import type { Section } from '../data/reportTemplates';
import { countBySubprinciple, fmtTime, zoneHeat } from './stats';

interface Ctx {
  events: TagEvent[];
  players: Player[];
  report: Report;
}

const line = (c: { label: string; count: number; positive: number; negative: number }) =>
  `- ${c.label}: ${c.count} acciones (${c.positive} con resultado positivo, ${c.negative} negativo).`;

/** Genera un borrador de sección a partir de las acciones codificadas. Es material en bruto, no un texto final. */
export function draftSection(section: Section, { events, players, report }: Ctx): string {
  const side = report.type === 'rival' ? 'rival' : 'propio';
  const own = events.filter((e) => e.side === side);

  switch (section.auto) {
    case 'patrones': {
      const scope = section.key === 'od' ? ['OD'] : section.key === 'oo' ? ['OO'] : [];
      const list = scope.length ? own.filter((e) => scope.includes(e.momentId)) : own;
      const counts = countBySubprinciple(list).slice(0, 8);
      if (!counts.length) return '';
      return ['Patrones observados (≥1 repetición), ordenados por frecuencia:', ...counts.map(line)].join('\n');
    }
    case 'transiciones': {
      const list = own.filter((e) => e.momentId === 'TO' || e.momentId === 'TD');
      const counts = countBySubprinciple(list);
      if (!counts.length) return '';
      return ['Comportamiento en transición:', ...counts.map(line)].join('\n');
    }
    case 'abp': {
      const list = events.filter((e) => e.momentId.startsWith('ABP'));
      const counts = countBySubprinciple(list);
      if (!counts.length) return '';
      return ['Balón parado registrado:', ...counts.map(line)].join('\n');
    }
    case 'zonas': {
      const heat = zoneHeat(own);
      const top = ZONES.map((z) => ({ z, n: heat[z.id] ?? 0 }))
        .filter((x) => x.n > 0)
        .sort((a, b) => b.n - a.n)
        .slice(0, 5);
      if (!top.length) return '';
      return [
        'Zonas con mayor volumen de acciones:',
        ...top.map((x) => `- ${x.z.label} (${x.z.description}): ${Math.round(x.n)} acciones.`),
      ].join('\n');
    }
    case 'fortalezas': {
      const counts = countBySubprinciple(own.filter((e) => e.outcome === 'positivo')).slice(0, 5);
      if (!counts.length) return '';
      return ['Repeticiones con resultado positivo:', ...counts.map((c) => `- ${c.label}: ${c.count} veces.`)].join('\n');
    }
    case 'debilidades': {
      const counts = countBySubprinciple(own.filter((e) => e.outcome === 'negativo')).slice(0, 5);
      if (!counts.length) return '';
      const zonas = zoneHeat(own.filter((e) => e.outcome === 'negativo'));
      const peor = ZONES.map((z) => ({ z, n: zonas[z.id] ?? 0 })).sort((a, b) => b.n - a.n)[0];
      return [
        'Repeticiones con resultado negativo (candidatas a explotar):',
        ...counts.map((c) => `- ${c.label}: ${c.count} veces.`),
        peor && peor.n > 0 ? `Zona donde más se repiten: ${peor.z.label} (${peor.z.description}).` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }
    case 'individual': {
      const player = players.find((p) => p.id === report.playerId);
      if (!player) return '';
      const list = events.filter((e) => e.playerId === player.id);
      if (!list.length) return '';
      const counts = countBySubprinciple(list).slice(0, 8);
      return [`Acciones codificadas de ${player.name} (${list.length}):`, ...counts.map(line)].join('\n');
    }
    default:
      return '';
  }
}

/** Lista de clips destacados lista para pegar en el informe. */
export function clipList(events: TagEvent[]): string {
  const favs = events.filter((e) => e.favorite).sort((a, b) => a.t - b.t);
  if (!favs.length) return '';
  return favs
    .map((e) => {
      const sp = subprincipleById(e.subprincipleId);
      const z = zoneById(e.zoneFrom);
      return `- ${fmtTime(e.t)}${e.tEnd ? `–${fmtTime(e.tEnd)}` : ''} · ${sp?.name}${z ? ` · ${z.label}` : ''}${e.label ? ` · ${e.label}` : ''}`;
    })
    .join('\n');
}
