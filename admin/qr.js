// QR codes (model 2, bytes, error correction M, versions 1 to 10): enough for a link of up to 213 letters. Made here, so no link is sent to anybody.
const CHECK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]; // per version: check bytes in a block, number of blocks
const raw = (v) => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n; };
const times = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) z = ((z << 1) ^ ((z >>> 7) * 0x11d)) ^ (((y >>> i) & 1) * x); return z; };
const divisor = (n) => { const d = new Array(n - 1).fill(0).concat(1); let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { d[j] = times(d[j], root); if (j + 1 < n) d[j] ^= d[j + 1]; } root = times(root, 2); } return d; };
const rest = (data, d) => { const r = d.map(() => 0); data.forEach((b) => { const f = b ^ r.shift(); r.push(0); d.forEach((c, i) => { r[i] ^= times(c, f); }); }); return r; };

/** The text as rows of true (dark) and false */
export const qr = (text) => {
    const bytes = [...new TextEncoder().encode(text)], room = (v) => Math.floor(raw(v) / 8) - CHECK[v] * BLOCKS[v];
    const v = Array.from({ length: 10 }, (_, i) => i + 1).find((n) => 4 + (n < 10 ? 8 : 16) + bytes.length * 8 <= room(n) * 8);
    if (!v) throw new Error('too long');
    const bits = [], add = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push((n >>> i) & 1); };
    add(4, 4); add(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => add(b, 8));
    add(0, Math.min(4, room(v) * 8 - bits.length)); add(0, (8 - (bits.length % 8)) % 8);
    for (let pad = 0xec; bits.length < room(v) * 8; pad ^= 0xfd) add(pad, 8);
    const words = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));

    const all = Math.floor(raw(v) / 8), short = BLOCKS[v] - (all % BLOCKS[v]), len = Math.floor(all / BLOCKS[v]) - CHECK[v], d = divisor(CHECK[v]), blocks = [];
    for (let i = 0, k = 0; i < BLOCKS[v]; i++) { const data = words.slice(k, k + len + (i < short ? 0 : 1)); k += data.length; blocks.push([data, rest(data, d)]); }
    const stream = [];
    for (let i = 0; i <= len; i++) blocks.forEach(([data]) => { if (i < data.length) stream.push(data[i]); });
    for (let i = 0; i < CHECK[v]; i++) blocks.forEach(([, c]) => stream.push(c[i]));

    const size = v * 4 + 17, dark = Array.from({ length: size }, () => new Array(size).fill(false)), fixed = dark.map((r) => r.map(() => false));
    const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) { dark[y][x] = on; fixed[y][x] = true; } };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(([x, y]) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const far = Math.max(Math.abs(a), Math.abs(b)); set(x + a, y + b, far !== 2 && far !== 4); } });
    const n = v < 2 ? 0 : Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, at = n ? [6] : [];
    for (let p = size - 7; at.length < n; p -= step) at.splice(1, 0, p);
    at.forEach((x, i) => at.forEach((y, j) => { if ((i || j) && !(i === 0 && j === n - 1) && !(i === n - 1 && j === 0)) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) set(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1); }));
    const sign = (mask) => { // level M is 0, then the mask, both with their check bits
        let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
        const f = ((mask << 10) | r) ^ 0x5412, bit = (i) => ((f >>> i) & 1) === 1;
        for (let i = 0; i < 6; i++) set(8, i, bit(i));
        set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
        for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
        for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
        for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
        set(8, size - 8, true);
    };
    sign(0);
    if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const f = (v << 12) | r; for (let i = 0; i < 18; i++) { const a = size - 11 + (i % 3), b = Math.floor(i / 3), on = ((f >>> i) & 1) === 1; set(a, b, on); set(b, a, on); } }
    let k = 0;
    for (let right = size - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let i = 0; i < size; i++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - i : i; if (!fixed[y][x] && k < stream.length * 8) { dark[y][x] = ((stream[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; } } }

    const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];
    const turn = (mask) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[mask](x, y) === 0) dark[y][x] = !dark[y][x]; };
    const ugly = () => { // long rows of one colour, squares, things that look like a corner, too much of one colour
        let sum = 0, on = 0;
        const lines = [...dark, ...dark.map((_, x) => dark.map((r) => r[x]))].map((r) => r.map((m) => (m ? 1 : 0)).join(''));
        lines.forEach((l) => { for (const m of l.matchAll(/0{5,}|1{5,}/g)) sum += m[0].length - 2; for (let i = 0; i + 11 <= l.length; i++) { const t = l.slice(i, i + 11); if (t === '10111010000' || t === '00001011101') sum += 40; } });
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { if (dark[y][x]) on++; if (x && y && dark[y][x] === dark[y - 1][x] && dark[y][x] === dark[y][x - 1] && dark[y][x] === dark[y - 1][x - 1]) sum += 3; }
        return sum + Math.floor(Math.abs(on / (size * size) - 0.5) * 20) * 10;
    };
    let best = 0, least = Infinity;
    for (let m = 0; m < 8; m++) { turn(m); sign(m); const u = ugly(); if (u < least) [best, least] = [m, u]; turn(m); }
    turn(best); sign(best);
    return dark;
};
/** The code as a picture (SVG): rounded ink on white, in the middle the orange pixel of the portfolio */
export const qrPicture = (text, size = 1200) => {
    const rows = qr(text), n = rows.length, edge = 4, all = n + edge * 2, hole = Math.floor(n / 2) - 2;
    let d = '';
    rows.forEach((r, y) => r.forEach((on, x) => { if (on && !(x >= hole && x < hole + 5 && y >= hole && y < hole + 5)) d += `M${x + edge} ${y + edge}h1v1h-1z`; }));
    const c = edge + hole;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${all} ${all}"><rect width="${all}" height="${all}" fill="#fff"/><path d="${d}" fill="#161412" shape-rendering="crispEdges"/><rect x="${c + 0.75}" y="${c + 0.75}" width="3.5" height="3.5" rx="0.35" fill="#ff8552" stroke="#161412" stroke-width="0.4"/><circle cx="${c + 1.85}" cy="${c + 2.2}" r="0.26" fill="#161412"/><circle cx="${c + 3.15}" cy="${c + 2.2}" r="0.26" fill="#161412"/></svg>`;
};
