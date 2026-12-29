// The light of QuotaWink: a thin ring around a tool's sign whose colour and rhythm say what the tool is doing. The numbers are those of the app
// (mac/IslandHalo.swift, version 2.0.0). A line of 1.1 points and the air around it are painted once, in linear Display P3 where the browser has it and at
// four times the density. After that only their opacity changes, on the compositor. Used by the notch (notch.js) and the page (argus.js).
window.wsLight = (() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), P3 = matchMedia('(color-gamut: p3)').matches;
    // color: linear P3. beat: how strong it is over one round of `for` seconds. once: it stays as it is at the end
    const STATES = {
        thinking: { color: [0.38, 0.29, 1], beat: [0.45, 1, 0.8, 0.22, 0.12, 0.45], for: 3.4 },
        executing: { color: [0.13, 0.37, 1], beat: [0.12, 1, 0.66, 0.42, 0.24, 0.12], for: 1.5 },
        streaming: { color: [0.36, 0.6, 1], beat: [0.8, 1, 0.7, 0.92, 0.62, 0.98, 0.76, 1, 0.66, 0.8], for: 3.6 },
        awaiting: { color: [1, 0.48, 0.09], beat: [0.1, 1, 0.3, 1, 0.3, 1], for: 2.8, once: true },
        completed: { color: [0.1, 0.72, 0.38], beat: [0, 1, 0.9, 0.6, 0.45, 0.4], for: 1.6, once: true },
        stopped: { color: [0.55, 0.56, 0.6], still: true }, // two grey arcs, the shape of a pause sign
    };
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const encode = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
    // Where the screen has no P3, the colour is brought into sRGB first
    const near = ([r, g, b]) => (P3 ? [r, g, b] : [1.2249 * r - 0.2247 * g, -0.042 * r + 1.0419 * g, -0.0197 * r - 0.0786 * g + 1.0979 * b].map((v) => Math.max(0, v)));
    const rim = (size) => (size < 22 ? 2 : 4); // how far the light goes beyond the sign's place
    const painted = new Map();
    const paint = (state, size, density) => { // [air, line]
        const key = `${state} ${size} ${density}`;
        if (painted.has(key)) return painted.get(key);
        const { color, still } = STATES[state], edge = size / 2 + rim(size), side = Math.round(edge * 2 * density), radius = size / 2 - 1.25, soft = 0.55 / density;
        let seed = 0x9e3779b9;
        const noise = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed & 0xffff) / 65535; };
        const picture = (light) => {
            const c = Object.assign(document.createElement('canvas'), { width: side, height: side }), pen = c.getContext('2d', P3 ? { colorSpace: 'display-p3' } : {}), data = pen.createImageData(side, side);
            for (let i = 0; i < side * side; i++) {
                const x = ((i % side) + 0.5) / density - edge, y = (Math.floor(i / side) + 0.5) / density - edge, far = Math.hypot(x, y), k = light(far, Math.abs(far - radius), Math.abs(x) / Math.max(far, 0.01));
                if (k < 0.0002) continue;
                const grain = (noise() + noise() - 1) * 0.6, rgb = near(color.map((v) => 1 - Math.exp(-v * k))).map((v) => Math.min(255, Math.max(0, encode(v) * 255 + grain))), top = Math.max(...rgb, 1);
                for (let n = 0; n < 3; n++) data.data[i * 4 + n] = (rgb[n] / top) * 255;
                data.data[i * 4 + 3] = top;
            }
            pen.putImageData(data, 0, 0);
            return c;
        };
        const air = (far, off) => 0.42 * (0.62 / (1 + (off * off) / 0.55) + 0.2 * Math.exp(-off / 1.5)) * (1 - smooth(edge * 0.8, edge, far));
        const line = (far, off, across) => (still ? 0.7 * smooth(0.62, 0.76, across) : 4.2) * (1 - smooth(0.55 - soft, 0.55 + soft, off)) * (0.3 + 0.7 * Math.exp((-off * off) / 0.08));
        const both = [still ? null : picture(air), picture(line)];
        painted.set(key, both);
        return both;
    };
    const at = (state, t) => { // how strong it is, t: 0 to 1 of a round
        const { beat, once, still } = STATES[state];
        if (still) return 1;
        const n = beat.length - 1, x = Math.min(0.99999, Math.max(0, once ? t : t - Math.floor(t))) * n, k = Math.floor(x), s = x - k;
        return beat[k] + (beat[k + 1] - beat[k]) * s * s * (3 - 2 * s);
    };
    // One light, as an element: it fills whatever holds the sign and goes `rim` beyond it. steady: it has been on for a while, so nothing is played that plays once
    const make = (state, { size = 22, density = 4, steady = false } = {}) => {
        const el = Object.assign(document.createElement('i'), { className: 'halo' }), { once, still, for: seconds } = STATES[state];
        el.dataset.state = state;
        el.style.inset = `${(-rim(size) / size) * 100}%`;
        paint(state, size, density).forEach((source, i) => {
            if (!source) return;
            const c = Object.assign(document.createElement('canvas'), { width: source.width, height: source.height }), floor = i ? 0.34 : 0, late = i ? 0 : 0.06; // the line answers first and never goes dark, the air follows
            c.getContext('2d', P3 ? { colorSpace: 'display-p3' } : {}).drawImage(source, 0, 0);
            el.append(c);
            if (still) return;
            const value = (t) => +(floor + (1 - floor) * at(state, t)).toFixed(3);
            c.style.opacity = floor + (1 - floor) * (once ? at(state, 1) : 0.8);
            if (calm.matches || (once && steady)) return;
            c.animate(Array.from({ length: 49 }, (_, n) => ({ opacity: value(once ? Math.max(0, n / 48 - late) : n / 48 - late) })), { duration: seconds * 1000, iterations: once ? 1 : Infinity });
        });
        return el;
    };
    return { STATES, make, at };
})();
