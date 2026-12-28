import PDFDocument from 'pdfkit';
import sharp from 'sharp';

export async function annotateScreenshots(audit) {
  const marked = [];
  for (const shot of audit.screenshots || []) {
    try {
      const meta = await sharp(Buffer.from(shot.image,'base64')).metadata();
      const w = Math.min(meta.width || 1200, 1800), h = Math.min(meta.height || 900, 5000);
      const svg = Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="${Math.max(0,w-10)}" height="${Math.max(0,h-10)}" fill="none" stroke="#ff3030" stroke-width="8"/><rect x="12" y="12" width="190" height="34" rx="6" fill="#b91c1c"/><text x="24" y="35" font-family="Arial" font-size="17" fill="white">AUDIT EVIDENCE</text></svg>`);
      const output = await sharp(Buffer.from(shot.image,'base64')).composite([{ input: svg }]).png().toBuffer();
      marked.push({ ...shot, annotatedImage: output.toString('base64') });
    } catch { marked.push({ ...shot, annotatedImage: shot.image }); }
  }
  audit.annotatedScreenshots = marked;
  return audit;
}
export function sendPdf(res, audit) {
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition',`attachment; filename="ui-audit-${audit.id}.pdf"`);
  const doc = new PDFDocument({ margin: 48, size: 'A4', bufferPages: true });
  doc.pipe(res);
  doc.fontSize(22).fillColor('#172554').text('Website UI Audit Report');
  doc.moveDown(.4).fontSize(10).fillColor('#475569').text(audit.url);
  doc.text(`Generated: ${audit.createdAt} | Duration: ${Math.round(audit.durationMs/1000)} sec`);
  doc.moveDown().fontSize(18).fillColor('#111827').text(`UI Score: ${audit.score}/100`);
  doc.fontSize(11).fillColor('#334155').text(`Pages scanned: ${audit.summary.pagesScanned} | Screenshots: ${audit.summary.screenshotsCaptured} | Issues: ${audit.summary.issueCount}`);
  doc.moveDown().fontSize(14).text('Severity summary');
  for (const [key,value] of Object.entries(audit.counts || {})) doc.fontSize(10).text(`${key.toUpperCase()}: ${value}`);
  doc.moveDown().fontSize(14).text('Findings');
  for (const item of audit.issues || []) {
    if (doc.y > 700) doc.addPage();
    doc.moveDown(.5).fontSize(11).fillColor('#991b1b').text(`[${item.severity.toUpperCase()}] ${item.title}`);
    doc.fontSize(9).fillColor('#334155').text(`${item.category} | ${item.pageUrl}`);
    doc.text(item.description);
    if (item.recommendation) doc.fillColor('#166534').text(`Suggested fix: ${item.recommendation}`);
  }
  doc.end();
}
export function sendHtml(res, audit) {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rows = (audit.issues || []).map(x => `<tr><td>${esc(x.severity)}</td><td>${esc(x.category)}</td><td>${esc(x.title)}</td><td>${esc(x.description)}</td><td>${esc(x.pageUrl)}</td><td>${esc(x.recommendation)}</td></tr>`).join('');
  res.type('html').send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>UI Audit Report</title><style>body{font:14px Arial;margin:32px;color:#172033}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:9px;text-align:left}th{background:#edf2f7}h1{color:#234}</style></head><body><h1>Website UI Audit Report</h1><p>${esc(audit.url)}</p><h2>Score: ${audit.score}/100</h2><p>Pages: ${audit.summary.pagesScanned} | Issues: ${audit.summary.issueCount}</p><table><thead><tr><th>Severity</th><th>Category</th><th>Finding</th><th>Description</th><th>Page</th><th>Recommendation</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
}
