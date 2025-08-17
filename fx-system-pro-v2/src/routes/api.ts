import express from 'express';
import { supabase } from '../supabase.js';

const router = express.Router();

router.get('/debug/supabase', async (_req, res) => {
  const { data } = await supabase.from('alerts_raw').select('*').order('created_at', { ascending: false }).limit(10);
  res.json(data);
});

router.post('/debug/insert-alert', async (_req, res) => {
  const { data } = await supabase.from('alerts_raw').insert({ strategy_id: 'debug', symbol: 'TEST', timeframe: '1' }).select();
  res.json(data);
});

router.get('/dashboard/overview', async (_req, res) => {
  const { data: positions } = await supabase.from('positions').select('*').eq('status', 'OPEN');
  const { data: alerts } = await supabase.from('alerts_raw').select('*').order('created_at', { ascending: false }).limit(5);
  const { data: analyses } = await supabase.from('analyses').select('*').order('created_at', { ascending: false }).limit(5);
  res.json({ open_positions: positions?.length || 0, alerts, analyses });
});

router.get('/dashboard/calendar', async (req, res) => {
  const from = req.query.from as string | undefined;
  const to = req.query.to as string | undefined;
  let query = supabase.from('v_positions_daily').select('*');
  if (from) query = query.gte('day', from);
  if (to) query = query.lte('day', to);
  const { data } = await query;
  res.json(data);
});

export default router;
