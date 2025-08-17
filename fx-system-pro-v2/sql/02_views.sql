create view v_positions_daily as
select
  date_trunc('day', coalesce(close_time, open_time))::date as day,
  count(*) as trades,
  sum(pnl_r) as net_r,
  avg(pnl_r) as avg_r
from positions
group by 1
order by 1 desc;

create view v_alerts_recent as
select a.*, s.image_url as snapshot_url, an.analysis_md
from alerts_raw a
left join snapshots s on s.alert_id = a.id
left join analyses an on an.alert_id = a.id
order by a.created_at desc
limit 50;
