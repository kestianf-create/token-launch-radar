# token-launch-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/kestianf-create/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/kestianf-create/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A deterministic offline token-launch radar built for make.fun's token-radar-01 bounty. It ranks pre-token protocols by a risk-adjusted implied token claim, validates the valuation model against token-linked peers, and turns the same rows into costed farm plans with TVL-pro-rata scenario economics.

The static dashboard reconciles all 758 input rows, separates live-token peers from pre-token candidates and excluded derivatives/custody rows, exposes sortable and filterable board/peer/audit views, and verifies the browser-rendered board rows against the SHA-256 hash written by `main.ts`.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
```

Then open `out/dashboard/index.html` in a browser. The program uses Node 22 and the standard library only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mse0yzw9&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
