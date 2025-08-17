import { supabase } from '../supabase.js';

export async function isReadyForAnalysis(symbol: string, strategyId: string) {
  // Example: require snapshots 15 and 60 for demo
  const required = ['15', '60'];
  const { data } = await supabase
    .from('snapshots')
    .select('timeframe, image_url')
    .eq('symbol', symbol)
    .order('created_at', { ascending: false });
  const snapshots = (data || []).reduce((acc: any[], s) => {
    if (!acc.find((a) => a.tf === s.timeframe)) acc.push({ tf: s.timeframe, url: s.image_url });
    return acc;
  }, []);
  const missing = required.filter((tf) => !snapshots.find((s) => s.tf === tf));
  return { ready: missing.length === 0, missing, snapshots };
}
