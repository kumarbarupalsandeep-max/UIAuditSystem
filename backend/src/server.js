import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
import { runAudit } from './scanner.js';
import { annotateScreenshots, sendHtml, sendPdf } from './reports.js';
import { validatePublicUrl } from './security.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const audits = new Map();
const running = new Set();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));
app.get('/api/health', (_req,res) => res.json({ status:'ok', service:'uiauditsystem-api', scanner:'playwright', timestamp:new Date().toISOString() }));
app.post('/api/audits', async (req,res) => {
  try {
    const target = await validatePublicUrl(req.body?.url);
    if (running.size >= 2) return res.status(429).json({ error:'Scanner is busy. Try again in a moment.' });
    const jobId = randomUUID();
    const record = { id:jobId, url:target.href, status:'queued', createdAt:new Date().toISOString(), score:null, issues:[], pages:[], screenshots:[], counts:{critical:0,high:0,medium:0,low:0}, summary:{pagesScanned:0,screenshotsCaptured:0,issueCount:0} };
    audits.set(jobId,record);
    running.add(jobId);
    res.status(202).json({ audit: { id:jobId, url:record.url, status:'running', createdAt:record.createdAt } });
    runAudit(target.href).then(async result => {
      await annotateScreenshots(result);
      audits.set(jobId,{...result,id:jobId});
    }).catch(error => audits.set(jobId,{...record,status:'failed',error:error.message})).finally(() => running.delete(jobId));
  } catch(error) { res.status(400).json({ error:error.message || 'Unable to start audit.' }); }
});
app.get('/api/audits', (_req,res) => {
  res.json({ items:[...audits.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(({screenshots,annotatedScreenshots,issues,...item})=>({...item,issueCount:issues?.length || 0})) });
});
app.get('/api/audits/:id', (req,res) => {
  const audit=audits.get(req.params.id);
  if(!audit) return res.status(404).json({error:'Audit not found.'});
  res.json({audit});
});
app.get('/api/audits/:id/report.json', (req,res) => {
  const audit=audits.get(req.params.id); if(!audit) return res.status(404).json({error:'Audit not found.'});
  res.setHeader('Content-Disposition',`attachment; filename="ui-audit-${audit.id}.json"`); res.json(audit);
});
app.get('/api/audits/:id/report.html', (req,res) => {
  const audit=audits.get(req.params.id); if(!audit) return res.status(404).json({error:'Audit not found.'}); sendHtml(res,audit);
});
app.get('/api/audits/:id/report.pdf', (req,res) => {
  const audit=audits.get(req.params.id); if(!audit) return res.status(404).json({error:'Audit not found.'}); sendPdf(res,audit);
});
app.use((err,_req,res,_next) => { console.error(err); res.status(500).json({error:'Unexpected server error.'}); });
app.use((req,res) => res.status(404).json({error:'Route not found',path:req.path}));
app.listen(port,()=>console.log(`UI Audit API listening on http://localhost:${port}`));
