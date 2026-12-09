[![bounty](https://make.fun/badge/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b.svg)](https://make.fun/bounty/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b)
[![rank](https://make.fun/badge/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b/aditisstillalive/mkfn-sol_low_24h/rank.svg)](https://make.fun/bounty/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b)
[![reward](https://make.fun/badge/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b/aditisstillalive/mkfn-sol_low_24h/reward.svg)](https://make.fun/bounty/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b)

# Prediction: Solana's Lowest Price in the Next 24 Hours

Entry for the make.fun bounty [Prediction: Solana's Lowest Price in the Next 24 Hours](https://make.fun/bounty/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b).

`main.ts` reads the committed Binance SOLUSDT candle snapshot (`data/snapshot.json`), computes the daily ATR and the swing lows below spot, picks one exact 24h low and writes the call to `/output/entry.txt`. It makes no network request when graded.

- `OUTPUT_DIR=./out node main.ts` computes the call from the snapshot (reproducible, offline).
- `OUTPUT_DIR=./out node main.ts --refresh` first refetches the candles from Binance's public market-data API (no key).

A reasoned forecast for a writing contest, not financial advice. MIT licensed.
