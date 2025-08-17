import { chatJSON } from './aiClient.js';
import { log } from './logger.js';

export const STRATEGY_SWEEP_CHOCH = `PLACEHOLDER_STRATEGY_TEXT_SWEEP_CHOCH`;
export const STRATEGY_SR_BREAKOUT = `PLACEHOLDER_STRATEGY_TEXT_SR_TREND_FLOW_BREAKOUT`;

interface AnalyzeParams {
  strategyId: string;
  strategyText: string;
  symbol: string;
  timeframe: string;
  values: Record<string, unknown>;
  images: string[];
}

export async function analyzeTrade(params: AnalyzeParams) {
  const schema = {
    type: 'object',
    properties: {
      analysis_md: { type: 'string' },
      decision_json: {
        type: 'object',
        properties: {
          decision: { type: 'string', enum: ['ENTER_LONG', 'ENTER_SHORT', 'SKIP'] },
          entry: { type: ['number', 'null'] },
          stop_loss: { type: ['number', 'null'] },
          take_profit_1: { type: ['number', 'null'] },
          take_profit_2: { type: ['number', 'null'] },
          take_profit_3: { type: ['number', 'null'] },
          market_phase: { type: 'string' },
          rr_table: {
            type: 'object',
            properties: {
              tp1: { type: ['number', 'null'] },
              tp2: { type: ['number', 'null'] },
              tp3: { type: ['number', 'null'] }
            }
          },
          notes: { type: 'array', items: { type: 'string' } }
        },
        required: ['decision', 'rr_table', 'notes']
      }
    },
    required: ['analysis_md', 'decision_json']
  } as const;

  const system = 'You are an assistant that analyses Forex alerts.';
  const textPart = {
    type: 'text',
    text: `Strategy:\n${params.strategyText}\n\nSymbol: ${params.symbol} TF: ${params.timeframe}\nValues: ${JSON.stringify(params.values)}`
  };
  const imageParts = params.images.map(url => ({ type: 'image_url', image_url: { url } }));
  try {
    const result = await chatJSON(system, [textPart, ...imageParts], schema);
    return result;
  } catch (err) {
    log('analyzeTrade fallback', err);
    return {
      analysis_md: 'Analysis failed',
      decision_json: {
        decision: 'SKIP',
        entry: null,
        stop_loss: null,
        take_profit_1: null,
        take_profit_2: null,
        take_profit_3: null,
        market_phase: 'unknown',
        rr_table: { tp1: null, tp2: null, tp3: null },
        notes: ['error']
      }
    };
  }
}
