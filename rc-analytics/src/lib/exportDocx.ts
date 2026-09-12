import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import type { Player, Report, TagEvent, Team } from '../db/db';
import { moduleFor } from '../data/reportTemplates';
import { BRAND } from '../brand';
import { countBySubprinciple, fmtTime, predictionAccuracy } from './stats';
import { subprincipleById } from '../data/taxonomy';

const VINO = '6B1028';
const DORADO = 'C9A227';

const h1 = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 140 },
    children: [new TextRun({ text, font: BRAND.headingFont, italics: true, bold: true, size: 40, color: VINO })],
  });

const h2 = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    children: [new TextRun({ text, font: BRAND.headingFont, italics: true, bold: true, size: 30, color: DORADO })],
  });

const body = (text: string) =>
  new Paragraph({
    spacing: { after: 90, line: 280 },
    children: [new TextRun({ text, font: BRAND.bodyFont, size: 21 })],
  });

const bullet = (text: string) =>
  new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: BRAND.bodyFont, size: 21 })],
  });

const textBlock = (raw: string) =>
  raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (l.startsWith('- ') || l.startsWith('• ') ? bullet(l.slice(2)) : body(l)));

const cell = (text: string, header = false) =>
  new TableCell({
    shading: header ? { type: ShadingType.CLEAR, fill: VINO, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [
      new Paragraph({
        children: [new TextRun({ text, font: BRAND.bodyFont, size: 19, bold: header, color: header ? 'FFFFFF' : '14110F' })],
      }),
    ],
  });

const table = (headers: string[], rows: string[][]) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 2, color: 'DDDDDD' },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: 'DDDDDD' },
      left: { style: BorderStyle.SINGLE, size: 2, color: 'DDDDDD' },
      right: { style: BorderStyle.SINGLE, size: 2, color: 'DDDDDD' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: 'EEEEEE' },
      insideVertical: { style: BorderStyle.SINGLE, size: 1, color: 'EEEEEE' },
    },
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h) => cell(h, true)) }),
      ...rows.map((r) => new TableRow({ children: r.map((c) => cell(c)) })),
    ],
  });

export interface ExportCtx {
  report: Report;
  events: TagEvent[];
  teams: Team[];
  players: Player[];
  clubName: string;
}

export function reportFileName(report: Report) {
  const slug = report.title.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '');
  return `RC_${report.type}_${slug || 'informe'}`;
}

export async function exportReportDocx(ctx: ExportCtx) {
  const { report, events, teams, players, clubName } = ctx;
  const mod = moduleFor(report.type);
  const team = teams.find((t) => t.id === report.teamId);
  const player = players.find((p) => p.id === report.playerId);
  const acc = predictionAccuracy([report]);

  const children: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: clubName.toUpperCase(), font: BRAND.bodyFont, size: 18, color: DORADO, bold: true, characterSpacing: 60 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [new TextRun({ text: report.title, font: BRAND.headingFont, italics: true, bold: true, size: 52, color: VINO })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun({ text: mod.name, font: BRAND.bodyFont, size: 19, color: '777777' })],
    }),
    table(
      ['Campo', 'Detalle'],
      [
        ['Equipo', team?.name ?? '—'],
        ...(player ? [['Jugador', player.name]] : []),
        ['Analista', report.analyst || '—'],
        ['Partidos analizados', String(report.matchIds.length)],
        ['Estado', report.status],
        ['Actualizado', new Date(report.updatedAt).toLocaleString('es')],
        ...(report.context ? [['Contexto', report.context]] : []),
      ],
    ),
    new Paragraph({ spacing: { after: 200 }, children: [] }),
  ];

  for (const section of mod.sections) {
    const content = report.sections[section.key];
    if (!content?.trim()) continue;
    children.push(h2(section.title));
    children.push(...textBlock(content));
  }

  if (report.predictions.length) {
    children.push(h1('Predicciones y verificación'));
    children.push(
      table(
        ['Predicción', 'Resultado', 'Evidencia'],
        report.predictions.map((p) => [
          p.text,
          p.confirmed === null ? 'Pendiente' : p.confirmed ? 'Confirmada' : 'No confirmada',
          p.evidence ?? '',
        ]),
      ),
    );
    if (acc.rate !== null) {
      children.push(body(`Tasa de acierto de este informe: ${Math.round(acc.rate * 100)}% (${acc.confirmed}/${acc.checked} verificadas).`));
    }
  }

  const favs = events.filter((e) => e.favorite).sort((a, b) => a.t - b.t);
  if (favs.length) {
    children.push(h1('Clips de referencia'));
    children.push(
      table(
        ['Tiempo', 'Subprincipio', 'Zona', 'Resultado', 'Nota'],
        favs.map((e) => [
          `${fmtTime(e.t)}${e.tEnd ? `–${fmtTime(e.tEnd)}` : ''}`,
          subprincipleById(e.subprincipleId)?.name ?? '',
          [e.zoneFrom, e.zoneTo].filter(Boolean).join('→') || '—',
          e.outcome,
          e.label ?? e.notes ?? '',
        ]),
      ),
    );
  }

  const counts = countBySubprinciple(events).slice(0, 12);
  if (counts.length) {
    children.push(h1('Anexo · Datos de codificación'));
    children.push(
      table(
        ['Subprincipio', 'Acciones', 'Positivas', 'Negativas'],
        counts.map((c) => [c.label, String(c.count), String(c.positive), String(c.negative)]),
      ),
    );
  }

  const doc = new Document({
    creator: clubName,
    title: report.title,
    styles: { default: { document: { run: { font: BRAND.bodyFont, size: 21 } } } },
    sections: [
      {
        properties: { page: { margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${reportFileName(report)}.docx`);
}
