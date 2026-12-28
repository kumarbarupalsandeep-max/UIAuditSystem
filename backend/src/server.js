import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
import { analyzeWithAI } from './ai.js';
import { connectDatabase, saveAudit, listAudits, findAudit } from './database.js';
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
    await saveAudit(record).catch(err=>console.warn('Audit persistence unavailable:',err.message));
    running.add(jobId);
    res.status(202).json({ audit: { id:jobId, url:record.url, status:'running', createdAt:record.createdAt } });
    runAudit(target.href).then(async result => {
      await annotateScreenshots(result);
      try { result.ai = await analyzeWithAI(result); if (result.ai.enabled) result.issues.push(...result.ai.findings); }
      catch (error) { result.ai = { enabled:true, error:error.message }; }
      result.counts = {critical:0,high:0,medium:0,low:0};
      for (const finding of result.issues) result.counts[finding.severity] = (result.counts[finding.severity] || 0) + 1;
      result.summary.issueCount = result.issues.length;
      result.score = Math.max(0,Math.round(100-result.counts.critical*15-result.counts.high*8-result.counts.medium*3-result.counts.low));
      const completed = {...result,id:jobId}; audits.set(jobId,completed);
      await saveAudit(completed).catch(err=>console.warn('Audit persistence unavailable:',err.message));
    }).catch(async error => { const failed={...record,status:'failed',error:error.message};audits.set(jobId,failed);await saveAudit(failed).catch(()=>{}); }).finally(() => running.delete(jobId));
  } catch(error) { res.status(400).json({ error:error.message || 'Unable to start audit.' }); }
});
app.get('/api/audits', async (_req,res) => {
  const stored=await listAudits().catch(()=>null);
  const items=(stored || [...audits.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))).map(({screenshots,annotatedScreenshots,issues,...item})=>({...item,issueCount:issues?.length ?? item.summary?.issueCount ?? 0}));
  res.json({items});
});
app.get('/api/audits/:id', async (req,res) => {
  const audit=audits.get(req.params.id) || await findAudit(req.params.id).catch(()=>null);
  if(!audit) return res.status(404).json({error:'Audit not found.'});
  res.json({audit});
});
app.get('/api/audits/:id/report.json', async (req,res) => {
  const audit=audits.get(req.params.id) || await findAudit(req.params.id).catch(()=>null); if(!audit) return res.status(404).json({error:'Audit not found.'});
  res.setHeader('Content-Disposition',`attachment; filename="ui-audit-${audit.id}.json"`); res.json(audit);
});
app.get('/api/audits/:id/report.html', async (req,res) => {
  const audit=audits.get(req.params.id) || await findAudit(req.params.id); if(!audit) return res.status(404).json({error:'Audit not found.'}); sendHtml(res,audit);
});
app.get('/api/audits/:id/report.pdf', async (req,res) => {
  const audit=audits.get(req.params.id) || await findAudit(req.params.id); if(!audit) return res.status(404).json({error:'Audit not found.'}); sendPdf(res,audit);
});
app.use((err,_req,res,_next) => { console.error(err); res.status(500).json({error:'Unexpected server error.'}); });
app.use((req,res) => res.status(404).json({error:'Route not found',path:req.path}));
connectDatabase().catch(error=>console.warn('MongoDB not connected; using in-memory audit history:',error.message));
app.listen(port,()=>console.log(`UI Audit API listening on http://localhost:${port}`));
