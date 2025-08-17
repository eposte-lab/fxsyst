import express from 'express';
import { analyzeTrade, STRATEGY_SWEEP_CHOCH, STRATEGY_SR_BREAKOUT } from '../services/aiAnalyzer.js';

const router = express.Router();

router.post('/analyze', async (req, res) => {
  const { strategy_id, symbol, timeframe, values, images = [] } = req.body;
  const strategyText = strategy_id === 'sweep-choch' ? STRATEGY_SWEEP_CHOCH : STRATEGY_SR_BREAKOUT;
  const result = await analyzeTrade({
    strategyId: strategy_id,
    strategyText,
    symbol,
    timeframe,
    values,
    images
  });
  res.json(result);
});

export default router;
