import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ENV } from './env.js';
import tradingviewRouter from './routes/tradingview.js';
import aiRouter from './routes/ai.js';
import apiRouter from './routes/api.js';
import exportRouter from './routes/export.js';
import positionsRouter from './routes/positions.js';
import monitorRouter from './routes/monitor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dashboardDir = path.join(rootDir, 'public', 'dashboard');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/dashboard', express.static(dashboardDir));
app.get(['/dashboard', '/dashboard/:rest(*)'], (_req, res) => {
  res.sendFile(path.join(dashboardDir, 'index.html'));
});

app.get('/', (_req, res) => res.redirect('/dashboard/'));

app.use('/webhook/tradingview', tradingviewRouter);
app.use('/api', apiRouter);
app.use('/export', exportRouter);
app.use('/ai', aiRouter);
app.use('/positions', positionsRouter);
app.use('/monitor', monitorRouter);

app.use((_, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(ENV.PORT, () => {
  console.log(`FX System Pro v2 server running on port ${ENV.PORT}`);
});
