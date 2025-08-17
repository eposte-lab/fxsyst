import { supabase } from '../supabase.js';
import { log } from './logger.js';

interface Heartbeat {
  symbol: string;
  timeframe: string;
  values: { close: number; high: number; low: number };
}

export async function handlePriceHeartbeat(hb: Heartbeat) {
  await supabase.from('ticks').insert({
    symbol: hb.symbol,
    timeframe: hb.timeframe,
    close: hb.values.close,
    high: hb.values.high,
    low: hb.values.low
  });

  const { data: positions } = await supabase
    .from('positions')
    .select('*')
    .eq('symbol', hb.symbol)
    .eq('status', 'OPEN');

  for (const pos of positions || []) {
    let newStatus = pos.status;
    let closeTime: string | null = null;
    let pnl = pos.pnl_r;
    if (pos.side === 'LONG') {
      if (hb.values.low <= pos.sl_price) {
        newStatus = 'CLOSED';
        pnl = -1;
      } else if (hb.values.high >= pos.tp3_price) {
        newStatus = 'CLOSED';
        pnl = 3;
      }
    } else if (pos.side === 'SHORT') {
      if (hb.values.high >= pos.sl_price) {
        newStatus = 'CLOSED';
        pnl = -1;
      } else if (hb.values.low <= pos.tp3_price) {
        newStatus = 'CLOSED';
        pnl = 3;
      }
    }
    if (newStatus !== pos.status) {
      closeTime = new Date().toISOString();
      await supabase
        .from('positions')
        .update({ status: newStatus, close_time: closeTime, pnl_r: pnl })
        .eq('id', pos.id);
      log('Position updated', pos.id, newStatus);
    }
  }
}
