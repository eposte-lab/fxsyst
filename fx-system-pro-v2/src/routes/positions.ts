import express from 'express';
import { supabase } from '../supabase.js';

const router = express.Router();

router.get('/open', async (_req, res) => {
  const { data } = await supabase.from('positions').select('*').eq('status', 'OPEN');
  res.json(data);
});

router.post('/:id/close', async (req, res) => {
  const id = req.params.id;
  const price = req.body.price;
  const { data } = await supabase
    .from('positions')
    .update({ status: 'CLOSED', close_time: new Date().toISOString(), pnl_r: req.body.pnl_r ?? 0, exit_price: price })
    .eq('id', id)
    .select();
  res.json(data);
});

router.get('/:id', async (req, res) => {
  const id = req.params.id;
  const { data } = await supabase.from('positions').select('*').eq('id', id).single();
  res.json(data);
});

export default router;
