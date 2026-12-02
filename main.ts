import { BPS, runBars } from './vendor/makefun-bars.ts';
import type { OrderInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const PROBE_BPS = 2_500n;
const ADD_BPS = 50n;
const ARM_BPS = 100n;
const TRAIL_BPS = 100n;
const HARD_STOP_BPS = 200n;
const LOSS_LOCK_BPS = 150n;
const MAX_BUYS = 3;
const MAX_SLIPPAGE_BPS = 10_000;

let reference: bigint | undefined;
let peak = 0n;
let buys = 0;
let buyLocked = false;
let added = false;
let exiting = false;
let exited = false;
let reentered = false;

await runBars({
  onBatch(state, batch) {
    if (state.warmingUp) return;

    const startingEquity = BigInt(state.hello.capital.quote_units);
    if (state.equity * BPS <= startingEquity * (BPS - LOSS_LOCK_BPS)) {
      buyLocked = true;
    }

    const bar = batch.bars.find((item) => item.symbol === SYMBOL);
    if (!bar) return;

    const close = BigInt(bar.c);
    const position = state.positions.get(SYMBOL);

    function buy(budget: bigint): OrderInput[] {
      if (buyLocked || buys >= MAX_BUYS) return [];
      const room = state.weightRoom(SYMBOL);
      const amount = budget < room ? budget : room;
      if (amount < BigInt(state.hello.fees.min_notional_quote_units)) return [];

      buys += 1;
      return [{
        side: 'buy',
        symbol: SYMBOL,
        notional_quote_units: amount,
        max_slippage_bps: MAX_SLIPPAGE_BPS,
      }];
    }

    if (reference === undefined) {
      reference = close;
      peak = close;
      return buy(state.cash * PROBE_BPS / BPS);
    }

    if (position) {
      if (!exiting && close > peak) peak = close;
      const hardStop = close * BPS <= reference * (BPS - HARD_STOP_BPS);
      const trailArmed = peak * BPS >= reference * (BPS + ARM_BPS);
      const trailHit = close * BPS <= peak * (BPS - TRAIL_BPS);

      if (exiting || hardStop || (trailArmed && trailHit)) {
        exiting = true;
        return [{
          side: 'sell',
          symbol: SYMBOL,
          qty: position.qty,
          max_slippage_bps: MAX_SLIPPAGE_BPS,
        }];
      }

      if (!added && !reentered && close * BPS >= reference * (BPS + ADD_BPS)) {
        const orders = buy(state.cash);
        added = orders.length > 0;
        return orders;
      }
      return;
    }

    if (exiting) {
      exiting = false;
      exited = true;
    }

    if (exited && !reentered && close > peak) {
      const orders = buy(state.cash);
      if (orders.length > 0) {
        reentered = true;
        // Measure the new ride's hard stop and trail activation from the breakout close.
        reference = close;
        peak = close;
      }
      return orders;
    }
  },
});
