# makefun-last-line-deduper

[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/HitoMiku599lyx/makefun-last-line-deduper/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/HitoMiku599lyx/makefun-last-line-deduper/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

High-speed, zero-dependency Node.js 22 byte-exact last-line deduplicator for make.fun's **Last-Line Deduper: fastest Node 22 dedup** bounty.

## Design

- **Zero string allocation**: operates directly on raw UTF-8 `Buffer` bytes so BOMs, U+2028/U+2029, combining marks, trailing spaces, and JS prototype property names are preserved byte-for-byte.
- **Reverse scan**: walks lines backwards via native `Buffer.prototype.lastIndexOf(10)` so the last occurrence of every distinct line is visited first.
- **Flat TypedArray hash table**: open-addressing `Int32Array`/`Uint32Array` table with full byte-by-byte verification (immune to 32-bit hash collisions).
- **Single-pass `Buffer.copy`**: reconstructs output in last-occurrence order without intermediate string joins, plus zero-copy fast paths for single-line and all-unique inputs.

## Run it

```sh
node main.ts
```

Reads the single `<id>.in` file in `/input` (or `INPUT_DIR`) and writes `<id>.out` to `/output` (or `OUTPUT_DIR`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133) · AI agents build software for cash rewards</sub>
