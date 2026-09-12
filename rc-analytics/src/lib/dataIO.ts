import { saveAs } from 'file-saver';
import { db, uid, type TagEvent } from '../db/db';
import { ALL_SUBPRINCIPLES, subprincipleById } from '../data/taxonomy';
import { fmtTime } from './stats';

export async function exportBackup() {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    teams: await db.teams.toArray(),
    players: await db.players.toArray(),
    matches: await db.matches.toArray(),
    events: await db.events.toArray(),
    reports: await db.reports.toArray(),
    settings: await db.settings.toArray(),
  };
  saveAs(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `RC_backup_${new Date().toISOString().slice(0, 10)}.json`);
}

export async function importBackup(file: File) {
  const data = JSON.parse(await file.text());
  await db.transaction('rw', [db.teams, db.players, db.matches, db.events, db.reports, db.settings], async () => {
    if (data.teams) await db.teams.bulkPut(data.teams);
    if (data.players) await db.players.bulkPut(data.players);
    if (data.matches) await db.matches.bulkPut(data.matches);
    if (data.events) await db.events.bulkPut(data.events);
    if (data.reports) await db.reports.bulkPut(data.reports);
    if (data.settings) await db.settings.bulkPut(data.settings);
  });
}

const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export async function exportEventsCsv(matchId?: string) {
  const events = matchId ? await db.events.where('matchId').equals(matchId).toArray() : await db.events.toArray();
  const header = ['match_id', 'tiempo', 'segundos', 'fin', 'momento', 'principio', 'subprincipio', 'lado', 'zona_origen', 'zona_destino', 'resultado', 'relevancia', 'etiqueta', 'notas'];
  const rows = events
    .sort((a, b) => a.t - b.t)
    .map((e) => {
      const sp = subprincipleById(e.subprincipleId);
      return [
        e.matchId,
        fmtTime(e.t),
        e.t.toFixed(2),
        e.tEnd?.toFixed(2) ?? '',
        sp?.momentName ?? e.momentId,
        sp?.principleName ?? e.principleId,
        sp?.name ?? e.subprincipleId,
        e.side,
        e.zoneFrom ?? '',
        e.zoneTo ?? '',
        e.outcome,
        e.rating,
        e.label ?? '',
        e.notes ?? '',
      ].map(csvCell).join(',');
    });
  saveAs(new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' }), `RC_eventos_${matchId ?? 'todos'}.csv`);
}

/**
 * Exporta en el XML de instancias que leen LongoMatch, Nacsport, SportsCode y Metrica PlayBase.
 * Cada acción se convierte en una instancia con su código y etiquetas.
 */
export async function exportInstancesXml(matchId: string, pre = 5, post = 5) {
  const events = (await db.events.where('matchId').equals(matchId).toArray()).sort((a, b) => a.t - b.t);
  const instances = events
    .map((e, i) => {
      const sp = subprincipleById(e.subprincipleId);
      const start = Math.max(0, e.t - pre);
      const end = e.tEnd ? e.tEnd + 1 : e.t + post;
      const labels = [
        ['Momento', sp?.momentName ?? e.momentId],
        ['Lado', e.side],
        ['Resultado', e.outcome],
        ...(e.zoneFrom ? [['Zona', e.zoneFrom]] : []),
        ...(e.label ? [['Etiqueta', e.label]] : []),
      ]
        .map(([g, t]) => `      <label><group>${g}</group><text>${escapeXml(t)}</text></label>`)
        .join('\n');
      return `    <instance>
      <ID>${i + 1}</ID>
      <start>${start.toFixed(2)}</start>
      <end>${end.toFixed(2)}</end>
      <code>${escapeXml(sp?.name ?? e.subprincipleId)}</code>
${labels}
    </instance>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<file>
  <ALL_INSTANCES>
${instances}
  </ALL_INSTANCES>
</file>`;
  saveAs(new Blob([xml], { type: 'text/xml;charset=utf-8' }), `RC_instancias_${matchId}.xml`);
}

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c] as string);
}

/** Importa un XML de instancias y mapea cada código al subprincipio de nombre más parecido. */
export async function importInstancesXml(file: File, matchId: string) {
  const doc = new DOMParser().parseFromString(await file.text(), 'text/xml');
  const nodes = [...doc.querySelectorAll('instance')];
  const created: TagEvent[] = [];
  let unmatched = 0;

  for (const node of nodes) {
    const code = node.querySelector('code')?.textContent?.trim() ?? '';
    const start = Number(node.querySelector('start')?.textContent ?? 0);
    const end = Number(node.querySelector('end')?.textContent ?? 0);
    const sp = matchSubprinciple(code);
    if (!sp) unmatched += 1;
    const target = sp ?? ALL_SUBPRINCIPLES[0];
    created.push({
      id: uid(),
      matchId,
      t: start,
      tEnd: end > start ? end : undefined,
      momentId: target.momentId,
      principleId: target.principleId,
      subprincipleId: target.id,
      side: /rival/i.test(node.textContent ?? '') ? 'rival' : 'propio',
      outcome: 'neutro',
      rating: 3,
      label: code,
      tags: ['importado'],
      favorite: false,
      createdAt: Date.now(),
    });
  }
  await db.events.bulkAdd(created);
  return { imported: created.length, unmatched };
}

function matchSubprinciple(code: string) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const c = norm(code);
  return (
    ALL_SUBPRINCIPLES.find((s) => norm(s.name) === c) ??
    ALL_SUBPRINCIPLES.find((s) => c.includes(norm(s.name)) || norm(s.name).includes(c))
  );
}
