import type { ExportCtx } from './exportDocx';
import { moduleFor } from '../data/reportTemplates';
import { BRAND } from '../brand';
import { fmtTime } from './stats';
import { subprincipleById } from '../data/taxonomy';

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c] as string);

const block = (raw: string) => {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  let html = '';
  let inList = false;
  for (const l of lines) {
    const isBullet = l.startsWith('- ') || l.startsWith('• ');
    if (isBullet && !inList) {
      html += '<ul>';
      inList = true;
    }
    if (!isBullet && inList) {
      html += '</ul>';
      inList = false;
    }
    html += isBullet ? `<li>${esc(l.slice(2))}</li>` : `<p>${esc(l)}</p>`;
  }
  if (inList) html += '</ul>';
  return html;
};

/** Abre una vista imprimible con la identidad RC; el usuario guarda como PDF desde el diálogo del navegador. */
export function exportReportPdf(ctx: ExportCtx) {
  const { report, events, teams, players, clubName } = ctx;
  const mod = moduleFor(report.type);
  const team = teams.find((t) => t.id === report.teamId);
  const player = players.find((p) => p.id === report.playerId);
  const favs = events.filter((e) => e.favorite).sort((a, b) => a.t - b.t);

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>${esc(report.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,600;1,700&family=Montserrat:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  @page { margin: 18mm 16mm; }
  body { font-family: '${BRAND.bodyFont}', sans-serif; color: ${BRAND.tinta}; font-size: 10.5pt; line-height: 1.5; }
  .club { text-align:center; letter-spacing:.28em; font-size:8pt; font-weight:700; color:${BRAND.dorado}; }
  h1.title { font-family:'${BRAND.headingFont}', serif; font-style:italic; color:${BRAND.vinotinto}; text-align:center; font-size:26pt; margin:.2em 0; }
  .sub { text-align:center; color:#777; font-size:9pt; margin-bottom:1.4em; }
  h2 { font-family:'${BRAND.headingFont}', serif; font-style:italic; color:${BRAND.dorado}; font-size:15pt; margin:1.4em 0 .4em; border-bottom:1px solid #eee; }
  h3 { font-family:'${BRAND.headingFont}', serif; font-style:italic; color:${BRAND.vinotinto}; font-size:17pt; margin:1.6em 0 .4em; }
  table { width:100%; border-collapse:collapse; margin:.6em 0; font-size:9.5pt; }
  th { background:${BRAND.vinotinto}; color:#fff; text-align:left; padding:6px 8px; font-weight:600; }
  td { border:1px solid #eee; padding:6px 8px; vertical-align:top; }
  ul { margin:.3em 0 .6em 1.1em; } li { margin:.15em 0; }
  p { margin:.35em 0; }
  .print-hint { position:fixed; top:8px; right:8px; font-size:9pt; color:#999; }
  @media print { .print-hint { display:none; } }
</style></head><body>
<div class="print-hint">Usa Imprimir → Guardar como PDF</div>
<div class="club">${esc(clubName.toUpperCase())}</div>
<h1 class="title">${esc(report.title)}</h1>
<div class="sub">${esc(mod.name)}</div>
<table><tr><th>Campo</th><th>Detalle</th></tr>
<tr><td>Equipo</td><td>${esc(team?.name ?? '—')}</td></tr>
${player ? `<tr><td>Jugador</td><td>${esc(player.name)}</td></tr>` : ''}
<tr><td>Analista</td><td>${esc(report.analyst || '—')}</td></tr>
<tr><td>Partidos analizados</td><td>${report.matchIds.length}</td></tr>
<tr><td>Estado</td><td>${esc(report.status)}</td></tr>
<tr><td>Actualizado</td><td>${esc(new Date(report.updatedAt).toLocaleString('es'))}</td></tr>
${report.context ? `<tr><td>Contexto</td><td>${esc(report.context)}</td></tr>` : ''}
</table>
${mod.sections
  .filter((s) => report.sections[s.key]?.trim())
  .map((s) => `<h2>${esc(s.title)}</h2>${block(report.sections[s.key])}`)
  .join('')}
${
  report.predictions.length
    ? `<h3>Predicciones y verificación</h3><table><tr><th>Predicción</th><th>Resultado</th><th>Evidencia</th></tr>${report.predictions
        .map(
          (p) =>
            `<tr><td>${esc(p.text)}</td><td>${p.confirmed === null ? 'Pendiente' : p.confirmed ? 'Confirmada' : 'No confirmada'}</td><td>${esc(
              p.evidence ?? '',
            )}</td></tr>`,
        )
        .join('')}</table>`
    : ''
}
${
  favs.length
    ? `<h3>Clips de referencia</h3><table><tr><th>Tiempo</th><th>Subprincipio</th><th>Zona</th><th>Resultado</th><th>Nota</th></tr>${favs
        .map(
          (e) =>
            `<tr><td>${fmtTime(e.t)}${e.tEnd ? `–${fmtTime(e.tEnd)}` : ''}</td><td>${esc(
              subprincipleById(e.subprincipleId)?.name ?? '',
            )}</td><td>${esc([e.zoneFrom, e.zoneTo].filter(Boolean).join('→') || '—')}</td><td>${esc(e.outcome)}</td><td>${esc(
              e.label ?? e.notes ?? '',
            )}</td></tr>`,
        )
        .join('')}</table>`
    : ''
}
<script>window.addEventListener('load', () => setTimeout(() => window.print(), 700));</script>
</body></html>`;

  const w = window.open('', '_blank');
  if (!w) {
    alert('El navegador bloqueó la ventana emergente. Permite las ventanas emergentes para exportar a PDF.');
    return;
  }
  w.document.write(html);
  w.document.close();
}
