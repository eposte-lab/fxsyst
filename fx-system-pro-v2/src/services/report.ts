import { supabase } from '../supabase.js';

export async function nextReportFileName(date = new Date()) {
  const reportDate = date.toISOString().slice(0, 10);
  const { data } = await supabase
    .from('reports')
    .select('seq')
    .eq('report_date', reportDate)
    .order('seq', { ascending: false })
    .limit(1);
  const seq = (data?.[0]?.seq || 0) + 1;
  const fileName = `fx_report_${reportDate}_${String(seq).padStart(3, '0')}.xlsx`;
  return { fileName, seq, reportDate };
}
