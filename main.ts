// SOL 24h low call: make.fun entry for "Prediction: Solana's Lowest Price in the Next 24 Hours".
// Writes one line to /output/entry.txt: one exact predicted 24h low for SOL/USD plus the concrete reason.
// Gate: UTF-8, 1 to 180 characters, not only white space.
//
// Data: Binance public klines (SOLUSDT, no API key) from data-api.binance.vision.
//   node main.ts --refresh   fetches fresh 1h + 1d candles and rewrites data/snapshot.json (build time only)
//   node main.ts             computes the call from the committed snapshot: no network, reproducible
// A reasoned forecast for a writing contest, not financial advice.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };
type Snapshot = { source: string; fetchedAt: string; h1: unknown[][]; d1: unknown[][] };

const HERE = dirname(fileURLToPath(import.meta.url));
const SNAPSHOT = join(HERE, "data", "snapshot.json");
const API = "https://data-api.binance.vision/api/v3/klines?symbol=SOLUSDT";
const MAX_CHARS = 180;

async function refresh(): Promise<void> {
  const get = async (q: string) => {
    const r = await fetch(`${API}&${q}`, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`binance ${q}: HTTP ${r.status}`);
    return (await r.json()) as unknown[][];
  };
  const snap: Snapshot = {
    source: API,
    fetchedAt: new Date().toISOString(),
    h1: await get("interval=1h&limit=336"),
    d1: await get("interval=1d&limit=30"),
  };
  mkdirSync(dirname(SNAPSHOT), { recursive: true });
  writeFileSync(SNAPSHOT, JSON.stringify(snap) + "\n");
  console.log(`snapshot refreshed at ${snap.fetchedAt}: ${snap.h1.length} 1h, ${snap.d1.length} 1d candles`);
}

const toCandles = (rows: unknown[][]): Candle[] =>
  rows.map((r) => ({ t: Number(r[0]), o: +String(r[1]), h: +String(r[2]), l: +String(r[3]), c: +String(r[4]), v: +String(r[5]) }));

// Wilder-style average true range over the last n candles.
function atr(cs: Candle[], n: number): number {
  const trs = cs.slice(1).map((c, i) => Math.max(c.h - c.l, Math.abs(c.h - cs[i].c), Math.abs(c.l - cs[i].c)));
  const last = trs.slice(-n);
  return last.reduce((a, b) => a + b, 0) / last.length;
}

// Pivot lows: a candle whose low is the lowest of the `w` candles on each side.
function swingLows(cs: Candle[], w: number): Candle[] {
  const out: Candle[] = [];
  for (let i = w; i < cs.length - w; i++) {
    const win = cs.slice(i - w, i + w + 1);
    if (win.every((x) => x.l >= cs[i].l)) out.push(cs[i]);
  }
  return out;
}

const fmtDay = (t: number) =>
  new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function buildCall(snap: Snapshot): { line: string; why: Record<string, unknown> } {
  const h1 = toCandles(snap.h1);
  const d1 = toCandles(snap.d1);
  const spot = h1[h1.length - 1].c;
  const dAtr = atr(d1, 14);
  // Typical distance from spot to the next day's low is about 60% of a daily ATR; aim one notch deeper
  // than "typical" (a bold call) and snap to the swing low the market is most likely to sweep.
  const atrTarget = spot - 0.6 * dAtr;
  const lows = swingLows(h1, 6).filter((s) => s.l < spot);
  const pick = lows
    .map((s) => ({ s, d: Math.abs(s.l - atrTarget) }))
    .sort((a, b) => a.d - b.d)[0]?.s;
  const level = pick && Math.abs(pick.l - atrTarget) < 0.5 * dAtr ? pick.l : atrTarget;
  // A sweep prints a little under the pivot: 0.4% below it.
  const call = Math.floor(level * 0.996 * 100) / 100;
  const line = pick
    ? `SOL's 24h low: $${call.toFixed(2)}, a stop-run under the $${pick.l.toFixed(2)} ${fmtDay(pick.t)} swing low, one ${(dAtr).toFixed(2)}-dollar daily ATR leg off $${spot.toFixed(2)}.`
    : `SOL's 24h low: $${call.toFixed(2)}, 0.6 daily ATR ($${dAtr.toFixed(2)}) under $${spot.toFixed(2)} spot.`;
  return { line, why: { fetchedAt: snap.fetchedAt, spot, dailyAtr14: dAtr, atrTarget, pivot: pick, call } };
}

function checkGate(text: string): void {
  if (text.trim().length === 0) throw new Error("line is only white space");
  if ([...text].length > MAX_CHARS) throw new Error(`line is ${[...text].length} chars; gate allows ${MAX_CHARS}`);
  if (/\n/.test(text)) throw new Error("must be one line");
}

if (process.argv.includes("--refresh")) await refresh();
const snap = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as Snapshot;
const { line, why } = buildCall(snap);
checkGate(line);
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line, "utf8");
console.log(JSON.stringify(why));
console.log(`wrote ${[...line].length} chars: ${line}`);
