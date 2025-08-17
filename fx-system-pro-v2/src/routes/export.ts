import express from 'express';
import Excel from 'exceljs';
import { supabase } from '../supabase.js';
import { nextReportFileName } from '../services/report.js';

const router = express.Router();

router.get('/report.xlsx', async (req, res) => {
  const { from, to } = req.query;
  let query = supabase.from('positions').select('*');
  if (from) query = query.gte('open_time', from as string);
  if (to) query = query.lte('open_time', to as string);
  const { data: positions } = await query;

  const wb = new Excel.Workbook();
  const trades = wb.addWorksheet('Trades');
  trades.columns = [
    { header: 'symbol', key: 'symbol' },
    { header: 'side', key: 'side' },
    { header: 'entry', key: 'entry_price' },
    { header: 'sl', key: 'sl_price' },
    { header: 'tp1', key: 'tp1_price' },
    { header: 'tp2', key: 'tp2_price' },
    { header: 'tp3', key: 'tp3_price' },
    { header: 'open_time', key: 'open_time' },
    { header: 'close_time', key: 'close_time' },
    { header: 'pnl_r', key: 'pnl_r' },
    { header: 'status', key: 'status' },
    { header: 'strategy_id', key: 'strategy_id' }
  ];
  trades.addRows(positions || []);

  const stats = wb.addWorksheet('Stats');
  stats.addRow(['trades', positions?.length || 0]);

  const { fileName, seq, reportDate } = await nextReportFileName();
  const buffer = await wb.xlsx.writeBuffer();
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(Buffer.from(buffer));

  await supabase.from('reports').insert({ file_name: fileName, report_date: reportDate, seq });
});

export default router;
