# BTC One Ride

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/QGYB/makefun-btc-race-24h-1800-v2/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/QGYB/makefun-btc-race-24h-1800-v2/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

## Why this design works

A 25% probe limits initial exposure. A close 0.5% above the opening reference commits the remaining available cash. A 2% hard stop protects the position from a move against that reference. Once the peak close reaches 1% above the reference, a 1% trailing stop follows the peak. The position can ride a sustained move without a profit target or hold timer.

After an exit, a close above the previous peak can trigger one full-size re-entry and reset the stop reference. The bot sends at most three buy orders and permanently blocks further buys if equity falls 1.5% below its starting value.
