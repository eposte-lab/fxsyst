# FX SYSTEM PRO v2

Sistema dimostrativo per la gestione di alert TradingView, analisi AI e simulazione di trade Forex.

## Requisiti
- Node.js >= 20 (consigliato 22)
- Supabase (Postgres)
- Chiavi OpenAI

## Setup

```bash
cd fx-system-pro-v2
cp .env.example .env
npm install
npm run dev
```

## Endpoint principali
- `GET /health` – verifica rapido
- `POST /webhook/tradingview?token=...` – ricezione alert/snapshot
- `POST /webhook/tradingview/price-heartbeat?token=...` – aggiornamento prezzo
- `GET /export/report.xlsx` – esportazione report Excel

## Collaudo

```bash
# 1. Health
curl -s http://localhost:3001/health

# 2. Errore auth
curl -s -X POST "http://localhost:3001/webhook/tradingview?token=SBAGLIATO" \
  -H "Content-Type: application/json" -d '{"strategy_id":"ping","symbol":"TEST"}'

# 3. Snapshots TF
SECRET="<WEBHOOK_SECRET>"
curl -s -X POST "http://localhost:3001/webhook/tradingview?token=$SECRET" \
  -H "Content-Type: application/json" \
  -d '{"strategy_id":"snapshot-15","symbol":"EURUSD","timeframe":"15","image_url":"https://dummyimage.com/800x600/555/fff.png"}'

curl -s -X POST "http://localhost:3001/webhook/tradingview?token=$SECRET" \
  -H "Content-Type: application/json" \
  -d '{"strategy_id":"snapshot-60","symbol":"EURUSD","timeframe":"60","image_url":"https://dummyimage.com/800x600/777/fff.png"}'

# 4. Alert principale
curl -s -X POST "http://localhost:3001/webhook/tradingview?token=$SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "strategy_id":"sweep-choch",
    "symbol":"EURUSD",
    "timeframe":"5",
    "values":{"rsi5":62,"atr5_pct":0.00025,"atr14_h1_pct":0.0004,"adr20_consumed_pct":0.6,
              "ema21_h1":1.0930,"ema55_h1":1.0920,"tickvol":1500,"vol_ma20":1100,"close":1.0932,"spread_mult":1.1,"poi_macro":1},
    "image_url":"https://dummyimage.com/800x600/333/fff.png"
  }'

# 5. Price heartbeat
curl -s -X POST "http://localhost:3001/webhook/tradingview/price-heartbeat?token=$SECRET" \
  -H "Content-Type: application/json" \
  -d '{"symbol":"EURUSD","timeframe":"1","values":{"close":1.1000,"high":1.1015,"low":1.0985}}'

# 6. Export
open "http://localhost:3001/export/report.xlsx"
```

## Struttura
Vedi commenti nei sorgenti per dettagli sulle singole parti.
