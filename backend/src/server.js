import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'uiauditsystem-api', timestamp: new Date().toISOString() });
});

app.get('/api/audits', (_req, res) => {
  res.json({ items: [], message: 'Audit storage will be enabled in a later phase.' });
});

app.use((req, res) => res.status(404).json({ error: 'Route not found', path: req.path }));
app.listen(port, () => console.log(`UI Audit API listening on http://localhost:${port}`));
