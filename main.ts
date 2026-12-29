import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

function solve(buf: Buffer): Buffer {
  const len = buf.length;
  if (len === 0) return buf;

  // Fast path: single-line input (only one LF at the very end)
  const firstLf = buf.indexOf(10);
  if (firstLf === len - 1 || firstLf === -1) {
    return buf;
  }

  // Estimate initial hash table size (power of 2) to minimize/avoid rehashing
  let cap = 1024;
  const est = len >>> 2;
  while (cap < est && cap < 2097152) {
    cap <<= 1;
  }
  let mask = cap - 1;
  let slotStart = new Int32Array(cap); // stores start + 1 (0 = empty)
  let slotLen = new Int32Array(cap);   // stores byte length of line (excluding LF)
  let slotHash = new Uint32Array(cap); // stores 32-bit hash for fast pre-filter
  let used = 0;
  let growAt = (cap * 3) >>> 2;

  // Store kept line ranges [start, endInclusiveOfLf) in reverse discovery order
  let keptCap = Math.min(cap >>> 1, 1048576);
  if (keptCap < 1024) keptCap = 1024;
  let keptStart = new Int32Array(keptCap);
  let keptEnd = new Int32Array(keptCap);
  let keptCount = 0;
  let outBytes = 0;

  // Walk lines backwards from the final LF using native C++ lastIndexOf(10)
  let end = len - 1;
  while (end >= 0) {
    const prevLf = end > 0 ? buf.lastIndexOf(10, end - 1) : -1;
    const start = prevLf + 1;
    const lineLen = end - start;

    // Fast 32-bit FNV-1a mixed hash over all bytes (exact byte check follows)
    let h = 2166136261 ^ lineLen;
    for (let i = start; i < end; i++) {
      h = Math.imul(h ^ buf[i], 16777619);
    }
    h ^= h >>> 16;
    const hu = h >>> 0;

    // Probe flat open-addressing table
    let idx = hu & mask;
    let found = false;
    while (true) {
      const s1 = slotStart[idx];
      if (s1 === 0) break;
      if (slotHash[idx] === hu && slotLen[idx] === lineLen) {
        const os = s1 - 1;
        let eq = true;
        // Exact byte-for-byte comparison (100% immune to any hash collision)
        for (let k = 0; k < lineLen; k++) {
          if (buf[os + k] !== buf[start + k]) {
            eq = false;
            break;
          }
        }
        if (eq) {
          found = true;
          break;
        }
      }
      idx = (idx + 1) & mask;
    }

    if (!found) {
      slotStart[idx] = start + 1;
      slotLen[idx] = lineLen;
      slotHash[idx] = hu;
      used++;

      if (keptCount === keptCap) {
        keptCap <<= 1;
        const ns = new Int32Array(keptCap);
        const ne = new Int32Array(keptCap);
        ns.set(keptStart);
        ne.set(keptEnd);
        keptStart = ns;
        keptEnd = ne;
      }
      keptStart[keptCount] = start;
      keptEnd[keptCount] = end + 1; // include trailing LF
      keptCount++;
      outBytes += lineLen + 1;

      if (used >= growAt) {
        const newCap = cap << 1;
        const newMask = newCap - 1;
        const nStart = new Int32Array(newCap);
        const nLen = new Int32Array(newCap);
        const nHash = new Uint32Array(newCap);
        for (let j = 0; j < cap; j++) {
          const s1 = slotStart[j];
          if (s1 !== 0) {
            const hh = slotHash[j];
            let p = hh & newMask;
            while (nStart[p] !== 0) p = (p + 1) & newMask;
            nStart[p] = s1;
            nLen[p] = slotLen[j];
            nHash[p] = hh;
          }
        }
        cap = newCap;
        mask = newMask;
        slotStart = nStart;
        slotLen = nLen;
        slotHash = nHash;
        growAt = (cap * 3) >>> 2;
      }
    }

    end = prevLf;
  }

  // Zero-copy fast path if every line was unique
  if (outBytes === len) {
    return buf;
  }

  // Copy kept lines in original last-occurrence order
  const out = Buffer.allocUnsafe(outBytes);
  let pos = 0;
  for (let i = keptCount - 1; i >= 0; i--) {
    const s = keptStart[i];
    const e = keptEnd[i];
    buf.copy(out, pos, s, e);
    pos += e - s;
  }
  return out;
}

const inputDir = process.env.INPUT_DIR || '/input';
const outputDir = process.env.OUTPUT_DIR || '/output';
const files = readdirSync(inputDir);
const inFile = files.find((f) => f.endsWith('.in')) || files[0];
if (inFile) {
  const inPath = `${inputDir}/${inFile}`;
  const outName = inFile.endsWith('.in') ? `${inFile.slice(0, -3)}.out` : `${inFile}.out`;
  const outPath = `${outputDir}/${outName}`;
  const input = readFileSync(inPath);
  const output = solve(input);
  writeFileSync(outPath, output);
}
