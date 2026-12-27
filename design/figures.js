// Draws the moving figures of the pages: a few drawings each, like a flip book, in one strip next to each other.
// It also makes the moving versions of the covers (moves in design/covers.js): node design/figures.js cover-guide
// To draw them again:  node design/figures.js [name]   (needs Playwright; writes images/figures/<name>.webp and figures.css)
// In the page:  <i class="film look"></i>   The first drawing is the one that stands still with reduced motion.
const { moves, draw: drawCover, man, seated, head, glass, at, line, shape, box, flat, dot, bars, HAND, K, O, W, G } = require('./covers.js');

const say = (x, y, w, h, tail, body) => at(x, y, 1, shape(`M${-w / 2 + 16} ${-h / 2} H${w / 2 - 16} q16 0 16 16 V${h / 2 - 16} q0 16-16 16 ${tail < 0 ? `H${-w / 2 + 44} l-26 24 l4-24` : `h-8 l4 24 l-26-24 H${-w / 2 + 16}`} H${-w / 2 + 16} q-16 0-16-16 V${-h / 2 + 16} q0-16 16-16Z`) + body);
const ask = (x, y, s, r) => at(x, y, s, line('M-15-16 C-16-42 20-42 18-16 C17 0 1-2 1 16', 9) + dot(1, 33, 5, K, 0), r);
const word = (x, y, text, size, colour = K) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Hanken Grotesk, sans-serif" font-weight="700" font-size="${size}" fill="${colour}">${text}</text>`;
const phone = (x, y, r) => at(x, y, 1, box(-19, -36, 38, 66, 9, K) + flat(-13, -28, 26, 50, 4, W), r);

const bucket = line('M-24 24 Q0-22 24 24', 4) + shape('M-29 22 H29 L23 74 H-23Z', W) + shape('M-29 22 Q0 12 29 22 Q31 34 18 33 L15 50 Q9 57 5 48 L3 32 Q-16 36-29 22Z', O, 4);
const brow = (dx, kind) => ({ sad: line(`M${-23 + dx}-4 l13-6 M${25 + dx}-4 l-13-6`, 4), angry: line(`M${-23 + dx}-10 l15 7 M${25 + dx}-10 l-15 7`, 4.4), odd: line(`M${-22 + dx}-3 h13 M${10 + dx}-9 q8-6 14-1`, 4) })[kind];
const rucksack = shape('M-50-290 Q-68-282-68-240 V-166 Q-68-148-50-148 H50 Q68-148 68-166 V-240 Q68-282 50-290Z', G);
const straps = line('M-29-292 Q-34-240-31-170 M29-292 Q34-240 31-170', 9, K);
// The two visitors of the store
const cans = (dx) => { const far = (side) => Math.sign(dx) === side && Math.abs(dx) > 5; return line(`M${far(-1) ? -43 : -48} 2 C-54-104 54-104 ${far(1) ? 43 : 48} 2`, 8) + [-1, 1].map((k) => (far(k) ? box(k * 45 - 5, -10, 10, 36, 5, O, 5) : box(k * 52 - 10, -14, 20, 42, 9, O, 5))).join(''); };
const specs = (dx) => [-14, 16].map((x) => `<circle cx="${x + dx}" cy="10" r="13.5" fill="none" stroke="${K}" stroke-width="4"/>`).join('') + line(`M${-0.5 + dx} 9 h3`, 4) + line(dx > 0 ? `M${-28 + dx} 8 L-44 4` : `M${30 + dx} 8 L44 4`, 4);
const BAG = line('M-13 16 V8 Q-13 0-5 0 H5 Q13 0 13 8 V16', 6) + box(-40, 14, 80, 58, 8, W, 6) + line('M-40 36 H40', 4.5) + box(-7, 29, 14, 14, 3, O, 4);
const PHONES = (r) => ({ l: [-104, -232, -84, -282], r: [104, -232, 84, -282], hold: phone(-88, -304, -8 + r * 0.4) + phone(88, -304, 8 + r * 0.4) });
const CHEN = { hair: 'crop', wear: W, over: straps };
const LIN = { hair: 'side', wear: K, over: `<path d="M-19-298 L0-232 L19-298 Q0-288-19-298Z" fill="${W}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-6-289 h12 l4 40 l-10 17 l-10-17Z" fill="${O}" stroke="${K}" stroke-width="3.6" stroke-linejoin="round"/>` };
const stride = (step) => ({ dx: 12, d: 1, back: 'l', tilt: step % 2 ? 3 : 1, up: step % 2 ? 5 : 0, hips: 10,
    legs: [[[20, -90, -46, -28], [40, -90, 50, -17]], [[60, -100, -20, -50], [20, -80, 6, -14]], [[40, -90, 50, -17], [20, -90, -46, -28]], [[20, -80, 6, -14], [60, -100, -20, -50]]][step],
    shoes: [[32, -14], [46, 0], [-14, 32], [0, 46]][step], l: [[-90, -212, -54, -160], undefined, [-96, -216, -84, -162], undefined][step], r: [[96, -216, 84, -160], [92, -212, 70, -156], [88, -210, 58, -158], [92, -212, 70, -156]][step] });
// From behind: all one sees of the head is hair, and the feet point away
const NAPE = { crop: `<path d="M-47 8 C-60-44-40-74 0-74 C40-74 60-44 47 8 Q42 36 22 42 L0 46 L-22 42 Q-42 36-47 8Z" fill="${K}"/>`, side: `<path d="M-48 10 C-62-42-44-78 2-78 C48-80 60-40 48 10 Q44 34 26 40 L-26 40 Q-44 34-48 10Z" fill="${K}"/>` };
const away = ({ step, hair, hairBack, over = '', hold = '', wear, l, r }) => {
    const lift = step === undefined ? [0, 0] : [[0, 26], [8, 10], [26, 0], [10, 8]][step], up = step % 2 ? 4 : 0, swing = step === undefined ? [0, 0] : [[-7, 7], [0, 0], [7, -7], [0, 0]][step];
    const leg = (x, i) => { const y = -13 - lift[i], d = `M${x * 0.85} ${-160 - up} L${x} ${y}`; return line(d, 39) + line(d, 30, G) + shape(`M${x - 17} ${y - 2} q17-9 34 0 l3 ${lift[i] > 14 ? 24 : 13} q-20 7-40 0Z`, W, 6); };
    return leg(-23, 0) + leg(23, 1) + man({ hair, wear, legs: [], up, dx: 0, tilt: 0, l: l || [-90, -212 + swing[0], -66, -156 + swing[0]], r: r || [90, -212 + swing[1], 66, -156 + swing[1]], brows: hairBack, over, hold });
};
// The plant journal of the GM3 page: a monstera in its pot, whose newest leaf is still rolled up (new: 0), half open or open, and a watering can
const LEAF = 'M0 0C-7-6-19-6-29-14Q-43-26-38-39L-16-27Q-29-39-33-48Q-36-66-26-75L-13-54Q-21-76-11-89L0-102Q12-90 16-76L11-55L24-72Q40-60 35-45L17-27L39-39Q44-16 23-10Q12-7 0 0Z';
const leaf = (x, y, s, r, f = W, open = 1) => at(x, y, s, open ? `<g transform="scale(${open < 1 ? 0.5 : 1} 1)">${shape(LEAF, f, 5 / s)}${line('M0-2 V-78', 3.4 / s)}</g>` : shape('M0 0 C-13-26-10-70 1-104 C11-70 12-26 0 0Z', f, 5 / s) + line('M-6-22 Q4-52 1-88', 3.4 / s), r);
const plant = (x, now = 0, more = 0, droop = 0) => {
    const stem = (a, b, c, d) => line(`M0-80 Q${a} ${b} ${c} ${d}`, 6), [tx, ty] = droop ? [44, -196] : [10, -208];
    return at(x, 0, 1, stem(-6, -130, -46, -152) + stem(-2, -140, -24, -200) + (droop ? line(`M0-80 C2-150 18-214 ${tx} ${ty}`, 6) : stem(6, -150, tx, ty)) + stem(12, -106, 44, -116) + (more ? stem(-14, -108, -70, -108) + stem(16, -124, 62, -158) : '')
        + (more ? leaf(-70, -108, 0.7, -80, G) + leaf(62, -158, 0.86, 48, G) : '') + leaf(-24, -200, 0.86, -26, G) + leaf(-46, -152, 0.92, -60, W) + leaf(44, -116, 0.62, 74, W) + leaf(tx, ty, more ? 1.12 : 1, droop ? 132 : 6, O, [0, 0.5, 1][now])
        + shape('M-40-70 H40 L30 0 H-30Z', W) + box(-48, -90, 96, 22, 6, G));
};
const can = (x, y, r = 0) => at(x, y, 1, shape('M-28 42 L-78 6 L-90 20 L-28 62Z', W) + line('M-92 2 L-74 28', 9) + line('M-24 16 Q-20-4 0-4 T24 16', 8) + line('M27 24 Q54 26 26 56', 7) + shape('M-31 14 H31 L27 66 H-27Z', G), r);
const drops = (x, y, k) => [[0, 0], [-15, 24], [5, 42], [-10, 66], [3, 86]].map(([a, b], i) => line(`M${x + a - (k ? 3 : 0)} ${y + b + (k ? 11 : 0)} v${i % 2 ? 9 : 13}`, 4.4)).join('');
// The Argus page: the two who do the work, Codex on the left and Claude Code on the right, as beside the notch. What they have finished lies there in
// boxes: fresh they stand next to a small pile, tired they sit on a high one. Everything is written for the one who looks to the right; side -1 turns it round
const JOB = box(-54, -44, 108, 88, 7, O) + line('M-19-15 l-15 15 l15 15 M19-15 l15 15 l-15 15 M6-19 l-12 38', 6.5);
const finished = (x, n) => Array.from({ length: n }, (_, i) => at(x + [0, 6, -4, 3, -6, 2][i], -(i + 1) * 36, 1, box(-68, 0, 136, 36, 3, i % 3 === 1 ? G : W, 4.6) + line('M-11 18 l8 8 l15-16', 4.6))).join('');
const mate = (side, logo) => ({ pile = 0, tired, inner, outer, zz, sweat, hold = '', dx = 12, tilt = 0, ...m }) => {
    const turned = ([ex, ey, hx, hy]) => [ex * side, ey, hx * side, hy], [near, far] = side > 0 ? ['r', 'l'] : ['l', 'r'], high = 134 - pile * 36;
    const body = man({ logo, dx: dx * side, d: side, back: far, tilt: tilt * side, ...(inner && { [near]: turned(inner) }), ...(outer && { [far]: turned(outer) }), ...(tired && { sits: true, legs: [[104, -148, 112, -58], [84, -140, 76, -56]].map(turned) }), ...m, hold: hold && at(0, -206, 1, hold) });
    return finished(tired ? -16 * side : -104 * side, pile) + at(tired ? 0 : 34 * side, tired ? high : 0, 1, body + (zz ? word(72 * side, -396 - zz * 6, 'z', 40) + word(108 * side, -428 - zz * 10, 'z', 54) : '') + (sweat ? line(`M${-72 * side} -396 l${-13 * side} -9 M${-76 * side} -366 l${-17 * side} 1`, 4.6) : ''));
};
const WORKER = (side, logo) => ({
    size: [400, 590], foot: [200, 575], small: true, still: true, draw: mate(side, logo),
    // 0 fresh, 1 blinks, 2 and 3 a hand up, 4 catches, 5 has it, 6 blinks; 7 tired, 8 breathes, 9 and 10 no more, 11 and 12 asleep, 13 awake again; 14 to 17 like 0 to 3, and nothing used yet
    drawings: [{ pile: 3 }, { pile: 3, blink: true }, { pile: 3, inner: [100, -250, 116, -330] }, { pile: 3, inner: [100, -250, 88, -338], tilt: 4 }, { pile: 3, inner: [100, -240, 122, -278], outer: [10, -230, 58, -262], both: true, high: 5 }, { pile: 3, inner: [100, -206, 62, -200], outer: [-100, -206, -62, -200], both: true, hold: JOB },
        { pile: 3, inner: [100, -206, 62, -200], outer: [-100, -206, -62, -200], both: true, hold: JOB, blink: true },
        ...[{ tilt: 13, sweat: 1 }, { tilt: 9 }].map((m) => ({ pile: 6, tired: true, inner: [100, -200, 84, -168], outer: [-60, -190, 20, -164], both: true, mouth: 'down', brows: brow(12 * side, 'sad'), ...m })),
        ...[[104, -286, 116, -330], [104, -286, 84, -340]].map((inner) => ({ pile: 6, tired: true, inner, outer: [-60, -190, 20, -164], tilt: 6, mouth: 'cross', brows: brow(12 * side, 'sad') })),
        ...[1, 2].map((zz) => ({ pile: 6, tired: true, inner: [100, -200, 84, -168], outer: [-60, -190, 20, -164], both: true, blink: true, mouth: 'flat', tilt: 15 + zz * 2, zz })),
        { pile: 6, tired: true, inner: [112, -300, 112, -364], outer: [-112, -300, -112, -364], both: true, mouth: 'open', tilt: -4 },
        {}, { blink: true }, { inner: [100, -250, 116, -330] }, { inner: [100, -250, 88, -338], tilt: 4 }],
});
const films = {
    // Opening of the guide: he goes down a list with the magnifier, behind him the pile of syllabi
    look: {
        size: [590, 470], foot: [290, 455],
        draw: ({ y = -262, blink }) => {
            const pile = Array.from({ length: 13 }, (_, i) => box(118 + [0, 7, -5, 4, -8, 9, 0, -6, 6, -3, 8, -4, 3][i], -17 - i * 17, 138, 17, 3, i % 5 === 3 ? G : W, 4)).join('');
            return `${pile}${at(188, -78, 1, box(-42, -30, 84, 58, 4, O) + word(0, 13, '152', 36), -5)}
                ${man({ l: [-84, -200 + (y + 262) * 0.5, -122, y], tilt: -(y + 262) * 0.07, blink, hold: at(-122, y, 1, glass) })}`;
        },
        drawings: [{}, { blink: true }, { y: -296 }, { y: -330 }, { y: -222 }, { y: -184 }],
        play: [[0, 1500], [1, 130], [0, 700], [2, 130], [3, 1300], [2, 130], [0, 130], [4, 130], [5, 1300], [4, 130]],
    },
    // Nobody knows: he sits on a box with his phone and scratches his head
    ask: {
        size: [360, 440], foot: [210, 425],
        draw: ({ n = 3, scratch, blink }) => `${box(-46, -88, 116, 88, 5, W)}${line('M-46-62 h116', 4)}
            ${at(0, 46, 1, man({ l: [-90, -200, -92, -236], r: scratch ? [104, -300, 62, -360] : [104, -300, 52, -374], legs: [[-104, -148, -112, -60], [-84, -140, -76, -60]], sits: true, both: true, tilt: scratch ? -3 : 2, blink, hold: phone(-104, -254, -14) }))}
            ${[[-92, -346, 0.8, -12], [-146, -284, 0.62, -20], [100, -372, 0.72, 14]].slice(0, n).map((q) => ask(...q)).join('')}`,
        drawings: [{}, { n: 0 }, { n: 1, scratch: true }, { n: 2 }, { n: 3, scratch: true }, { blink: true }],
        play: [[1, 900], [2, 260], [2, 500], [3, 700], [4, 300], [0, 300], [4, 300], [0, 900], [5, 130], [0, 900]],
    },
    // The grey screen
    worry: {
        size: [300, 480], foot: [170, 465],
        draw: ({ tilt = 6, r = -12, lines = true, blink }) => `${man({ l: [-84, -200, -86, -240], r: [104, -300, 52, -370], tilt, mouth: 'open', both: true, blink, hold: at(-86, -240, 1, box(-24, -54, 34, 62, 8, G), r) })}
            ${lines ? line('M-70-396 l-14-12 M-80-368 l-20-4 M-56-420 l-8-16') : ''}`,
        drawings: [{}, { tilt: 1, r: 2, lines: false }, { tilt: -4, r: 8 }, { blink: true }],
        play: [[0, 1300], [3, 130], [0, 500], [1, 130], [2, 170], [1, 130], [0, 170], [1, 130], [2, 170], [1, 130]],
    },
    // The community: he and somebody who took the course
    pair: {
        size: [560, 590], foot: [0, 575],
        draw: ({ a = 2, b = 2, talks, blink }) => `${at(170, 0, 1, man({ r: talks === 'a' ? [70, -200, 94, -250] : undefined, dx: 12, d: 1, back: 'l', tilt: talks === 'a' ? 3 : 0, mouth: talks === 'a' ? 'open' : '', blink }))}
            ${at(392, 0, 1, man({ l: talks === 'b' ? [-70, -200, -94, -250] : undefined, dx: -12, d: -1, back: 'r', tilt: talks === 'b' ? -3 : 0, mouth: talks === 'b' ? 'open' : '', friend: true, blink }))}
            ${a ? say(150, -506, 170, 74, -1, bars(-60, -8, 110, a)) : ''}${b ? say(408, -494, 176, 74, 1, bars(-62, -8, 116, b)) : ''}`,
        drawings: [{}, { a: 1, b: 0, talks: 'a' }, { a: 2, b: 0 }, { a: 2, b: 1, talks: 'b' }, { talks: 'b' }, { blink: true }],
        play: [[1, 420], [2, 260], [1, 260], [2, 900], [3, 420], [0, 260], [4, 260], [0, 1500], [5, 130], [0, 900]],
    },
    // Goodbye
    wave: {
        size: [380, 470], foot: [240, 455],
        draw: ({ hand = [-96, -236, -104, -322], tilt = -5, blink, down }) => man({ l: down ? undefined : hand, tilt, blink }),
        drawings: [{}, { hand: [-102, -240, -138, -314], tilt: -7 }, { hand: [-92, -238, -78, -328], tilt: -3 }, { blink: true }, { hand: undefined, tilt: 0, down: true }],
        play: [[4, 1500], [0, 130], [1, 210], [0, 130], [2, 210], [0, 130], [1, 210], [0, 130], [2, 210], [0, 1100], [3, 130], [0, 500]],
    },
    // Opening of AutoFigma: he draws along the edge of the artboard with a very big pencil
    draw: {
        size: [430, 480], foot: [260, 465],
        draw: ({ y = 0, x = 0, blink }) => {
            const pencil = shape('M0 0 L46-17 V17Z', W) + `<path d="M0 0 L17-6.5 V6.5Z" fill="${K}"/>` + shape('M46-17 H236 V17 H46Z', O) + line('M46 0 H236', 4) + shape('M236-17 H254 V17 H236Z', G) + shape('M254-17 h16 q14 0 14 17 t-14 17 h-16Z', W);
            const [tx, ty] = [-194 + x, -140 + y];
            return man({ l: [-100, -230, tx + 108, ty - 25], r: [106, -240, tx + 232, ty - 54], tilt: -y * 0.14, blink, both: true, hold: at(tx, ty, 1, pencil, -13) });
        },
        drawings: [{}, { y: -13 }, { y: -26 }, { y: -38, x: 3 }, { blink: true }],
        play: [[3, 700], [2, 150], [1, 150], [0, 900], [4, 130], [0, 600], [1, 150], [2, 150], [3, 150], [2, 150], [1, 150], [0, 500], [1, 150], [2, 150]],
    },
    // One cell of the grid is one pixel, so everything gets a number
    measure: {
        size: [440, 470], foot: [280, 455],
        draw: ({ x = -134, n = true, blink }) => man({ l: [-110, -260, x, -196], r: [108, -240, 68, -192], tilt: n ? -4 : 0, blink, both: true,
            hold: `${box(x - 6, -208, 46 - x, 28, 0, W, 4)}${Array.from({ length: Math.floor((26 - x) / 18) }, (_, i) => line(`M${22 - i * 18}-206 v${i % 3 ? 9 : 16}`, 3)).join('')}${box(18, -226, 58, 58, 12, O)}${dot(40, -197, 10)}` })
            + (n ? say(-124, -306, 92, 58, 1, word(0, 13, '16', 38)) : ''),
        drawings: [{}, { x: -62, n: false }, { x: -88, n: false }, { x: -114, n: false }, { x: -134, n: false }, { blink: true }],
        play: [[1, 900], [2, 150], [3, 150], [4, 350], [0, 1500], [5, 130], [0, 1100], [4, 150], [3, 110], [2, 110]],
    },
    // Home page, about: he looks closely at one sheet after the other before he draws anything
    study: {
        size: [440, 470], foot: [318, 455],
        draw: ({ x = -122, y = -326, blink }) => at(-214, -344, 1, box(-60, -42, 120, 84, 8) + dot(-28, -4, 16, G, 4) + bars(2, -14, 40), -3)
            + at(-206, -244, 1, box(-60, -42, 120, 84, 8, O) + bars(-40, -16, 60) + line('M-40 20 H40', 5), 2) + at(-215, -143, 1, box(-60, -42, 120, 84, 8) + flat(-44, -26, 38, 52, 5, G) + bars(6, -14, 36), -2)
            + man({ l: [-84, -200 + (y + 262) * 0.5, x, y], tilt: -(y + 262) * 0.07, blink, hold: at(x, y, 1, glass) }),
        drawings: [{}, { blink: true }, { y: -290 }, { y: -244 }, { y: -200 }, { x: -100, y: -164 }],
        play: [[0, 1300], [1, 130], [0, 400], [2, 120], [3, 1500], [4, 120], [5, 1500], [4, 120], [3, 700], [2, 120]],
    },
    // A whole stack of screens
    carry: {
        size: [280, 480], foot: [140, 465],
        draw: ({ sway = 0, blink }) => man({ l: [-110, -214, -64, -164], r: [110, -214, 64, -164], tilt: sway * 1.4, blink, both: true,
            hold: Array.from({ length: 4 }, (_, i) => at(sway * i * 1.7, -176 - i * 23, 1, box(-66, -11.5, 132, 23, 8, [W, G, O, W][i], 4) + (i % 2 ? '' : line('M-46 0 h34', 4)) + dot(48, 0, 3.5, K, 0), sway * 0.5)).join('') }),
        drawings: [{}, { sway: 2 }, { sway: 4 }, { sway: -2 }, { sway: -4 }, { blink: true }],
        play: [[0, 500], [1, 190], [2, 420], [1, 190], [0, 170], [3, 190], [4, 420], [3, 190], [0, 900], [5, 130], [0, 400]],
    },
    // The walk-through: one tick after the other
    check: {
        size: [400, 470], foot: [312, 455],
        draw: ({ n = 3, row = 3, blink }) => {
            const y = [-268, -268, -222, -176][row];
            const list = `${line('M-262-96 L-280 0 M-176-96 L-158 0', 8)}${box(-292, -330, 146, 236, 10, W)}${box(-246, -342, 54, 26, 7, K)}${[0, 1, 2].map((i) => (i < n ? line(`M-272 ${-266 + i * 46} l9 10 l17-20`, 7, O) : box(-272, -276 + i * 46, 22, 22, 5, W, 4)) + line(`M-232 ${-265 + i * 46} h64`, 5)).join('')}`;
            const low = row > 2, hand = low ? -178 : y + 12;
            return list + at(-46, 0, 1, man({ l: [-90, -190, -121, hand], tilt: -(y + 222) * 0.09, blink, hold: at(-121, hand, 1, line('M6 6 L-32-12', 10, K) + line('M-24-8 L-32-12', 5, O), low ? -34 : 0) }));
        },
        drawings: [{}, { n: 0, row: 1 }, { n: 1, row: 1 }, { n: 1, row: 2 }, { n: 2, row: 2 }, { n: 2, row: 3 }, { blink: true }],
        play: [[1, 900], [2, 700], [3, 300], [4, 700], [5, 300], [0, 1500], [6, 130], [0, 900]],
    },
    // Say what you want to make, and the screens come out
    type: {
        size: [480, 480], foot: [0, 465],
        draw: ({ n = 3, tilt = 2, blink }) => `${at(300, 0, 1, man({ l: [-70, -220, -30, -170], r: [70, -220, 30, -170], legs: [], tilt, blink }))}
            ${box(84, -140, 356, 139, 0, W)}${box(60, -156, 404, 20, 6, W)}
            ${at(300, -154, 1, `${box(-84, -108, 168, 104, 12, W)}${box(-15, -72, 30, 30, 2, O, 4)}${line('M-92-2 H92', 6)}`)}
            ${[[112, -238, -8], [48, -336, 6], [150, -384, -4]].slice(0, n).map(([x, y, r], i) => at(x, y, 1, box(-34, -58, 68, 116, 12, i === 1 ? O : W) + [bars(-18, -34, 36) + flat(-20, 4, 40, 32, 5, G), dot(0, -14, 15) + bars(-18, 22, 36), flat(-20, -40, 40, 30, 5, K) + bars(-18, 10, 36)][i], r)).join('')}`,
        drawings: [{}, { n: 0 }, { n: 0, tilt: -1 }, { n: 1 }, { n: 2, tilt: -1 }, { blink: true }],
        play: [[1, 220], [2, 220], [1, 220], [2, 220], [1, 300], [3, 500], [4, 500], [0, 1700], [5, 130], [0, 900]],
    },
    // Home page, contact: he puts a letter into the mailbox, the flag goes up and he waves
    post: {
        size: [520, 470], foot: [150, 455],
        draw: ({ r = [40, -196, 92, -232], l, letter = [104, -240, -8], flag = 0, tilt = 0, blink }) => {
            const mail = letter && at(letter[0], letter[1], 1, shape('M-34-22 H34 V22 H-34Z') + line('M-33-20 L0 5 L33-20', 5), letter[2]);
            return line('M250 0 V-160', 34) + line('M250 0 V-160', 20, G)
                + shape('M196-292 H290 Q336-292 336-240 V-160 H190Z', O)
                + shape('M156-160 V-244 Q158-292 196-292 Q234-292 236-244 V-160Z', K)
                + at(292, -214, 1, line('M0 0 V-62', 7) + shape('M0-64 H40 V-34 H0Z'), [84, 40, 0][flag])
                + dot(292, -214, 7, K)
                + man({ l, r: r ?? undefined, dx: 12, d: 1, back: 'l', tilt, blink, hold: mail || '' });
        },
        drawings: [{}, { blink: true }, { r: [70, -200, 132, -232], letter: [160, -232, -3], tilt: 4 }, { r: [80, -200, 148, -228], letter: 0, flag: 1, tilt: 5 }, { r: null, letter: 0, flag: 2 },
            { r: null, letter: 0, flag: 2, l: [-104, -240, -122, -318], tilt: -4 }, { r: null, letter: 0, flag: 2, l: [-98, -240, -84, -326], tilt: -1 }, { r: [40, -196, 98, -228], letter: 0 }],
        play: [[7, 1000], [0, 900], [1, 130], [0, 500], [2, 420], [3, 380], [4, 700], [5, 230], [6, 230], [5, 230], [6, 230], [5, 230], [4, 1400]],
    },
    // Between two pages, and between two languages: he runs and pulls the new sheet in behind him (transition.css)
    pull: {
        size: [360, 480], foot: [190, 462], small: true,
        draw: ({ step = 0 }) => at(0, 0, 1, man({ dx: 12, d: 1, both: true, tilt: 3, up: step % 2 ? 9 : 2, hips: 9,
            legs: [[[10, -80, -62, -52], [70, -100, 58, -30]], [[70, -110, -24, -66], [20, -80, 10, -14]], [[70, -100, 58, -30], [10, -80, -62, -52]], [[20, -80, 10, -14], [70, -110, -24, -66]]][step],
            shoes: [[58, -16], [58, 0], [-16, 58], [0, 58]][step],
            l: [-86, -196, -114, -244], r: [[96, -200, 100, -250], [90, -200, 78, -196], [80, -200, 60, -172], [90, -200, 78, -196]][step] }), 5),
        drawings: [{}, { step: 1 }, { step: 2 }, { step: 3 }],
        play: [[0, 80], [1, 80], [2, 80], [3, 80]],
    },
    // While something loads: he walks and draws the line behind him
    sketch: {
        size: [320, 480], foot: [190, 465], small: true,
        draw: ({ step = 0 }) => {
            const pencil = shape('M0 0 L30-11 V11Z', W) + `<path d="M0 0 L12-4.4 V4.4Z" fill="${K}"/>` + shape('M30-11 H168 V11 H30Z', O) + shape('M168-11 h12 q12 0 12 11 t-12 11 h-12Z', W);
            return man({ dx: 12, d: 1, back: 'r', tilt: step % 2 ? 2 : 0, up: step % 2 ? 5 : 0, hips: 10,
                legs: [[[20, -90, -46, -28], [40, -90, 50, -17]], [[60, -100, -20, -50], [20, -80, 6, -14]], [[40, -90, 50, -17], [20, -90, -46, -28]], [[20, -80, 6, -14], [60, -100, -20, -50]]][step],
                shoes: [[32, -14], [46, 0], [-14, 32], [0, 46]][step],
                l: [-94, -216, -66, -152], r: [[90, -212, 76, -164], undefined, [90, -212, 54, -156], undefined][step], hold: at(-106, -3, 1, pencil, -75) });
        },
        drawings: [{}, { step: 1 }, { step: 2 }, { step: 3 }],
        play: [[0, 130], [1, 130], [2, 130], [3, 130]],
    },
    // The menu of the home page: four small signs, all of one height (42 to 198 of 240) and each as wide as its drawing, so
    // that they stand on one line with equal gaps. They move when the pointer is on them, only he blinks by himself
    'nav-work': {
        size: [178, 240], foot: [89, 120], small: true,
        draw: ({ y = 0, r = 7 }) => at(1, -2, 0.955, at(-22, 4, 2, box(-28, -38, 54, 76, 9, G) + line('M-18-24 h14', 4), -9) + at(22, 6 + y, 2, box(-28, -38, 56, 76, 9, O) + dot(0, -14, 11) + line('M-15 10 H15 M-15 23 H5', 4.5), r)),
        drawings: [{}, { y: -14, r: 1 }, { y: -26, r: -7 }],
        play: [[0, 130], [1, 130], [2, 420], [1, 130], [0, 320]],
    },
    'nav-about': {
        size: [146, 240], foot: [73, 120], small: true,
        draw: ({ tilt = 0, blink, mouth, dx = -10 }) => at(0, 445.5, 1.21, head(dx, tilt, mouth, blink)),
        drawings: [{}, { blink: true }, { tilt: -7, dx: 10 }, { tilt: 5 }],
        play: [[0, 2300], [1, 130], [0, 1200], [2, 700], [0, 900], [1, 130], [3, 500]],
    },
    'nav-contact': {
        size: [196, 240], foot: [98, 120], small: true,
        draw: ({ up }) => up === undefined ? box(-90, -75, 180, 153, 10, W, 10) + line('M-85-66 L0 14 L85-66', 10)
            : shape('M-90-70 L0-112 L90-70Z', G, 10) + at(0, -up, 1, box(-66, -66, 132, 110, 8, O, 10) + line('M-40-34 H40 M-40-8 H14', 9)) + shape('M-90-74 L0 11 L90-74 V78 H-90Z', W, 10),
        drawings: [{}, { up: 2 }, { up: 20 }, { up: 38 }],
        play: [[0, 130], [1, 130], [2, 130], [3, 600], [2, 130], [1, 130], [0, 300]],
    },
    'nav-lang': {
        size: [192, 240], foot: [96, 120], small: true,
        draw: ({ a = 0, b = 0 }) => at(-2, -6, 0.98, at(-28, -22 + a, 1.85, shape('M-24-27 H20 Q30-27 30-17 V9 Q30 19 20 19 H-8 L-22 32 L-20 19 H-24 Q-33 19-33 9 V-17 Q-33-27-24-27Z', O) + line('M-25 7 L-15-17 L-5 7 M-21 0 H-9', 5))
            + at(34, 26 + b, 1.85, shape('M-24-25 H20 Q30-25 30-15 V13 Q30 23 20 23 L22 35 L8 23 H-24 Q-33 23-33 13 V-15 Q-33-25-24-25Z') + line('M-2-19 V-13 M-18-10 H14 M8-9 C4 4-8 12-18 15 M-12-9 C-8 4 4 12 14 15', 4.6))),
        drawings: [{}, { a: -12 }, { b: -12 }],
        play: [[1, 260], [0, 130], [2, 260], [0, 330]],
    },
    // The kinds of work: outlines (the first drawing), and coloured in when chosen (the second); the others are the small move.
    // Same height as the signs of the menu
    'kind-best': {
        size: [188, 240], foot: [94, 120], small: true,
        draw: ({ on = 1, r = 0 }) => at(0, 8, 1, shape(`M${Array.from({ length: 10 }, (_, i) => { const q = (i * Math.PI) / 5, l = i % 2 ? 40 : 80; return `${(Math.sin(q) * l).toFixed(1)} ${(-Math.cos(q) * l).toFixed(1)}`; }).join(' L')}Z`, on ? O : W, 10), r),
        drawings: [{ on: 0 }, {}, { r: -16 }, { r: 14 }],
        play: [[1, 90], [2, 170], [3, 170], [2, 170], [3, 170], [1, 400]],
    },
    'kind-products': {
        size: [128, 240], foot: [64, 120], small: true,
        draw: ({ on = 1, y = 0, r = 0 }) => at(0, 0, 1, box(-48, -73, 96, 146, 18, W, 10) + box(-24, -44 + y, 48, 40, 6, on ? O : W, 8) + line('M-22 20 H22 M-22 42 H4', 8), r),
        drawings: [{ on: 0 }, {}, { r: -7 }, { r: 7 }],
        play: [[1, 90], [2, 120], [3, 120], [2, 120], [3, 120], [1, 400]],
    },
    'kind-tools': {
        size: [192, 240], foot: [96, 120], small: true,
        draw: ({ on = 1, cursor = 1 }) => box(-87, -73, 174, 146, 14, W, 10) + shape('M-87-36 V-59 Q-87-73-73-73 H73 Q87-73 87-59 V-36Z', on ? O : W, 10) + line('M-54-10 L-26 14 L-54 38', 11) + (cursor ? line('M-4 38 H42', 11) : ''),
        drawings: [{ on: 0 }, {}, { cursor: 0 }, { cursor: 0 }],
        play: [[2, 190], [1, 230], [2, 190], [1, 230], [2, 190], [1, 400]],
    },
    'kind-games': {
        size: [160, 240], foot: [80, 120], small: true,
        draw: ({ on = 1, x = 0 }) => line(`M0 26 Q0-10 ${x}-44`, 13) + dot(x, -47, 25, on ? O : W, 10) + shape('M-64 73 V44 Q-64 24-44 24 H44 Q64 24 64 44 V73Z', W, 10) + line('M22 48 H38', 11),
        drawings: [{ on: 0 }, {}, { x: -34 }, { x: 34 }],
        play: [[1, 90], [2, 170], [3, 170], [2, 170], [3, 170], [1, 400]],
    },
    'kind-about': {
        size: [146, 240], foot: [73, 120], small: true,
        draw: ({ on = 1, ...m }) => at(0, 445.5, 1.21, on ? head(m.dx || -10, m.tilt || 0, m.mouth, m.blink) : head(-10, 0).replace(/(<path d="M-47 6[^>]*?fill=")[^"]*("[^>]*stroke-width=")4/, `$1${W}$26`)),
        drawings: [{ on: 0 }, {}, { tilt: -7, dx: 10 }, { blink: true }],
        play: [[1, 160], [3, 130], [1, 160], [2, 500], [1, 400]],
    },
    // Home page, opening. He sits on the last letter of the name and fishes: Codex. The one who draws is Claude Code, the one with the bucket Gemini
    fish: {
        size: [470, 500], foot: [110, 540],
        draw: ({ tip = [262, -372], y = -196, x = 262, swing = 0, tilt = 0, mouth, blink, feet = 0, turn = 0 }) => {
            const rod = line('M20-170 L98-214', 11) + line(`M92-210 L112-223 Q${(112 + tip[0]) / 2 - 12} ${(-223 + tip[1]) / 2 - 24} ${tip[0]} ${tip[1]}`, 6) + line(`M${tip[0]} ${tip[1]} Q${(tip[0] + x) / 2 + swing} ${(tip[1] + y) / 2} ${x} ${y - 52}`, 3.4);
            const fish = at(x, y - 54, 1, shape(`M-3 74 C2 84 ${-22 + turn * 0.6} 92 ${-26 + turn} 108 C-8 104 6 104 ${24 + turn} 110 C18 94 0 86 5 74Z`, O) + shape('M0 0 C24 14 30 50 2 80 C-28 50-24 14 0 0Z', O) + line('M-15 30 Q0 38 16 29', 4) + `<circle cx="7" cy="17" r="4" fill="${K}"/>` + line('M-4 50 q6 5 12 0 M-5 62 q5 4 9 0', 3.6), turn);
            return seated({ near: [46, -185], far: [93, -211], feet, tilt, mouth, blink, hold: rod + fish, logo: 'codex' });
        },
        drawings: [{}, { y: -188, feet: 6 }, { blink: true }, { tip: [266, -356], y: -166, feet: 6, turn: 5, tilt: 5 }, { tip: [250, -404], x: 246, y: -262, turn: -14, tilt: -6, mouth: 'open', feet: -8 }, { tip: [256, -396], x: 268, y: -244, turn: 12, tilt: -6, feet: -4 }],
        play: [[0, 700], [1, 700], [0, 600], [2, 130], [1, 600], [0, 500], [3, 260], [0, 160], [3, 260], [4, 520], [5, 260], [4, 260], [5, 260], [0, 700], [1, 700], [2, 130], [0, 260]],
    },
    // He stands on the ladder and draws on the photo (what he draws is in index.html). One round is seven seconds, like there
    paint: {
        size: [530, 760], foot: [180, 740],
        draw: ({ x = 0, y = 0, tilt = -4, blink, l }) => {
            const pencil = shape('M0 0 L46-17 V17Z', W) + `<path d="M0 0 L17-6.5 V6.5Z" fill="${K}"/>` + shape('M46-17 H300 V17 H46Z', O) + line('M46 0 H300', 4) + shape('M300-17 H316 V17 H300Z', G) + shape('M316-17 h10 q14 0 14 17 t-14 17 h-10Z', W);
            const [tx, ty] = [226 + x, -580 + y]; // the feet are on the rung, the point is at the hair
            return at(-22, 0, 1, man({ logo: 'claudecode', l, r: [120, -290, tx - 143, ty + 250], dx: 12, d: 1, back: 'l', tilt, blink, hold: at(tx, ty, 1, pencil, 120) }));
        },
        drawings: [{}, { x: 7, y: -11, tilt: -6 }, { x: 14, y: -22, tilt: -8 }, { x: 21, y: -33, tilt: -10 }, { blink: true }, { tilt: -6, l: [-108, -236, -120, -314] }, { tilt: -6, l: [-100, -240, -82, -324] }],
        play: [[1, 180], [2, 180], [3, 180], [2, 180], [1, 180], [2, 180], [3, 180], [2, 180], [1, 180], [0, 880], [4, 130], [0, 670], [5, 220], [6, 220], [5, 220], [6, 220], [0, 1400], [4, 130], [0, 400], [2, 150], [1, 150], [2, 150], [1, 150], [2, 190], [0, 110]],
    },
    // He brings the paint (to the right; css turns him round for the way back)
    walk: {
        size: [300, 470], foot: [150, 455],
        draw: ({ step = 0 }) => man({ logo: 'gemini', chest: [-7, -226, 68], dx: 12, d: 1, back: 'l', tilt: step % 2 ? 2 : 0, up: step % 2 ? 5 : 0, hips: 10,
            legs: [[[20, -90, -46, -28], [40, -90, 50, -17]], [[60, -100, -20, -50], [20, -80, 6, -14]], [[40, -90, 50, -17], [20, -90, -46, -28]], [[20, -80, 6, -14], [60, -100, -20, -50]]][step],
            shoes: [[32, -14], [46, 0], [-14, 32], [0, 46]][step],
            l: [[-90, -212, -54, -156], undefined, [-96, -216, -84, -162], undefined][step],
            r: [104, -220, 90, -164], hold: at(90, -164, 1, bucket, [6, 0, -6, 0][step]) }),
        drawings: [{}, { step: 1 }, { step: 2 }, { step: 3 }],
        play: [[0, 150], [1, 150], [2, 150], [3, 150]],
    },
    // Then he looks up, lifts the bucket and waves to the one on the ladder
    bring: {
        size: [300, 470], foot: [150, 455],
        draw: ({ r = [104, -220, 90, -164], l, tilt = -10, blink }) => man({ logo: 'gemini', chest: [-7, -226, 68], l, r, dx: 12, d: 1, back: 'l', tilt, blink, hold: at(r[2], r[3], 1, bucket) }),
        drawings: [{}, { blink: true }, { r: [56, -200, 106, -236], tilt: -12 }, { l: [-104, -240, -122, -318] }, { l: [-98, -240, -84, -326] }],
        play: [[0, 900], [1, 130], [0, 670], [2, 700], [0, 300], [2, 700], [0, 700], [3, 210], [4, 210], [3, 210], [4, 210], [3, 210], [0, 1200], [1, 130], [0, 520]],
    },
    // The library page (library.js draws both into its picture): he looks from his phone to the shelves and does not know where
    // to go; at the end he has the book
    seek: {
        size: [400, 500], foot: [200, 480], fine: true,
        draw: ({ found, scratch, y = 0, ...m }) => man(found ? { r: [104, -262, 100, -330 + y], dx: 12, d: 1, back: 'l', tilt: -5 + y * 0.2, ...m, hold: at(104, -374 + y, 1, box(-31, -44, 62, 88, 6, O) + line('M-17-41 V41', 4) + line('M0-20 H18 M0-5 H12', 5), 8) }
            : { l: [-90, -200, -88, -236], r: scratch ? [104, -300, scratch, -372] : undefined, tilt: -5, both: true, ...m, hold: phone(-98, -254, -12) }),
        drawings: [{}, { blink: true }, { dx: 12, tilt: 4 }, { dx: 8, tilt: 3, scratch: 52 }, { dx: 8, tilt: -2, scratch: 63 }, { found: true }, { found: true, y: -16 }, { found: true, blink: true }],
        play: [[0, 900], [2, 600], [3, 200], [4, 200], [3, 200], [4, 200], [2, 500], [1, 130]],
    },
    follow: {
        size: [320, 480], foot: [160, 460],
        draw: ({ step = 0 }) => man({ dx: 12, d: 1, back: 'l', tilt: step % 2 ? 4 : 2, up: step % 2 ? 5 : 0, hips: 10,
            legs: [[[20, -90, -46, -28], [40, -90, 50, -17]], [[60, -100, -20, -50], [20, -80, 6, -14]], [[40, -90, 50, -17], [20, -90, -46, -28]], [[20, -80, 6, -14], [60, -100, -20, -50]]][step],
            shoes: [[32, -14], [46, 0], [-14, 32], [0, 46]][step],
            l: [[-90, -212, -58, -160], undefined, [-96, -216, -84, -162], undefined][step],
            r: [96, -190, 88, -236], hold: phone(98, -254, 12) }),
        drawings: [{}, { step: 1 }, { step: 2 }, { step: 3 }],
        play: [[0, 150], [1, 150], [2, 150], [3, 150]],
    },
    // The case about the library app (ar-case.js says which drawing is there): the four students of the interviews, two drawings each
    asked: {
        size: [260, 480], foot: [130, 465], still: true,
        draw: ({ who, moves }) => man({ ...[
            { hair: 'bob', wear: W, l: [-90, -200, -14, -196], r: moves ? [104, -300, 60, -370] : [90, -200, 14, -192], both: true, dx: -8, tilt: moves ? -6 : -3, mouth: 'down', brows: brow(-8, 'sad') },
            { hair: 'curls', wear: K, r: moves ? [90, -220, 96, -272] : [90, -212, 66, -156], dx: 10, d: 1, back: 'l', tilt: 3, mouth: moves ? 'open' : '' },
            { hair: 'crop', wear: G, l: [-90, -200, 30, -214], r: [90, -200, -30, -204], both: true, dx: moves ? 10 : -10, tilt: moves ? 4 : -2, mouth: 'flat' },
            { friend: true, wear: W, l: moves ? [-104, -300, -56, -366] : [-90, -212, -64, -156], dx: -10, tilt: moves ? -7 : -3, mouth: 'doubt', brows: brow(-10, 'sad') },
        ][who] }),
        drawings: [0, 1, 2, 3].flatMap((who) => [{ who }, { who, moves: true }]),
    },
    // Emma, the persona: she waits, blinks, looks around, scratches her head, has the book
    emma: {
        size: [330, 490], foot: [180, 475], fine: true, still: true,
        draw: ({ scratch, found, y = 0, ...m }) => rucksack + man({ friend: true, wear: W, over: straps, tilt: -5, both: true, ...(found ? { r: [104, -262, 96, -318 + y], dx: 12, d: 1, tilt: -4 + y * 0.2, both: false, back: 'l', hold: at(96, -362 + y, 0.94, box(-31, -44, 62, 88, 6, O) + line('M-17-41 V41', 4) + line('M0-20 H18 M0-5 H12', 5), 8) }
            : { l: [-90, -200, -88, -236], r: scratch ? [104, -300, scratch, -372] : undefined, hold: phone(-98, -254, -12) }), ...m }),
        drawings: [{}, { blink: true }, { dx: 12, tilt: 4, mouth: 'doubt' }, { dx: 8, tilt: 3, scratch: 52, mouth: 'doubt', brows: brow(8, 'sad') }, { dx: 8, tilt: -2, scratch: 63, mouth: 'doubt', brows: brow(8, 'sad') }, { found: true }, { found: true, y: -14 }, { found: true, blink: true }],
    },
    'emma-walk': {
        size: [320, 480], foot: [160, 460], still: true,
        draw: ({ step = 0 }) => at(0, step % 2 ? -5 : 0, 1, rucksack) + man({ friend: true, wear: W, over: straps, dx: 12, d: 1, back: 'l', tilt: step % 2 ? 4 : 2, up: step % 2 ? 5 : 0, hips: 10,
            legs: [[[20, -90, -46, -28], [40, -90, 50, -17]], [[60, -100, -20, -50], [20, -80, 6, -14]], [[40, -90, 50, -17], [20, -90, -46, -28]], [[20, -80, 6, -14], [60, -100, -20, -50]]][step],
            shoes: [[32, -14], [46, 0], [-14, 32], [0, 46]][step],
            l: [[-90, -212, -58, -160], undefined, [-96, -216, -84, -162], undefined][step],
            r: [96, -190, 88, -236], hold: phone(98, -254, 12) }),
        drawings: [{}, { step: 1 }, { step: 2 }, { step: 3 }],
    },
    // Her five moods on the way: sure, puzzled, unsure, annoyed, disappointed
    moods: {
        size: [150, 160], foot: [75, 448], still: true,
        draw: ({ dx = 0, tilt = 0, mouth, brows }) => head(dx, tilt, mouth, false, true, { brows }),
        drawings: [{ dx: -4, tilt: -3 }, { dx: -10, tilt: -8, mouth: 'doubt', brows: brow(-10, 'odd') }, { dx: 11, tilt: 4, mouth: 'flat', brows: brow(11, 'sad') }, { mouth: 'cross', brows: brow(0, 'angry') }, { dx: -7, tilt: 7, mouth: 'down', brows: brow(-7, 'sad') }],
    },
    // The stops of the way through the app
    stops: {
        size: [150, 150], foot: [75, 75], still: true,
        draw: ({ i }) => [
            () => dot(-8, -8, 36, W, 6) + line('M18 18 L46 46', 13) + line('M-28-14 q5-14 18-17', 4),
            () => box(-34, -48, 68, 94, 7, W) + line('M-19-46 V44', 4) + line('M-3-22 H20 M-3-6 H12', 5),
            () => line('M-56 46 H56 M-56-46 H56') + box(-46, -34, 20, 80, 2, G, 4) + box(-22, -26, 18, 72, 2, W, 4) + `<g stroke-dasharray="7 9">${box(4, -34, 20, 80, 2, 'none', 4)}</g>` + box(32, -28, 16, 74, 2, K, 4),
            () => shape('M-54-30 L-18-44 L18-30 L54-44 V32 L18 46 L-18 32 L-54 46Z', W) + line('M-18-44 V32 M18-30 V46', 4) + `<g>${line('M-40 22 L-28 4 L4 8 L30-14', 6)}</g>` + dot(32, -16, 7, K, 0),
            () => box(-33, -56, 66, 112, 13, K) + flat(-24, -46, 48, 92, 7, W) + line('M0 34 V8 L12-6 V-22', 7) + line('M2-14 L12-26 L22-14', 6),
            () => box(-34, -48, 68, 94, 7, O) + line('M-19-46 V44', 4) + line('M-4 0 L6 11 L23-13', 7),
            () => line('M0-44 V-58', 5) + dot(0, -60, 5, K, 0) + box(-42, -44, 84, 66, 18, W) + dot(-16, -14, 5.5, K, 0) + dot(16, -14, 5.5, K, 0) + line('M-12 4 q12 9 24 0', 4.5) + box(-26, 28, 52, 24, 8, G),
        ][i](),
        drawings: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ i })),
    },
    // The five steps of the project: talking, slips of paper, the paper phone, the grey one, the finished one
    steps: {
        size: [170, 170], foot: [85, 85], still: true,
        draw: ({ i }) => { const phone = (fill, inside) => box(-40, -70, 80, 140, 15, fill, 6) + inside; return [
            () => box(-70, -58, 92, 62, 18, W, 6) + shape('M-48 3 L-54 24 L-26 4', W) + line('M-50-36 H2 M-50-18 H-16', 5) + box(-6, 0, 76, 52, 16, K, 5) + shape('M44 50 L54 70 L24 51', K) + dot(14, 26, 4, W, 0) + dot(32, 26, 4, W, 0) + dot(50, 26, 4, W, 0),
            () => at(-36, 12, 1, box(-34, -27, 68, 54, 4, G, 5), -15) + at(36, 14, 1, box(-34, -27, 68, 54, 4, W, 5) + line('M-18-8 H18 M-18 8 H6', 5), 13) + at(0, -10, 1, box(-42, -33, 84, 66, 4, W, 6) + line('M-24 18 V-2 L10-2 M0-13 L12-2 L0 9', 5) + dot(26, -2, 5, K, 0), -2),
            () => phone(K, box(-30, -56, 60, 112, 2, W, 3) + line('M-20-44 L20-12 M20-44 L-20-12 M-20-44 H20 V-12 H-20Z M-20 6 H18 M-20 20 H8 M-20 38 H20', 4)) + at(48, 26, 1, box(-6, -44, 12, 66, 2, W, 5) + shape('M-6 22 L0 38 L6 22', K), 24),
            () => phone(W, flat(-28, -52, 56, 40, 4, G) + flat(-28, -4, 25, 34, 4, G) + flat(3, -4, 25, 34, 4, G) + line('M-26 46 H26', 6)),
            () => phone(K, flat(-30, -58, 60, 116, 8, W) + line('M0 42 V20 L16 2 V-14', 9, O)) + `<g transform="translate(40 -52)">${dot(0, 0, 21, W, 6)}${line('M-9 0 L-2 8 L10-7', 6)}</g>`,
        ][i](); },
        drawings: [0, 1, 2, 3, 4].map((i) => ({ i })),
    },
    // The four of the group on their way together, then standing
    'team-walk': {
        size: [740, 480], foot: [345, 460], still: true,
        draw: ({ step, blink }) => [{ hair: 'bob', wear: W, friend: true }, {}, { hair: 'curls', wear: G, friend: true }, { hair: 'side', wear: W, friend: true }].map((p, i) => {
            const n = step === undefined ? -1 : (step + i) % 4, sheet = i === 3 ? { r: [98, -196, 92, -236], hold: at(98, -262, 1, box(-26, -34, 52, 68, 3, W, 5) + line('M-13-18 H13 M-13-4 H13 M-13 10 H3', 4), 8) } : {};
            return at(-222 + i * 148, 0, 0.97, man({ ...p, ...sheet, blink: blink === i, ...(n < 0 ? { dx: i < 2 ? 6 : -6, d: i < 2 ? 1 : -1 } : { dx: 12, d: 1, back: 'l', tilt: n % 2 ? 3 : 1, up: n % 2 ? 5 : 0, hips: 10,
                legs: [[[20, -90, -46, -28], [40, -90, 50, -17]], [[60, -100, -20, -50], [20, -80, 6, -14]], [[40, -90, 50, -17], [20, -90, -46, -28]], [[20, -80, 6, -14], [60, -100, -20, -50]]][n],
                shoes: [[32, -14], [46, 0], [-14, 32], [0, 46]][n], l: [[-90, -212, -58, -160], undefined, [-96, -216, -84, -162], undefined][n] }) }));
        }).join(''),
        drawings: [{ step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, {}, { blink: 1 }, { blink: 2 }],
    },
    // Where it goes wrong: a number nobody can read, shelves that look alike, a full shelf without the book
    trouble: {
        size: [460, 540], foot: [230, 522], still: true,
        draw: ({ i, moves }) => {
            const books = (x0, x1, y, k) => { let x = x0, out = '', n = k; while (x < x1 - 9) { const w = [19, 26, 15, 22, 17, 29, 20][n % 7]; out += box(x, y - 44 - ((n * 5) % 4) * 6, Math.min(w, x1 - x), 44 + ((n * 5) % 4) * 6, 2, [W, W, G, W, K, W, W, G, K][n % 9], 3.6); x += w; n++; } return out; };
            const shelf = (x, w, rows, h) => box(x, -h, w, h, 5, '#f4f1ec', 4.4) + Array.from({ length: rows }, (_, r) => { const y = -h + (h / rows) * (r + 1) - 4; return books(x + 7, x + w - 7, y, r * 4) + line(`M${x} ${y} H${x + w}`, 4.4); }).join('');
            if (i === 0) return `${at(86, -330, 1, box(-126, -92, 252, 180, 14, W, 6) + word(0, -14, 'QA76.9', 58) + word(0, 50, '.H85', 58), 4)}${ask(-152, -466, 0.95, -12)}
                ${at(-104, 0, 0.94, man({ friend: true, wear: W, dx: 11, d: 1, back: 'l', tilt: moves ? -2 : 4, mouth: 'doubt', brows: brow(11, 'sad'), r: [104, -300, moves ? 62 : 54, -370] }))}`;
            if (i === 1) return `${[-214, -68, 78].map((x) => shelf(x, 136, 6, 474)).join('')}${at(0, 8, 0.88, man({ hair: 'curls', wear: K, dx: moves ? 11 : -11, d: moves ? 1 : -1, tilt: moves ? 4 : -4, mouth: 'doubt', brows: brow(moves ? 11 : -11, 'sad') }))}`;
            return `${shelf(-66, 286, 6, 474)}${ask(-128, -468, 0.95, -8)}${at(-134, 0, 0.94, man({ hair: 'crop', wear: G, dx: 12, d: 1, back: 'l', tilt: moves ? -7 : 2, mouth: 'flat', brows: brow(12, 'sad'), r: moves ? [96, -240, 108, -322] : [96, -200, 114, -246] }))}`;
        },
        drawings: [0, 1, 2].flatMap((i) => [{ i }, { i, moves: true }]),
    },
    // The group at their table with the sheets and the cardboard phone; one after the other has something to say (who)
    team: {
        size: [980, 500], foot: [490, 480], still: true,
        draw: ({ who, blink }) => {
            const people = [{ hair: 'bob', wear: W, friend: true }, {}, { hair: 'curls', wear: G, friend: true }, { hair: 'side', wear: W, friend: true }], x = [-330, -112, 112, 330];
            const one = (p, i) => { const look = who === undefined || who === i ? 0 : Math.sign(who - i) * 11, up = who === i, right = i % 2 === 0; return at(x[i], 62, 0.96, man({ ...p, legs: [], dx: look, d: look < 0 ? -1 : 1, tilt: up ? -5 : look * 0.35, blink: blink === i, both: true, mouth: up ? 'open' : '',
                l: up && !right ? [-104, -262, -100, -330] : [-92, -206, -48, -164], r: up && right ? [104, -262, 100, -330] : [92, -206, 48, -164] })); };
            const sheet = (sx, r, k) => at(sx, -72, 1, `<g transform="skewX(-14) scale(1 .42)">${box(-38, -52, 76, 104, 3, W, 5)}${k ? line('M-24-34 H22 M-24-18 H8', 6) + box(-24, 0, 20, 28, 2, G, 5) + box(4, 0, 20, 28, 2, W, 5) : line('M-24-34 L24 34 M24-34 L-24 34', 5)}</g>`, r);
            return `${people.map(one).join('')}${flat(-430, -44, 860, 36, 0, '#f4f1ec')}${line('M-410-40 V0 M410-40 V0', 9)}${box(-470, -106, 940, 68, 14, W)}
                ${sheet(-292, -3, 1)}${sheet(-120, 4)}${sheet(120, -4, 1)}${at(304, -72, 1, `<g transform="skewX(-14) scale(1 .42)">${box(-34, -58, 68, 116, 13, K, 5)}${flat(-24, -46, 48, 92, 5, W)}${line('M0 34 V8 L12-6 V-24', 8, O)}</g>`)}`;
        },
        drawings: [{}, { blink: 1 }, { who: 0 }, { who: 1 }, { who: 2 }, { who: 3 }],
    },
    // The ten of the last test, three drawings each: with the book, with a second one (or without a clue), and just standing there
    ten: {
        size: [250, 500], foot: [125, 485], small: true, still: true,
        draw: ({ who, pose }) => {
            const [hair, wear, lost] = [['bob', K], ['crop', W], ['friend', G], ['curls', W, true], ['bun', K], ['spiky', G], ['side', K, true], ['friend', K], ['crop', G, true], ['bun', W]][who];
            const look = { friend: hair === 'friend', hair, wear, dx: who % 2 ? 10 : -10, d: who % 2 ? 1 : -1, tilt: who % 3 - 1 };
            const book = (x, y, r, f) => at(x, y, 0.86, box(-31, -44, 62, 88, 6, f) + line('M-17-41 V41', 4) + line('M0-20 H18 M0-5 H12', 5, f === K ? W : K), r);
            if (pose === 2) return man(look);
            if (pose === 1 && lost) return man({ ...look, dx: 8, tilt: 6, mouth: 'doubt', brows: brow(8, 'sad'), l: [-90, -200, -84, -236], r: [104, -300, 56, -370], both: true, hold: phone(-90, -252, -12) });
            return man({ ...look, both: pose === 1, l: pose === 1 ? [-104, -262, -82, -318] : undefined, r: [104, -262, 82, -318], hold: book(80, -356, 8, O) + (pose === 1 ? book(-80, -356, -8, W) : '') });
        },
        drawings: Array.from({ length: 30 }, (_, i) => ({ who: Math.floor(i / 3), pose: i % 3 })),
    },
    // The store (huawei-store.js). Chen Yu, a student: headphones and a rucksack. He waits, blinks, looks to both sides, has a doubt, is glad, reaches out
    chen: {
        size: [320, 490], foot: [160, 475], fine: true, still: true,
        draw: ({ doubt, ...m }) => rucksack + man({ ...CHEN, dx: 8, brows: cans(m.dx ?? 8) + (doubt ? brow(m.dx ?? 8, 'sad') : ''), mouth: doubt ? 'doubt' : '', ...m }),
        drawings: [{}, { blink: true }, { dx: 12, d: 1, back: 'l', tilt: 3 }, { dx: -12, tilt: -3 }, { doubt: true, tilt: 5 }, { doubt: true, tilt: -1, both: true, r: [104, -300, 60, -372] }, { l: [-104, -262, -98, -334], r: [104, -262, 98, -334], tilt: -4 }, { dx: 12, d: 1, back: 'l', tilt: -3, r: [104, -240, 122, -300] }],
    },
    'chen-walk': {
        size: [320, 490], foot: [160, 475], fine: true, still: true,
        draw: ({ step, blink }) => at(0, step % 2 ? -5 : 0, 1, rucksack) + man({ ...CHEN, brows: cans(12), ...(step === undefined ? { dx: 12, d: 1, back: 'l', tilt: 2, blink } : stride(step)) }),
        drawings: [{ step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, {}, { blink: true }],
    },
    // From behind: four steps, then he stands, then he reaches out
    'chen-back': {
        size: [320, 490], foot: [160, 475], fine: true, still: true,
        draw: ({ step, r, l }) => away({ ...CHEN, over: '', step, l, r, hairBack: NAPE.crop + cans(0), hold: `${shape('M-46-278 Q-62-272-62-236 V-164 Q-62-146-44-146 H44 Q62-146 62-164 V-236 Q62-272 46-278 Z', G)}${line('M-42-214 H42', 5)}${box(-34, -200, 68, 40, 9, G, 5)}${line('M-12-278 q12-16 24 0', 6)}` }),
        drawings: [{ step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, {}, { r: [98, -226, 118, -286] }, { r: [104, -262, 112, -330] }, { l: [-98, -226, -118, -286] }],
    },
    // Lin Wei compares before he buys: glasses, a jacket, his bag. Waits, blinks, looks to both sides, has a doubt, a phone in each hand (twice), one phone, reaches out
    lin: {
        size: [330, 490], foot: [165, 475], fine: true, still: true,
        draw: ({ doubt, bag = true, ...m }) => man({ ...LIN, dx: 8, brows: specs(m.dx ?? 8) + (doubt ? brow(m.dx ?? 8, 'odd') : ''), mouth: doubt ? 'flat' : '', ...(bag ? { r: [92, -212, 72, -158], hold: at(72, -158, 1, BAG) } : {}), ...m }),
        drawings: [{}, { blink: true }, { dx: 12, d: 1, back: 'l', tilt: 3 }, { dx: -12, tilt: -3 }, { doubt: true, tilt: -5 }, { bag: false, dx: -11, tilt: -3, both: true, ...PHONES(-8) }, { bag: false, dx: 11, tilt: 3, both: true, ...PHONES(8) }, { bag: false, dx: 9, tilt: -3, r: [104, -240, 110, -296], hold: at(110, -316, 1, phone(0, 0, 8)) }, { dx: 12, d: 1, back: 'l', tilt: -3, r: [104, -240, 122, -300], bag: false }],
    },
    'lin-walk': {
        size: [320, 490], foot: [160, 475], fine: true, still: true,
        draw: ({ step, blink }) => { const m = step === undefined ? { dx: 12, d: 1, back: 'l', tilt: 2, blink, r: [92, -212, 72, -158] } : stride(step); return man({ ...LIN, brows: specs(12), ...m, hold: at(m.r[2], m.r[3], 1, BAG) }); },
        drawings: [{ step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, {}, { blink: true }],
    },
    'lin-back': {
        size: [320, 490], foot: [160, 475], fine: true, still: true,
        draw: ({ step, r, l, bag = true }) => away({ ...LIN, over: line('M0-282 V-160', 3.4, '#6f6860'), step, r, l: l || (bag ? [-90, -212, -72, -158] : undefined), hairBack: NAPE.side, hold: bag && !l ? at(-72, -158, 1, BAG) : '' }),
        drawings: [{ step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, {}, { r: [98, -226, 118, -286] }, { r: [104, -262, 112, -330] }, { bag: false, l: [-98, -226, -118, -286] }],
    },
    // Myself, on the way through the five steps: the plan of the store under my arm
    'me-walk': {
        size: [320, 490], foot: [160, 475], fine: true, still: true,
        draw: ({ step, blink }) => man({ ...(step === undefined ? { dx: 12, d: 1, back: 'l', tilt: 2, blink } : stride(step)), r: [98, -214, 56, -178], hold: at(66, -196, 1, box(-88, -13, 150, 26, 13, W, 6) + dot(62, 0, 13, G, 6) + line('M-50-13 V13', 6, O), -16) }),
        drawings: [{ step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, {}, { blink: true }],
    },
    // Somebody in a wheelchair, from the front: hands on the wheels, blinks, looks and reaches to the side
    wheels: {
        size: [330, 440], foot: [150, 425], fine: true, still: true,
        draw: ({ blink, reach }) => {
            const wheel = (x) => box(x - 9, -150, 18, 150, 9, G, 6), small = (x) => box(x - 6, -36, 12, 36, 6, G, 5);
            return `${line('M-60-262 h-14 M60-262 h14', 9)}${box(-60, -258, 120, 150, 10, G, 6)}${wheel(-88)}${wheel(88)}${line('M-74-128 H74', 8)}${small(-54)}${small(54)}
                ${at(0, 38, 1, man({ hair: 'bun', wear: O, sits: true, dx: reach ? 12 : 7, d: 1, back: 'l', blink, tilt: reach ? -3 : 1, legs: [[-32, -150, -28, -74], [32, -150, 28, -74]], l: [-96, -218, -88, -176], r: reach ? [104, -270, 128, -334] : [96, -218, 88, -176] }))}
                ${line('M-50-30 H-8 M8-30 H50', 7)}`;
        },
        drawings: [{}, { blink: true }, { reach: true }],
    },
    // How the two of them feel on the way through a store: so-so, good, very good, puzzled, let down. First Chen Yu, then Lin Wei
    feelings: {
        size: [160, 170], foot: [80, 452], still: true,
        draw: ({ who, i }) => { const dx = [9, 6, 4, -9, -7][i], wear = who ? specs(dx) : cans(dx); return head(dx, [0, -3, -6, -7, 7][i], ['flat', '', 'open', 'doubt', 'down'][i], false, false, { hair: who ? 'side' : 'crop', brows: wear + [ '', '', '', brow(dx, 'odd'), brow(dx, 'sad')][i] }); },
        drawings: [0, 1].flatMap((who) => [0, 1, 2, 3, 4].map((i) => ({ who, i }))),
    },
    // The five steps of the store: asking around, two kinds of people, the plan, a hand and its answer, measuring
    'store-steps': {
        size: [170, 170], foot: [85, 85], still: true,
        draw: ({ i }) => [
            () => box(-52, -62, 104, 134, 9, W, 6) + box(-24, -76, 48, 26, 7, K, 4) + [0, 1, 2].map((k) => dot(-28, -24 + k * 34, 8, k === 1 ? O : W, 5) + line(`M-8 ${-24 + k * 34} H${[32, 22, 28][k]}`, 6)).join(''),
            () => at(-38, 14, 0.78, head(-6, -4, '', false, false, { hair: 'crop', brows: cans(-6) }).replace('translate(0 -352)', '')) + at(38, 14, 0.78, head(8, 3, '', false, false, { hair: 'side', brows: specs(8) }).replace('translate(0 -352)', '')),
            () => box(-70, -58, 140, 116, 4, W, 6) + line('M-70-8 H-34 M-8-58 V-26 M70 16 H34 M10 58 V30', 6) + line('M-70 34 H-30 Q-14 34-14 18 V4 Q-14-10 0-10 H40 V-34', 11) + line('M-70 34 H-30 Q-14 34-14 18 V4 Q-14-10 0-10 H40 V-34', 6, O) + dot(40, -36, 9, K, 0),
            () => shape('M18 70 L-6-14 L26-60 L54-10 L42 70Z', O, 6) + line('M26-60 L22 70 M-6-14 L24 0 L54-10', 4) + line('M-64 58 L-24 30', 28) + line('M-64 58 L-24 30', 18, W) + dot(-20, 28, 15, W, 6) + line('M-30-22 l-15-9 M-14-52 l-9-14 M64-44 l12-12', 5),
            () => at(0, 8, 1, `${box(-76, -20, 152, 40, 4, O, 6)}${line('M-56-20 V-4 M-36-20 V4 M-16-20 V-4 M4-20 V4 M24-20 V-4 M44-20 V4 M64-20 V-4', 4.5)}`, -24) + at(38, 48, 1, dot(0, 0, 22, W, 6) + line('M-10 0 L-2 8 L11-8', 6)),
        ][i](),
        drawings: [0, 1, 2, 3, 4].map((i) => ({ i })),
    },
    // The Argus page (argus.js says which drawing is there). In bed he pulls the cord of the lamp and sleeps until it is morning; the page draws the lamp
    bed: {
        size: [600, 470], foot: [170, 455], still: true,
        draw: ({ y, elbow = -214, asleep, zz = 0, ...m }) => `${line('M-124 0 V-206', 15)}${line('M-124-4 V-202', 5, W)}${box(-112, -154, 104, 52, 20, W)}
            ${line(`M-62-455 V${(y ?? -296) + 64}`, 4.5)}${dot(-62, (y ?? -296) + 76, 12, O)}
            ${asleep ? at(318, -126, 1, man({ legs: [], dx: 0, l: [-70, -206, -6, -196], r: [70, -206, 6, -196], both: true, blink: true, mouth: 'flat' }), -90) + word(-4, -216 - zz * 6, 'z', 40) + word(32, -252 - zz * 10, 'z', 54)
                : at(30, 44, 1, man({ legs: [], r: [84, -200, 60, -168], both: true, ...(y === undefined ? {} : { l: [-106, elbow, -92, y] }), ...m }))}
            ${shape(asleep ? `M20-100 C8-164 14-${208 + zz * 4} 84-${206 + zz * 4} C160-${204 + zz * 3} 190-152 262-146 S330-168 352-158 Q376-146 374-100Z` : 'M-22-100 C-26-128-8-142 30-142 C110-142 190-150 262-146 S330-168 352-158 Q376-146 374-100Z', O)}
            ${box(-120, -104, 504, 48, 12, W)}${box(-132, -58, 528, 24, 6, G)}${line('M-112-34 V-4 M376-34 V-4', 10)}`,
        // 0 and 1 he holds the cord, 2 and 3 pulls it, 4 has let go; 5 and 6 asleep; 7 and 8 he stretches, 9 awake, 10 blinks
        drawings: [{ y: -262, tilt: -2 }, { y: -346, elbow: -300, tilt: -5 }, { y: -262, tilt: 2 }, { y: -204, tilt: 5 }, { tilt: -2 }, { asleep: true }, { asleep: true, zz: 1 },
            ...[-4, 4].map((tilt) => ({ l: [-116, -300, -78 - tilt * 2, -384], r: [116, -300, 78 - tilt * 2, -384], tilt, blink: true, mouth: 'open' })), { dx: 12, d: 1, high: 8, tilt: 3 }, { dx: 12, d: 1, high: 8, tilt: 3, blink: true }],
    },
    // In the middle of the work the quota is used up: the light on the laptop goes out, and he with it
    stuck: {
        size: [420, 500], foot: [0, 485], still: true,
        draw: ({ gone, tilt = 2, blink }) => `${at(210, 0, 1, man({ legs: [], tilt, blink, ...(gone ? { l: [-112, -306, -48, -376], r: [112, -306, 48, -376], both: true, mouth: 'open', brows: brow(-12, 'sad') } : { l: [-70, -220, -30, -170], r: [70, -220, 30, -170] }) }))}
            ${gone ? line('M112-440 l-16-13 M98-404 l-21-5 M308-440 l16-13 M322-404 l21-5') : ''}
            ${box(32, -140, 356, 139, 0, W)}${box(8, -156, 404, 20, 6, W)}${at(210, -154, 1, `${box(-84, -108, 168, 104, 12, W)}${box(-15, -72, 30, 30, 2, gone ? G : O, 4)}${line('M-92-2 H92', 6)}`)}`,
        drawings: [{}, { tilt: -2 }, { blink: true }, { gone: true, tilt: 0 }, { gone: true, tilt: -6 }, { gone: true, tilt: 6 }, { gone: true, tilt: 0, blink: true }],
    },
    // One look at the menu bar, and he can go on with his coffee; then it tells him that there is not much left
    coffee: {
        size: [330, 510], foot: [130, 495], still: true,
        draw: ({ sip, warm = 0, hail, ...m }) => {
            const [x, y] = sip ? [40, -318] : [84, -224];
            return `${box(-58, -88, 116, 88, 5, W)}${line('M-58-62 h116', 4)}
                ${at(0, 46, 1, man({ sits: true, both: true, dx: 12, d: 1, legs: [[104, -148, 112, -60], [84, -140, 76, -60]], l: [-104, -212, -60, -166], r: sip ? [110, -262, x + 8, y] : [96, -206, x, y], mouth: hail === true ? 'open' : '', ...m,
                    hold: at(x, y, 1, shape('M-17-24 H19 L15 16 H-13Z', O) + (sip ? '' : line(`M-5 ${-38 - warm} q-7-8 0-16 q7-8 0-16 M9 ${-40 - warm} q-7-8 0-16`, 3.6)), sip ? -34 : 0) }))}
                ${hail === 'done' ? line('M-22-450 l16 17 l32-38', 11, O) : hail ? line('M2-478 V-440', 10, O) + line('M2-419 V-418', 11, O) : ''}`;
        },
        // 0 and 1 the coffee steams, 2 he drinks, 3 and 4 he looks up, 5 and 6 he looks up: there is something, 7 and 8: it is done
        drawings: [{}, { warm: 5 }, { sip: true, blink: true, tilt: -5 }, { high: 10, tilt: -4 }, { high: 10, tilt: -4, warm: 5, blink: true }, { hail: true, high: 10, tilt: -5 }, { hail: true, high: 10, tilt: -2, warm: 5 }, { hail: 'done', high: 10, tilt: -5 }, { hail: 'done', high: 10, tilt: -2, warm: 5 }],
    },
    // Codex and Claude Code, the one who has the work, and the box on its way through the air
    codex: WORKER(1, 'codex'),
    claude: WORKER(-1, 'claudecode'),
    giver: {
        size: [330, 460], foot: [165, 445], small: true, still: true,
        draw: ({ empty, ...m }) => man({ ...(empty ? {} : { l: [-100, -206, -62, -200], r: [100, -206, 62, -200], both: true, hold: at(0, -206, 1, JOB) }), ...m }),
        // 0 looks left, 1 right, 2 up, 3 throws to the left, 4 empty hands, 5 blinks, 6 throws to the right, 7 empty hands, 8 blinks, 9 has it and blinks
        drawings: [{}, { dx: 12, d: 1 }, { dx: 0, high: 10, mouth: 'open' }, { empty: true, l: [-100, -262, -118, -318], r: [0, -250, -58, -318], both: true, tilt: -5 }, { empty: true }, { empty: true, blink: true }, { empty: true, dx: 12, d: 1, l: [0, -250, 58, -318], r: [100, -262, 118, -318], both: true, tilt: 5 }, { empty: true, dx: 12, d: 1 }, { empty: true, dx: 12, d: 1, blink: true }, { blink: true }],
    },
    job: { size: [130, 110], foot: [65, 55], still: true, draw: () => JOB, drawings: [{}, {}] },
    // He points at the notch with a cursor on a pole. The page draws the rest of the pole: from the top of the drawing, at 76 % of its width, up to where the notch ends
    pointer: {
        size: [260, 480], foot: [130, 465], small: true, still: true,
        draw: ({ y = 0, ...m }) => man({ l: [-10, -170, 68, -214 - y], r: [106, -262, 68, -312 - y], both: true, dx: 12, d: 1, high: 9, ...m, hold: line(`M68 ${-150 - y} V-500`, 10) }),
        // 0 holds it there, 1 blinks, 2 taps, 3 looks to the side
        drawings: [{}, { blink: true }, { y: 20, up: 7, tilt: -4 }, { high: 0, tilt: 3 }],
    },
    // By day at the Mac, in the evening at the Windows computer: 0 and 1 he types, 2 blinks, 3 nobody there; 4 to 7 the same at the other desk
    desks: {
        size: [420, 480], foot: [0, 465], small: true, still: true,
        draw: ({ pc, away, tilt = 2, blink }) => `${away ? '' : at(210, 0, 1, man({ legs: [], tilt: pc ? -tilt : tilt, dx: pc ? -12 : 12, d: pc ? -1 : 1, blink, l: [-70, -220, -30, -170], r: [70, -220, 30, -170] }))}
            ${box(32, -140, 356, 139, 0, W)}${box(8, -156, 404, 20, 6, W)}
            ${at(210, -154, 1, pc ? `${line('M-46-2 H46', 6)}${box(-98, -118, 196, 112, 8, W)}${[[-15, -78], [3, -78], [-15, -60], [3, -60]].map(([x, y]) => flat(x, y, 13, 13, 1.5, away ? G : K)).join('')}${box(118, -92, 50, 88, 5, W)}${dot(143, -74, 5, away ? G : O, 3.6)}${line('M130-24 h26 M130-36 h26', 3.6)}`
            : `${box(-84, -108, 168, 104, 12, W)}${box(-15, -72, 30, 30, 2, away ? G : O, 4)}${line('M-92-2 H92', 6)}`)}`,
        drawings: [{}, { tilt: -2 }, { blink: true }, { away: true }, { pc: true }, { pc: true, tilt: -2 }, { pc: true, blink: true }, { pc: true, away: true }],
    },
    // The folder both computers write to: more and more sheets in it
    folder: {
        size: [240, 210], foot: [120, 195], small: true, still: true,
        draw: ({ n = 0 }) => `${shape('M-92 0 V-116 q0-8 8-8 H-34 l14 16 H84 q8 0 8 8 V0Z', G)}${Array.from({ length: n }, (_, i) => at([-22, 14, -4, 24, -30][i], [-6, -14, -24, -34, -42][i], 1, box(-58, -122, 116, 120, 3, W, 4.4) + line('M-40-104 h54 M-40-90 h34', 4.4), [-3, 2, -1, 4, -5][i])).reverse().join('')}${shape('M-100-84 H100 L88 0 H-88Z', O)}`,
        drawings: [{}, { n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }, { n: 5 }],
    },
    // The GM3 page (gm3.js says which drawing is there). Opening: he waters his monstera, and its new leaf opens
    water: {
        size: [504, 480], foot: [402, 465], small: true, still: true,
        draw: ({ pour, now = 0, blink, tilt = 0 }) => `${plant(-252, now)}${pour ? drops(-214, -184, pour > 1) : ''}
            ${man({ l: pour ? [-110, -300, -142, -252] : [-104, -196, -92, -202], tilt: pour ? -5 : tilt, blink, hold: pour ? can(-142, -252, -30) : can(-92, -202, -4) })}`,
        drawings: [{}, { pour: 1 }, { pour: 2 }, { pour: 1, now: 1 }, { now: 2, tilt: -4 }, { now: 2, tilt: -4, blink: true }],
    },
    // The other way: the note is gone, and the can falls over
    gone: {
        size: [504, 480], foot: [402, 465], small: true, still: true,
        draw: ({ pour, shock, blink }) => `${plant(-252, 0, 0, shock ? 1 : 0)}${pour ? drops(-214, -184, pour > 1) : ''}
            ${shock ? shape('M-196 1 Q-184-13-150-9 Q-128-15-112 1Z', W, 4) + can(-84, -69, -36) + man({ l: [-112, -306, -48, -376], r: [112, -306, 48, -376], both: true, dx: 12, d: 1, mouth: 'open', brows: brow(12, 'sad'), tilt: shock > 1 ? 6 : 1, blink })
        : man({ l: pour ? [-110, -300, -142, -252] : [-104, -196, -92, -202], tilt: pour ? -5 : 0, blink, hold: pour ? can(-142, -252, -30) : can(-92, -202, -4) })}`,
        drawings: [{}, { pour: 1 }, { pour: 2 }, { shock: 1 }, { shock: 2 }, { shock: 1, blink: true }],
    },
    // The box with the notes. He looks up at the pile of pages, puts them in, thinks of a question, takes a note out
    clerk: {
        size: [370, 480], foot: [130, 465], still: true,
        draw: ({ r = [96, -236, 128, -196], card, up, think, blink, tilt = 3, mouth }) => man({ r, l: think ? [-104, -300, -52, -372] : undefined, dx: 12, d: 1, back: 'l', both: !!think, tilt, blink, mouth, hold: card ? at(r[2], r[3], 1, box(-20, -66, 92, 62, 6, card > 1 ? O : W) + bars(-6, -48, 52), up ? 6 : 0) : '' }),
        drawings: [{}, { r: [100, -250, 126, -222], card: 1, tilt: 1 }, { r: undefined, tilt: -9, mouth: 'open', dx: 12 }, { think: true, tilt: 4 }, { r: [104, -262, 122, -300], card: 2, up: true, tilt: -4 }, { blink: true }, { think: true, tilt: 4, blink: true }],
    },
    // He pulls the edge of the window to the right, or pushes it back; his hand is always at the same place
    edge: {
        size: [360, 480], foot: [200, 465], small: true, still: true,
        draw: ({ step, back, blink }) => {
            const [dx, d] = back ? [-12, -1] : [12, 1], go = step === undefined ? {} : stride(step), flip = (a) => a && a.map((v, i) => (i % 2 ? v : -v));
            const legs = go.legs && (back ? [flip(go.legs[1]), flip(go.legs[0])] : go.legs), shoes = go.shoes && (back ? [-go.shoes[1], -go.shoes[0]] : go.shoes);
            return man({ dx: step === undefined ? -12 : dx, d, both: true, blink, tilt: step === undefined ? -2 : back ? -5 : 7, up: go.up, hips: go.hips ?? 20, ...(legs ? { legs, shoes } : {}), l: back ? [-104, -196, -118, -240] : [-88, -200, -118, -240], r: back ? [20, -180, -72, -224] : step === undefined ? undefined : [96, -206, [84, 74, 64, 74][step], [-168, -158, -162, -158][step]] });
        },
        drawings: [{}, { step: 0 }, { step: 1 }, { step: 2 }, { step: 3 }, { step: 0, back: true }, { step: 1, back: true }, { step: 2, back: true }, { step: 3, back: true }, { blink: true }],
    },
    // Two pages, two numbers: he measures how high the message is, twice, and shrugs
    tape: {
        size: [330, 480], foot: [190, 465], small: true, still: true,
        draw: ({ high = 128, shrug, blink }) => shrug ? man({ l: [-110, -190, -118, -262], r: [110, -190, 118, -262], both: true, tilt: 7, mouth: 'doubt', brows: brow(-12, 'odd'), blink })
            : man({ l: [-104, -216, -104, -high - 30], r: [104, -212, 52, -176], tilt: -6, blink, both: true, hold: `${box(-114, -high, 20, high, 0, W, 4)}${Array.from({ length: Math.floor(high / 14) }, (_, i) => line(`M-112 ${-9 - i * 14} h${i % 3 ? 7 : 13}`, 3)).join('')}${box(-132, -high - 54, 56, 54, 12, O)}${dot(-104, -high - 27, 9)}` }),
        drawings: [{}, { high: 136 }, { shrug: true }, { shrug: true, blink: true }],
    },
    // The end: the plant has grown, and he waves
    bloom: {
        size: [584, 480], foot: [422, 465],
        draw: ({ hand = [104, -240, 122, -318], blink, tilt = 3 }) => `${plant(-262, 2, 1)}${man({ l: [-92, -206, -66, -166], r: hand, dx: 10, d: 1, tilt, blink, both: true, hold: can(-66, -166, -3) })}`,
        drawings: [{}, { hand: [98, -240, 88, -326], tilt: 0 }, { blink: true }],
        play: [[0, 1300], [1, 210], [0, 210], [1, 210], [0, 210], [1, 210], [0, 1900], [2, 130], [0, 1500]],
    },
};
// The covers move as well: the whole picture, a little coarser than the still one that lies below it
for (const [name, move] of Object.entries(moves)) films[`cover-${name}`] = { size: [800, 600], scale: 1.2, cover: name, ...move };
const sheet = (name) => {
    if (films[name].cover) return `<div style="display:flex">${films[name].drawings.map((m) => drawCover(films[name].cover, m)).join('')}</div>`;
    const { size: [w, h], foot, draw, drawings } = films[name];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * drawings.length} ${h}" width="${w * drawings.length}" height="${h}">${drawings.map((d, i) => `<svg x="${i * w}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${HAND}</defs><g filter="url(#hand)">${at(...foot, 1, draw(d))}</g></svg>`).join('')}</svg>`;
};
const css = () => `/* The moving figures. Written by design/figures.js, which also draws them: change them there. */
.film { display: block; background-position: 0 0; background-repeat: no-repeat; }
${Object.entries(films).map(([name, { size: [w, h], drawings, play, still }]) => {
        const last = drawings.length - 1;
        // still: the page says which drawing it wants (--n)
        if (still) return `.film.${name} { aspect-ratio: ${w} / ${h}; background-image: url('images/figures/${name}.webp'); background-size: ${drawings.length * 100}% 100%; background-position-x: calc(var(--n, 0) * ${+(100 / last).toFixed(4)}%); }`;
        const whole = play.reduce((sum, [, ms]) => sum + ms, 0);
        let t = 0;
        const steps = play.map(([n, ms]) => { const step = `${+((t / whole) * 100).toFixed(2)}% { background-position-x: ${+((n / last) * 100).toFixed(3)}%; }`; t += ms; return step; });
        return `.film.${name} { aspect-ratio: ${w} / ${h}; background-image: url('images/${name.startsWith('cover-') ? `covers/${name.slice(6)}-moving` : `figures/${name}`}.webp'); background-size: ${drawings.length * 100}% 100%; animation: film-${name} ${whole}ms step-end infinite; }\n@keyframes film-${name} { ${steps.join(' ')} }`;
    }).join('\n')}
@media (prefers-reduced-motion: reduce) { .film { animation: none !important; } }
`;
module.exports = { films, sheet };

if (require.main === module) (async () => {
    const fs = require('fs'), dir = `${__dirname}/../images/figures`;
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    const sharp = await browser.newPage({ deviceScaleFactor: 1.75 }), coarse = await browser.newPage({ deviceScaleFactor: 1.2 }), finest = await browser.newPage({ deviceScaleFactor: 2.4 });
    fs.mkdirSync(dir, { recursive: true });
    const font = fs.readFileSync(`${__dirname}/../fonts/hanken-grotesk.woff2`).toString('base64');
    for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(films)) {
        const { size: [w, h], drawings, cover, small, fine } = films[name];
        const page = cover || small ? coarse : fine ? finest : sharp;
        await page.setViewportSize({ width: w * drawings.length, height: h });
        await page.setContent(`<style>@font-face { font-family: 'Hanken Grotesk'; font-weight: 100 900; src: url(data:font/woff2;base64,${font}); }</style><body style="margin:0">${sheet(name)}`);
        await page.evaluate(() => document.fonts.ready);
        const webp = await page.evaluate(async (png) => {
            const img = await createImageBitmap(await (await fetch(png)).blob());
            const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
            c.getContext('2d').drawImage(img, 0, 0);
            return c.toDataURL('image/webp', 0.72);
        }, `data:image/png;base64,${(await page.screenshot({ omitBackground: !cover })).toString('base64')}`);
        fs.writeFileSync(cover ? `${__dirname}/../images/covers/${cover}-moving.webp` : `${dir}/${name}.webp`, Buffer.from(webp.split(',')[1], 'base64'));
    }
    fs.writeFileSync(`${__dirname}/../figures.css`, css());
    await browser.close();
})();
