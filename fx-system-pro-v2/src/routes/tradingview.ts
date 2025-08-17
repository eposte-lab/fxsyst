import express from 'express';
import { ENV } from '../env.js';
import { supabase } from '../supabase.js';
import { isReadyForAnalysis } from '../services/gating.js';
import { analyzeTrade, STRATEGY_SWEEP_CHOCH, STRATEGY_SR_BREAKOUT } from '../services/aiAnalyzer.js';
import { handlePriceHeartbeat } from '../services/priceBus.js';
import { log } from '../services/logger.js';

const router = express.Router();

router.use((req, res, next) => {
  const token = req.query.token;
  if (token !== ENV.WEBHOOK_SECRET) return res.status(401).json({ error: 'unauthorized' });
  if (req.body?.secret && req.body.secret !== ENV.WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
});

router.post('/', async (req, res) => {
  const body = req.body;
  if (!body.values && !body.strategy_id.startsWith('snapshot-')) {
    return res.status(400).json({ error: 'missing values' });
  }
  const { data: alert } = await supabase
    .from('alerts_raw')
    .insert({
      strategy_id: body.strategy_id,
      symbol: body.symbol,
      timeframe: body.timeframe,
      values: body.values || {},
      image_url: body.image_url,
      meta: body.meta || {},
      tv_time: body.tv_time ? new Date(body.tv_time * 1000).toISOString() : null
    })
    .select()
    .single();

  if (body.strategy_id.startsWith('snapshot-')) {
    await supabase.from('snapshots').insert({
      symbol: body.symbol,
      timeframe: body.timeframe,
      image_url: body.image_url,
      alert_id: alert.id
    });
    log('snapshot stored');
    return res.json({ status: 'ok', alertId: alert.id });
  }

  const gating = await isReadyForAnalysis(body.symbol, body.strategy_id);
  let analysisId: string | undefined;
  let positionId: string | undefined;
  if (gating.ready) {
    const strategyText = body.strategy_id === 'sweep-choch' ? STRATEGY_SWEEP_CHOCH : STRATEGY_SR_BREAKOUT;
    const analysis = await analyzeTrade({
      strategyId: body.strategy_id,
      strategyText,
      symbol: body.symbol,
      timeframe: body.timeframe,
      values: body.values,
      images: gating.snapshots.map((s: any) => s.url)
    });
    const { data: ana } = await supabase
      .from('analyses')
      .insert({
        alert_id: alert.id,
        strategy_id: body.strategy_id,
        analysis_md: analysis.analysis_md,
        decision_json: analysis.decision_json
      })
      .select()
      .single();
    analysisId = ana.id;
    const decision = analysis.decision_json.decision;
    if (decision === 'ENTER_LONG' || decision === 'ENTER_SHORT') {
      const { data: pos } = await supabase
        .from('positions')
        .insert({
          symbol: body.symbol,
          strategy_id: body.strategy_id,
          side: decision === 'ENTER_LONG' ? 'LONG' : 'SHORT',
          entry_price: analysis.decision_json.entry,
          sl_price: analysis.decision_json.stop_loss,
          tp1_price: analysis.decision_json.take_profit_1,
          tp2_price: analysis.decision_json.take_profit_2,
          tp3_price: analysis.decision_json.take_profit_3,
          risk_r: 1,
          size_units: 1
        })
        .select()
        .single();
      positionId = pos.id;
    }
  }

  res.json({ status: 'ok', alertId: alert.id, analysisId, positionId });
});

router.post('/price-heartbeat', async (req, res) => {
  await handlePriceHeartbeat(req.body);
  res.json({ status: 'ok' });
});

export default router;
