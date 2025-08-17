import express from 'express';
import { randomUUID } from 'node:crypto';

const router = express.Router();
const store = new Map<string, any>();

router.post('/create', (req, res) => {
  const id = randomUUID();
  store.set(id, { id, meta: req.body, created_at: new Date().toISOString(), triggered: false });
  res.json({ id });
});

router.post('/heartbeat', (req, res) => {
  const id = req.body.id;
  const item = store.get(id);
  if (!item) return res.status(404).json({ error: 'not found' });
  item.triggered = true; // simplificato
  res.json({ status: 'ok', triggered: true });
});

router.get('/:id', (req, res) => {
  const item = store.get(req.params.id);
  if (!item) return res.status(404).json({ error: 'not found' });
  res.json(item);
});

export default router;
