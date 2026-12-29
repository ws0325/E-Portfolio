// Draws the covers of the home page: one figure (black hair, black T-shirt), black, white and one orange, on a line.
// To draw them again, or a new one:  node design/covers.js [name]   (needs Playwright; writes images/covers/<name>.webp)
// The moving figures of the pages are drawn in design/figures.js with the same parts.
// The small orange pixel is not in the pictures. It stands on them in index.html (.pixel), because it can hop.
const K = '#161412', O = '#ff8552', W = '#ffffff', P = '#f4f1ec', G = '#dcd7cf', CARD = '#efe7d9', LW = 5; // CARD: the ground, the same as --card in home.css; whatever is white is painted white

// ---- Parts
const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const line = (d, w = LW, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, f = W, w = LW) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tube = (d, w, f = W) => line(d, w + LW * 2) + line(d, w, f);
const box = (x, y, w, h, r, f = W, lw = LW) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="${lw}"/>`;
const flat = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const dot = (x, y, r, f = W, w = LW) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
const bars = (x, y, w, k = 2) => Array.from({ length: k }, (_, i) => line(`M${x} ${y + i * 15} h${w * (i ? 0.62 : 1)}`, i ? 4 : 6)).join('');
const ground = (a = 90, b = 710, y = 540) => line(`M${a} ${y} H${b}`);

// ---- The figure: 0 0 is the ground between his feet, he is about 430 tall. dx is where he looks (-12 to 12), l and r
// are the arms on the left and right of the picture: where the elbow points (x, y) and where the hand is (x, y). back: the arm that is behind the body.
// Other people have other hair (`hair`), and a face can say more than a smile (`mouth`, `brows`) or look up (`high`)
const HAIR = {
    bob: 'M-52 36 C-68-28-54-80 0-80 C54-80 68-28 52 36 L35 38 C43 12 42-6 36-22 C14-17-14-17-36-22 C-42-6-43 12-35 38Z',
    bun: 'M-46 4 C-58-46-38-70-17-74 C-29-102 29-102 17-74 C38-70 58-46 46 4 C42-20 28-32 6-40 C-12-30-36-22-46 4Z',
    curls: 'M-46 8 C-64 4-64-18-54-24 C-66-40-50-58-38-56 C-38-76-14-82-4-72 C8-86 32-78 34-62 C52-62 64-44 53-28 C66-18 62 6 46 8 L41-14 C30-8 24-26 14-22 C6-10-6-12-10-24 C-20-10-34-12-41-14Z',
    crop: 'M-46 2 C-56-42-40-72 0-72 C40-72 56-42 46 2 L40-20 C24-32-22-34-40-20Z',
    side: 'M-46 6 C-58-40-44-74 4-76 C46-78 58-36 46 6 L40-16 C22-14-8-24-20-42 C-24-26-34-16-40-14Z',
};
const MOUTHS = {
    open: (x) => `<ellipse cx="${x + 1}" cy="36" rx="6" ry="7.5" fill="${K}"/>`,
    doubt: (x) => line(`M${x - 11} 37 q5-7 10-1 q5 6 11-2`, 3.8),
    flat: (x) => line(`M${x - 8} 37 h17`, 3.8),
    cross: (x) => line(`M${x - 13} 39 l6-6 l6 6 l6-6 l6 6 l5-5`, 3.6),
    down: (x) => line(`M${x - 10} 40 q10-10 20 0`, 3.8),
};
const head = (dx, tilt, mouth, blink, friend, { hair, brows = '', high = 0 } = {}) => `<g transform="translate(0 -352) rotate(${tilt})">
  ${shape(`M-44-6 C-46 26-26 52 ${dx * 0.3} 52 C28 52 46 26 44-6 C42-46-42-46-44-6Z`)}
  ${shape(dx > 0 ? 'M-45 0 c-14-6-14 20 2 17' : 'M45 0 c14-6 14 20-2 17')}
  ${HAIR[hair] ? `<path d="${HAIR[hair]}" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>` : friend ? `<path d="M-50 40 C-70-30-52-80 0-80 C52-80 70-30 50 40 L34 42 C46 12 44-12 34-28 C8-14-14-14-34-26 C-44-10-46 14-34 42Z" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`
        : `<path d="M-47 6 C-56-14-56-38-42-52 L-46-62 L-28-62 L-24-76 L-8-68 L4-82 L16-69 L34-74 L36-60 L50-54 C58-36 56-12 47 6 L41-10 L34-22 L26-8 L17-24 L6-9 L-3-24 L-14-8 L-22-22 L-33-7 L-40-14Z" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`}
  ${high ? `<g transform="translate(0 ${-high})">` : ''}${blink === 'one' ? line(`M${-20 + dx} 12 q5-5 11-1`, 3.8) + `<ellipse cx="${16 + dx}" cy="10" rx="3.6" ry="4.8" fill="${K}"/>` : blink ? line(`M${-19 + dx} 11 h10 M${11 + dx} 11 h10`, 3.6) : `<ellipse cx="${-14 + dx}" cy="10" rx="3.6" ry="4.8" fill="${K}"/><ellipse cx="${16 + dx}" cy="10" rx="3.6" ry="4.8" fill="${K}"/>`}
  ${line(`M${1 + dx * 1.3} 14 q${dx > 0 ? 6 : -6} 8 ${dx > 0 ? -1 : 1} 10`, 3.4)}
  ${brows}${MOUTHS[mouth] ? MOUTHS[mouth](1 + dx) : line(`M${-9 + dx} 33 q10 9 20-1`, 3.8)}${high ? '</g>' : ''}</g>`;
// Arms and legs have two parts of a fixed length. Where the elbow or the knee goes follows from that; `hint` only says on
// which side of the straight line it is.
const joint = ([sx, sy], [hx, hy], hint, a, what) => {
    const dx = hx - sx, dy = hy - sy, far = Math.hypot(dx, dy);
    if (far > 2 * a + 3) console.warn(`${what} too short by ${Math.round(far - 2 * a)}: ${[sx, sy]} to ${[Math.round(hx), Math.round(hy)]}`);
    const out = Math.sqrt(Math.max(0, a * a - (far * far) / 4)) / (far || 1);
    const [p, q] = [1, -1].map((k) => [sx + dx / 2 - dy * out * k, sy + dy / 2 + dx * out * k]);
    const off = ([x, y]) => Math.hypot(x - hint[0], y - hint[1]);
    return off(p) < off(q) ? p : q;
};
const toward = ([x, y], [u, v], d) => { const l = Math.hypot(u - x, v - y) || 1; return [x + ((u - x) / l) * d, y + ((v - y) / l) * d]; };
const bend = (a, e, b, r) => `M${a} L${toward(e, a, r)} Q${e} ${toward(e, b, r)} L${b}`;
const shoe = ([x, y], d, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${shape(`M${-16 * d}-9 l${28 * d} 0 q${21 * d} 5 ${23 * d} 23 l${-52 * d} 0 q${-3 * d}-12 ${d}-23Z`)}</g>`;
const TORSO = 'M-48-284 Q-30-299-14-300 Q0-289 14-300 Q30-299 48-284 L47-150 Q0-141-47-150Z';
const lower = (ux, uy) => (Math.abs(uy) > 0.92 ? (ux * uy >= 0 ? 1 : -1) : ux > 0 ? 1 : -1) * 18.5; // the side of a sleeve that faces the body or the ground
const sleeved = (from, [ex, ey, hx, hy], friend, clip = 'shirt') => {
    const elbow = joint(from, [hx, hy], [ex, ey], 60, 'arm');
    const [ux, uy] = toward([0, 0], [elbow[0] - from[0], elbow[1] - from[1]], 1);
    const pt = (along, across) => [from[0] + ux * along - uy * across, from[1] + uy * along + ux * across].map((v) => +v.toFixed(1));
    const sleeve = `M${pt(-6, -21)} L${pt(41, -18.5)} L${pt(41, 18.5)} L${pt(-6, 21)} Q${pt(-24, 0)} ${pt(-6, -21)}Z`;
    // Where a sleeve lies on the shirt, its opening and its lower edge are drawn, or the arm would seem to grow out of the chest
    const edge = `<path d="M${pt(41, -18.5)} L${pt(41, 18.5)} M${pt(41, lower(ux, uy))} L${pt(12, lower(ux, uy) * 1.08)}" fill="none" stroke="${friend ? K : '#6f6860'}" stroke-width="${friend ? LW : 3.4}" stroke-linecap="round" clip-path="url(#${clip})"/>${friend ? line(`M${pt(41, -18.5)} L${pt(41, 18.5)}`) : ''}`;
    return { skin: tube(bend(from, elbow, [hx, hy], 24), 15), hand: dot(hx, hy, 13), sleeve, edge };
};
// The signs of the AI tools in their own colours, printed on a shirt: from @lobehub/icons-static-svg (MIT), the marks belong to their owners
const PRINTS = {
    codex: `<g transform="scale(${24 / 364}) translate(-176 -176)"><path d="M508.749 317.399C516.777 287.314 508.991 253.884 485.389 230.282C461.788 206.681 428.36 198.895 398.273 206.923C376.231 184.928 343.39 174.956 311.148 183.596C278.906 192.234 255.45 217.292 247.36 247.361C217.291 255.451 192.233 278.91 183.595 311.149C174.957 343.391 184.927 376.232 206.924 398.274C198.896 428.359 206.683 461.789 230.284 485.391C253.885 508.992 287.313 516.779 317.401 508.75C339.442 530.745 372.286 540.717 404.525 532.079C436.767 523.441 460.223 498.384 468.313 468.315C498.383 460.224 523.44 436.766 532.078 404.526C540.716 372.285 530.747 339.443 508.749 317.402V317.399ZM470.899 244.776C486.892 260.77 493.488 282.601 490.687 303.412L415.577 260.046C412.411 258.218 408.509 258.218 405.345 260.046L317.401 310.82V277.526C317.401 275.191 318.652 273.005 320.676 271.837L387.644 233.174C414.178 218.353 448.346 222.223 470.901 244.776H470.899ZM357.837 311.144L398.275 334.491V381.185L357.837 404.532L317.398 381.185V334.491L357.837 311.144ZM264.776 269.693C265.207 239.305 285.644 211.649 316.453 203.393C338.3 197.54 360.505 202.744 377.127 215.573L302.014 258.937C298.848 260.764 296.898 264.144 296.898 267.798V369.346L268.065 352.699C266.043 351.531 264.776 349.353 264.776 347.017V269.691V269.693ZM203.391 316.454C209.244 294.608 224.854 277.978 244.276 269.999V356.73C244.276 360.384 246.226 363.763 249.392 365.591L337.337 416.365L308.503 433.013C306.481 434.181 303.961 434.188 301.939 433.02L234.971 394.357C208.868 378.789 195.138 347.261 203.391 316.454ZM244.775 470.9C228.781 454.906 222.186 433.075 224.986 412.264L300.096 455.63C303.263 457.457 307.164 457.457 310.328 455.63L398.273 404.856V438.149C398.273 440.485 397.022 442.671 394.997 443.839L328.029 482.502C301.495 497.322 267.327 493.452 244.772 470.9H244.775ZM450.897 445.982C450.466 476.371 430.029 504.027 399.22 512.283C377.373 518.136 355.168 512.932 338.547 500.102L413.659 456.738C416.826 454.911 418.775 451.532 418.775 447.877V346.329L447.609 362.977C449.631 364.145 450.897 366.323 450.897 368.659V445.985V445.982ZM512.282 399.221C506.429 421.068 490.819 437.697 471.397 445.676V358.946C471.397 355.292 469.448 351.912 466.281 350.085L378.336 299.311L407.17 282.663C409.192 281.495 411.712 281.487 413.734 282.655L480.702 321.318C506.805 336.887 520.536 368.415 512.282 399.221Z" fill="#fff"/></g>`,
    claudecode: `<path d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z" fill="#D97757" fill-rule="evenodd"/>`,
    gemini: ['#3186FF', 'url(#gemini-0)', 'url(#gemini-1)', 'url(#gemini-2)'].map((f) => `<path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="${f}"/>`).join(''),
};
const print = (name, x, y, size) => (name ? `<g class="print" transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})">${PRINTS[name]}</g>` : '');
const INKS = [['#08B962', 7, 11, 15.5, 12, 1], ['#F94543', 8, 11.5, 5.5, 11, 1], ['#FABC12', 3.5, 17.5, 13.5, 12, 0.46]].map(([c, x1, x2, y1, y2, end], i) => `<linearGradient gradientUnits="userSpaceOnUse" id="gemini-${i}" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}"><stop stop-color="${c}"/><stop offset="${end}" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('');
const REST = { l: [-90, -212, -64, -156], r: [90, -212, 64, -156] }; // arms that hang beside the body
// both: both arms are in front of the body. hold: what is in the hands; it lies over the arms and under the fingers.
// sits: the legs go hip, knee, foot as given. up: lifts everything but the feet. hips: how far they are from the middle.
// logo: what is printed on the shirt, chest: where and how large. wear: the colour of the shirt, over: what lies on it.
const man = ({ l = REST.l, r = REST.r, legs = [[-24, -80, -26, -14], [24, -80, 28, -14]], dx = -12, tilt = 0, d = -1, back = 'r', mouth, hold = '', shoes = [0, 0], sits = false, blink = false, friend = false, both = false, up = 0, hips = 20, logo, chest = [0, -224, 78], hair, brows, high, wear = friend ? O : K, over = '' }) => {
    const shirt = wear, light = shirt !== K;
    const cloth = (parts) => parts.map((f) => `<path d="${f}" fill="${K}" stroke="${K}" stroke-width="${light ? 9 : 4}" stroke-linejoin="round"/>`).join('') + (light ? parts.map((f) => `<path d="${f}" fill="${shirt}"/>`).join('') : '');
    const arm = (a, side) => sleeved(a[3] < -300 ? [40 * side, -272] : [38 * side, -266], a, light); // a raised arm lifts the shoulder
    const arms = { l: arm(l, -1), r: arm(r, 1) }, behind = arms[back], front = arms[back === 'l' ? 'r' : 'l'];
    const leg = ([kx, ky, fx, fy], i) => {
        const hip = [(i ? 1 : -1) * (sits ? 14 : hips), (sits ? -150 : -158) - up], foot = [fx, fy];
        const knee = sits ? [kx, ky] : Math.hypot(fx - hip[0], fy - hip[1]) > 139 ? [(fx + hip[0]) / 2, (fy + hip[1]) / 2] : joint(hip, foot, [kx, ky], 74, 'leg');
        return tube(bend(hip, knee, toward(foot, knee, 5), sits ? 20 : 30), 30, G) + shoe(foot, d, shoes[i]);
    };
    const top = (body) => (up ? at(0, -up, 1, body) : body);
    const face = head(dx, tilt, mouth, blink, friend, { hair, brows, high }), fill = (a) => `<path d="${a.sleeve}" fill="${shirt}"/>${a.edge}`;
    // First the outline of the whole shirt, so that no seam shows; an arm in front then comes out of its sleeve
    return top(both ? '' : behind.skin + behind.hand) + legs.map(leg).join('')
        + top(shape('M-13-320 v30 h26 v-30Z') + cloth([behind.sleeve, front.sleeve, TORSO])
            + print(logo, ...chest) + over
            + (both ? behind.skin + fill(behind) + front.skin + fill(front) + face + hold + behind.hand + front.hand : face + front.skin + fill(front) + hold + front.hand));
};
// He sits and looks to the right, seen half from the side: the far leg and the far arm are behind the body, the near ones in
// front of it. near and far are the hands, feet the swing of the legs, lean how far he bends forward. chest: where and how large the sign on his shirt is, turned: the whole drawing is turned round, but not this sign.
const SIDE = 'M-40-282 Q-24-298-10-300 Q6-290 22-299 Q40-294 46-274 Q51-210 50-149 Q4-138-44-146 Q-56-214-40-282Z';
const seated = ({ near, far, feet = 0, tilt = 0, lean = 0, mouth, blink, hold = '', logo, chest = [20, -243, 58], turned }) => {
    const leg = (x, y, swing, r) => tube(bend([x, y], [x + 78, y], [x + 76 + swing, y + 70], 24), 30, G) + shoe([x + 76 + swing, y + 74], 1, r);
    const a = sleeved([-24, -262], [-40, -190, ...near], false, 'side'), b = sleeved([28, -264], [30, -190, ...far], false, 'side');
    return leg(16, -152, -feet, feet * 0.8) + `<g transform="rotate(${lean} 0 -150)">${b.skin}</g>` + leg(-8, -148, feet, -feet * 0.8)
        + `<g transform="rotate(${lean} 0 -150)">${shape('M-9-320 v30 h26 v-30Z')}${[SIDE, a.sleeve].map((f) => `<path d="${f}" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`).join('')}${turned ? at(2 * chest[0], 0, 1, `<g transform="scale(-1 1)">${print(logo, ...chest)}</g>`) : print(logo, ...chest)}
            ${at(5, 0, 1, head(12, tilt, mouth, blink))}${a.skin}<path d="${a.sleeve}" fill="${K}"/>${a.edge}${hold}${a.hand}${b.hand}</g>`;
};
// The magnifier, held at 0 0
const glass = `${line('M-8 0 L-42 0', 15)}<circle cx="-92" cy="0" r="50" fill="${W}" fill-opacity=".25" stroke="${K}" stroke-width="9"/>${line('M-120-20 q12-18 32-16')}`;
const cloud = (x, y, s) => at(x, y, s, shape('M-70 20 C-100 20-100-18-68-18 C-62-52-14-56-2-30 C22-50 58-34 54-8 C88-10 88 20 62 20Z'));
const star = (x, y, s = 1) => line(`M${x} ${y - 9 * s} v${18 * s} M${x - 9 * s} ${y} h${18 * s}`, 4);

// ---- The scenes, 800 x 600 each
const scenes = {
    // The guide: he goes down the list with the magnifier, and what he looks at is a course without an exam. The phone has the shape
    // of a real one and stands on the line; the row of filters, the circles and the bars are those of the guide.
    // on: the orange row, y: how far the lens has moved (79 is one row), way: it is between two rows
    guide: (m = {}) => {
        const up = -262 + (m.y ?? 0), tick = (x, y, k) => line(`M${x - 17 * k} ${y} l${12 * k} ${13 * k} l${22 * k}-${27 * k}`, 8 * k);
        const row = (i) => {
            const y = -396 + i * 84, on = i === (m.on ?? 1), exam = i > 2;
            return `${on ? box(-95, y - 1, 190, 72, 12, O) : ''}${line(`M-80 ${y + 17} h${[62, 50, 70, 54][i]}`, 6)}${dot(72, y + 17, 7, exam ? K : W, 3.5)}${box(-80, y + 36, 160, 20, 6, W, 3.5)}${exam ? flat(8, y + 36, 72, 20, 6, K) : ''}`
                + [[96, 136], [64, 128], [48, 96], [40, 88]][i].map((x) => line(`M${x - 80} ${y + 36} v20`, 3.5)).join('');
        };
        return `${ground()}
        ${at(285, 540, 1, `${box(-114, -480, 228, 480, 40, K)}${flat(-102, -468, 204, 456, 29, W)}${flat(-30, -455, 60, 17, 9, K)}
            ${box(-88, -430, 176, 24, 7, W, 3.5)}${flat(-88, -430, 44, 24, 7, K)}${[0, 44].map((x) => line(`M${x}-430 v24`, 3.5)).join('')}${[0, 1, 2, 3].map(row).join('')}
            ${line('M-88-60 H88', 3)}${flat(-68, -48, 22, 18, 5, K)}${dot(0, -39, 9, W, 3.5)}${dot(52, -39, 8, W, 3.5)}${dot(65, -39, 8, W, 3.5)}`)}
        ${at(548, 540, 1.06, man({ l: [-84, -200 + (m.y ?? 0) * 0.5, -122, up], tilt: -(m.y ?? 0) * 0.07, blink: m.blink, hold: at(-122, up, 1, m.way ? glass : `<circle cx="-92" cy="0" r="50" fill="${O}"/>${glass}${tick(-92, 1, 1.5)}`) }))}`;
    },

    // QuotaWink: the two eyes of its sign look out of the notch of a large laptop, the right one winks, and he winks back
    meter: (m = {}) => {
        // eyes: 2 open, 1 the right one winks, 0 shut. out: 0 only the notch is there. look: where the eyes look. hand: 0 none, 1 and 2 he waves
        const cx = 258, top = 98, [w, h] = [[150, 40], [270, 104]][m.out ?? 1], lid = m.eyes ?? 1, look = m.look ?? 9, y = top + 50;
        const eye = (x, c, open) => `<circle cx="${x}" cy="${y}" r="35" fill="${c}"/>${open ? `<circle cx="${x + look}" cy="${y + 7}" r="11" fill="${K}"/>` : flat(x - 38, y - 38, 76, 44, 0, K)}`;
        return `${ground(70, 740)}
        ${box(40, 372, 436, 20, 6, W)}${box(62, 392, 392, 148, 0, W)}
        ${box(68, 84, 380, 270, 18, K)}${flat(82, top, 352, 242, 5, W)}${box(44, 350, 428, 22, 8, G)}${line('M226 352 h64', 5)}
        ${[[0, 118], [22, 176], [22, 84], [0, 142]].map(([x, l], i) => (m.out !== 0 && !i ? '' : line(`M${112 + x} ${238 + i * 27} h${l}`, 8, G))).join('')}
        ${shape(`M${cx - w / 2 - 9} ${top - 6} h${w + 18} q-9 1-9 10 V${top + h - 24} q0 24-24 24 H${cx - w / 2 + 24} q-24 0-24-24 V${top + 4} q0-9-9-10Z`, K, 1)}${m.out === 0 ? '' : eye(cx - 56, W, lid > 0) + eye(cx + 56, O, lid > 1)}
        ${at(612, 540, 1.06, man({ l: m.hand === 0 ? undefined : m.hand === 2 ? [-104, -240, -88, -330] : [-104, -240, -116, -320], tilt: m.tilt ?? -5, blink: m.blink ?? 'one' }))}`;
    },

    // The library app: he holds up his phone, the line runs along the floor and up to the book. way: how far it has come (0 to 3)
    library: (m = {}) => {
        const widths = [27, 20, 32, 23, 29, 19, 34, 24, 28, 21, 30], fills = [W, W, G, W, K, W, W, G, W, W, K];
        const row = (r) => { let x = r === 2 ? 516 : 462, out = ''; for (let i = 0; x < 690; i++) { const k = (i * 3 + r * 4) % 11, w = Math.min(widths[k], 702 - x), h = 48 + ((i * 7 + r * 5) % 4) * 6; if (w > 14 && !(r === 3 && i === 4)) out += box(x, 169 + r * 88 - h, w, h, 2, fills[k], 4); x += w + 1; } return out; };
        const path = ['M196 533 H300', 'M196 533 H408', 'M196 533 H408 V312', 'M196 533 H408 V312 H462'][m.way ?? 3];
        return `${ground(70, 740)}${box(448, 78, 268, 462, 6, P)}${[0, 1, 2, 3, 4].map(row).join('')}${[0, 1, 2, 3, 4].map((r) => line(`M448 ${171 + r * 88} H716`, 6)).join('')}
        ${tube(path, 12, O)}${at(0, m.hop ? -7 : 0, 1, box(466, 280, 38, 65, 3, (m.way ?? 3) === 3 ? O : W) + line('M477 283 V342', 4))}
        ${at(206, 540, 1.06, man({ r: [96, -196, 92, -250], dx: 12, d: 1, back: 'l', tilt: m.tilt ?? 2, blink: m.blink, hold: at(103, -270, 1, box(-19, -36, 38, 66, 9, K) + flat(-13, -28, 26, 50, 4, W) + line('M0 14 V-4 L6-10', 4, O), 10) }))}`;
    },

    // The Huawei store: he puts his hand on the crystals, and they light up one after the other. lit: how many (his are the first), rays: all of them
    store: (m = {}) => {
        const lit = m.lit ?? 4, glow = (n) => (n < lit ? O : W);
        const spike = (x, w, h, n) => shape(`M${x - w}-190 L${x} ${-190 - h} L${x + w}-190Z`, glow(n)) + line(`M${x + w * 0.24}-190 L${x} ${-190 - h}`, 4);
        return `${ground(70, 740)}
        ${at(286, 540, 1, `${m.rays ? line('M-6-470 V-502 M58-452 l13-30 M-70-452 l-13-30 M-128-404 l-24-21 M116-404 l24-21', 6, O) : ''}
            ${spike(-52, 23, 176, 5)}${spike(26, 25, 206, 3)}${spike(-14, 27, 250, 4)}${spike(-92, 21, 122, 6)}${spike(66, 22, 146, 1)}${spike(-116, 15, 70, 7)}${spike(98, 17, 92, 0)}${spike(4, 18, 96, 2)}
            ${shape('M-150-166 L-66-166 L-120 0Z', G)}${shape('M66-166 L150-166 L120 0Z', G)}${shape('M-46-166 H46 L0 0Z', G)}
            ${shape('M-172-196 L-150-164 H150 L172-196 L140-190 H-140Z', K)}`)}
        ${at(588, 540, 1.06, man({ l: m.down ? undefined : [-104, -226, -136, -238], tilt: m.tilt ?? (m.down ? 0 : -3), blink: m.blink }))}`;
    },

    autofigma: (m = {}) => `${ground()}${[[110, 70], [226, 70], [342, 70], [110, 268], [226, 268]].map(([x, y], i) => box(x, y, 98, 178, 18) + [
        () => `<circle cx="${x + 49}" cy="${y + 58}" r="25" fill="none" stroke="${K}" stroke-width="9"/>${bars(x + 18, y + 112, 58, 3)}`,
        () => flat(x + 14, y + 18, 70, 66, 8, G) + bars(x + 16, y + 106, 50) + flat(x + 14, y + 142, 70, 20, 10, K),
        () => [34, 58, 44, 76, 52].map((h, j) => line(`M${x + 19 + j * 15} ${y + 106} v${-h}`, 8)).join('') + bars(x + 18, y + 128, 60),
        () => [0, 1, 2, 3].map((j) => flat(x + 14 + (j % 2) * 37, y + 18 + (j >> 1) * 44, 32, 38, 7, j === 1 ? K : G)).join('') + bars(x + 16, y + 126, 60),
        () => bars(x + 16, y + 28, 42) + line(`M${x + 14} ${y + 104} q14-40 28-14 t42-26`, 6) + flat(x + 14, y + 128, 70, 32, 8, G)][i]()).join('')}
        ${at(391, 357 + (m.y ?? 0), 1, `${box(-49, -89, 98, 178, 18, O)}${dot(0, -34, 24)}${bars(-32, 18, 58)}${flat(-35, 52, 70, 22, 11, K)}`, m.turn ?? 7)}
        ${at(560, 540, 1.06, man({ l: [-72, -208, -112, -206 + (m.y ?? 0)], r: m.arm ?? [86, -262, 74, -330], tilt: m.tilt ?? -4, blink: m.blink }))}`,

    // GM3 Design Skill: a long box of index cards, and he takes out the one he needs. up: how far it is out of the box
    gm3: (m = {}) => {
        const [x, y, w, h, dx, dy, n] = [300, 540, 180, 100, 204, -142, 11], up = m.up ?? 86, mine = 2;
        const card = (i) => {
            const cx = x + 8 + (i / (n - 1)) * dx, cy = y - 6 + (i / (n - 1)) * dy - 128 - (i === mine ? up : 0);
            return `${i % 4 === 3 ? shape(`M${cx + 14 + i * 9} ${cy + 2} l5-20 h34 l5 20Z`, W) : ''}${box(cx, cy, 164, 128, 7, i === mine ? O : W)}${i === mine ? bars(cx + 44, cy + 26, 92) : i ? '' : line(`M${cx + 18} ${cy + 16} h70`, 5, G)}`;
        };
        return `${ground()}${shape(`M${x} ${y - h} L${x + dx} ${y - h + dy} V${y + dy} L${x} ${y}Z`, G)}${shape(`M${x + dx} ${y - h + dy} h${w} v${h} h${-w}Z`, W)}
        ${Array.from({ length: n }, (_, i) => card(n - 1 - i)).join('')}
        ${shape(`M${x + w} ${y - h} l${dx} ${dy} v${h} L${x + w} ${y}Z`, G)}${box(x, y - h, w, h, 5)}${box(x + 45, y - 70, 90, 40, 6, W, 4)}${line(`M${x + 62} ${y - 50} h56`, 5)}
        ${at(222, 540, 1, man({ r: [104, -236, 126, -266 - up + 102], dx: 12, d: 1, back: 'l', tilt: m.tilt ?? 3, blink: m.blink }))}`;
    },

    choranomad: (m = {}) => `${[[70, 96], [150, 60], [322, 74], [372, 150], [66, 250], [352, 300], [396, 40], [300, 34], [46, 380], [748, 84], [756, 250], [744, 400], [230, 28], [380, 420]].map(([x, y], i) => { const d = (((m.rain ?? 0) + i) % 3) * 13 - 13; return line(`M${x - d * 0.26} ${y + d} l-9 34`, 4); }).join('')}${ground(70, 740)}
        ${at(576, 540, 1, `${box(-138, -384, 276, 384, 6, W)}${flat(-112, -30, 224, 26, 0, G)}${line('M-112-4 V-350 M112-4 V-350')}${box(-160, -412, 320, 40, 10, K)}${box(-46, -404, 92, 24, 8, O, 0)}
            ${line('M20-322 l-44 60 M58-322 l-90 124', 4, G)}
            ${line('M-18-132 H106', 9)}${line('M92-128 V-6 M-4-128 V-6', 6)}${shape('M22-138 h58 l10-52 h-58Z', K)}${line('M8-138 h70', 6)}
            ${line('M52-64 h34', 9)}${line('M69-60 V-8', 6)}`)}
        ${at(576, 540, 1, `${shape('M-112-4 V-350 L-178-334 V14Z', W)}${line('M-128-300 l-32 44 M-128-250 l-32 44', 4, G)}${dot(-164, -160, 6, K, 0)}`)}
        ${at(208, 540, 0.9, `${line('M58-190 V-470', 8)}${shape('M-120-430 C-108-540 224-540 236-430 Q208-452 178-430 Q148-452 118-430 Q88-452 58-430 Q28-452-2-430 Q-32-452-62-430 Q-92-452-120-430Z', O)}${line('M58-514 V-532', 7)}${line('M58-512 C20-492 2-464-2-432 M58-512 C96-492 114-464 118-432', 4)}`)}
        ${at(186, 540, 0.9, man({ r: [24, -196, 82, -218], hold: line('M82-190 V-300', 8), dx: 12, d: 1, back: 'l', tilt: m.tilt ?? 0, blink: m.blink }))}`,

    moon: (m = {}) => `${ground()}
        <g transform="translate(-14 -10) scale(.94)"><clipPath id="m"><circle cx="196" cy="188" r="112"/></clipPath>${dot(196, 188, 112)}
        <g clip-path="url(#m)"><path d="M196 60 A130 130 0 0 1 196 316 A160 160 0 0 0 196 60" fill="${G}" transform="translate(22 0)"/></g>${dot(150, 150, 24, P, 4)}${dot(212, 226, 17, P, 4)}${dot(150, 238, 10, P, 4)}${dot(216, 128, 9, P, 4)}<circle cx="196" cy="188" r="112" fill="none" stroke="${K}" stroke-width="${LW}"/></g>
        ${[[392, 70], [90, 366], [692, 96], [724, 250], [262, 384]].map(([x, y], i) => star(x, y, (i + (m.star ?? 0)) % 2 ? 0.8 : 1.1)).join('')}
        <path d="M458 284 C486 352 440 402 382 378 S330 440 372 478" fill="none" stroke="${K}" stroke-width="${LW}" stroke-linecap="round" stroke-dasharray="3 17"/>
        ${at(382 + (m.fly ?? 0) * 0.9, 206 + (m.fly ?? 0), 0.94, `${shape('M-13 48 Q0 96 13 48Z', W)}${shape('M-22 16 L-46 48 L-20 44Z M22 16 L46 48 L20 44Z', K)}${shape('M0-76 C34-44 34 14 20 48 H-20 C-34 14-34-44 0-76Z', O)}${dot(0, -14, 12)}`, -46 + (m.fly ?? 0) * 0.5)}
        ${at(594, 540, 1.06, man({ l: [-104 + (m.fly ?? 0) * 0.4, -236, -88 + (m.fly ?? 0) * 1.4, -318 + Math.abs(m.fly ?? 0) * 0.3], tilt: -5 + (m.fly ?? 0) * 0.2, blink: m.blink }))}`,

    podcast: (m = {}) => `${[[150, 142, 62, W], [262, 236, 34, O], [262, 84, 22, W], [332, 156, 12, G], [640, 120, 46, O], [706, 214, 18, W], [90, 262, 16, O]].map(([x, y, s, c], i) => dot(x, y + [0, -5, -9, -5][((m.up ?? 0) + i) % 4] * (m.up === undefined ? 0 : 1), s, c)).join('')}${bars(116, 134 + (m.up === undefined ? 0 : [0, -5, -9, -5][m.up % 4]), 68)}${bars(616, 114 + (m.up === undefined ? 0 : [0, -5, -9, -5][(m.up + 4) % 4]), 48)}
        ${at(470, 590, 1.12, man({ l: [-96, -204, -62, -164], r: [96, -204, 62, -164], legs: [], mouth: m.shut ? '' : 'open', tilt: m.tilt ?? 0, blink: m.blink, hold: at(0, -352, 1, shape('M-50-16 C-56-104 56-104 50-16 L38-20 C40-50-40-50-38-20Z', K) + box(36, -26, 21, 42, 9, O) + box(-57, -26, 21, 42, 9, O), m.tilt ?? 0) }))}
        ${box(150, 412, 520, 22, 8, W)}${box(196, 434, 428, 106, 0, W)}${flat(0, 543, 800, 57, 0, CARD)}${ground()}
        ${line('M286 410 V348 L346 300', 7)}${line('M258 410 h56', 9)}${at(362, 286, 1, `${box(-19, -34, 38, 62, 19, K)}${line('M-10-14 h20 M-10 0 h20', 3, W)}`, 40)}`,

    video: (m = {}) => `${ground()}
        ${box(128, 432, 124, 108, 6, W)}${line('M128 466 h124', 4)}${m.off ? '' : line('M100 344 l-20-16 M118 306 l-10-22 M280 344 l20-16 M262 306 l10-22', 5)}
        ${line('M424 336 L372 538 M424 336 L476 538 M424 336 V538', 8)}${dot(424, 336, 12, K)}
        ${at(424, 246, 1, `${box(-52, -92, 104, 182, 20, K)}${flat(-42, -82, 84, 162, 12, W)}${flat(-15, 10, 30, 30, 3, O)}${line('M-30 48 h60', 4)}${dot(0, -46, 17, O)}${`<path d="M-5-54 L8-46 L-5-38Z" fill="${K}"/>`}`, 0)}
        ${at(604, 540, 1.06, man({ l: [-80, -196, -112 + (m.press ?? 0), -254 + (m.press ?? 0) * 0.6], tilt: (m.press ?? 0) * 0.3, blink: m.blink }))}`,

    blog: (m = {}) => `${ground()}
        ${box(384, 502, 254, 38, 8, W)}${line('M410 505 V537', 4)}${line('M434 520 h140', 4)}${box(404, 466, 226, 36, 8, O)}${line('M428 469 V499', 4)}${line('M452 484 h86', 5)}${box(392, 432, 236, 34, 8, K)}${line('M418 437 V461', 4, W)}
        ${at(490, 573, 1.06, man({ l: [-92, -196, -128, -212], r: [20, -190, -16, -208], both: true, sits: true, legs: [[-104, -148, -110, -46], [-84, -140, -76, -46]], tilt: m.tilt ?? -7, blink: m.blink, hold: at(-70, -222, 0.94, `${shape('M0 12 C-22-4-56-6-78 4 L-78-70 C-56-80-22-78 0-62 C22-78 56-80 78-70 L78 4 C56-6 22-4 0 12Z', W)}${line('M0 10 V-60', 4)}${m.page === undefined ? '' : shape(`M0 10 C${m.page * 0.3}-${20 + Math.abs(m.page) * 0.05} ${m.page * 0.7}-14 ${m.page} ${-22 + Math.abs(m.page) * 0.3} L${m.page} ${-96 + Math.abs(m.page) * 0.3} C${m.page * 0.7}-92 ${m.page * 0.3}-86 0-60Z`, W)}${line('M-60-52 q22-6 44 4 M-60-34 q22-6 44 4 M-60-16 q22-6 44 4 M18-48 q22-8 44-4 M18-30 q22-8 44-4', 4)}`, -4) }))}
        ${box(70, 84, 214, 164, 12, W)}${line('M70 116 h214', 4)}${dot(90, 100, 4, K, 0)}${dot(105, 100, 4, K, 0)}${dot(120, 100, 4, K, 0)}${flat(88, 132, 78, 58, 6, O)}${bars(184, 142, 78, 3)}${line('M90 212 h170 M90 230 h110', 4)}`,
};

// ---- What moves on a cover: the drawings of a flip book and how long each one stays (design/figures.js makes the strips)
const moves = {
    guide: { drawings: [{}, { blink: true }, { y: 40, way: true }, { y: 79, on: 2 }, { y: -40, way: true }, { y: -79, on: 0 }], play: [[0, 1600], [1, 130], [0, 700], [2, 130], [3, 1300], [2, 130], [0, 700], [4, 130], [5, 1300], [4, 130]] },
    meter: { drawings: [{}, { out: 0, hand: 0, tilt: 0, blink: false }, { eyes: 2, hand: 0, tilt: 0, blink: false }, { eyes: 0, hand: 0, tilt: 0, blink: false }, { eyes: 1, hand: 0, tilt: -3, blink: false }, { hand: 2, tilt: -3, blink: false }, { eyes: 2, blink: false }], play: [[1, 900], [2, 900], [3, 130], [2, 700], [4, 420], [2, 500], [4, 420], [6, 260], [0, 1100], [5, 210], [6, 210], [5, 210], [6, 700], [3, 130], [6, 500]] },
    library: { drawings: [{}, { way: 0, tilt: 4 }, { way: 1, tilt: 4 }, { way: 2 }, { hop: true }, { blink: true }], play: [[1, 700], [2, 260], [3, 260], [0, 300], [4, 200], [0, 300], [4, 200], [0, 1600], [5, 130], [0, 900]] },
    store: { drawings: [{}, { lit: 0, down: true }, { lit: 1 }, { lit: 6 }, { lit: 8, rays: true, tilt: -5 }, { blink: true }], play: [[1, 900], [2, 220], [0, 260], [5, 130], [0, 500], [3, 200], [4, 1500], [3, 200], [0, 500], [2, 200]] },
    autofigma: { drawings: [{}, { turn: 1, y: -10, tilt: 0 }, { turn: -6, y: -20, tilt: 4 }, { arm: [104, -250, 116, -308], tilt: -7 }, { blink: true }], play: [[0, 900], [4, 130], [0, 400], [1, 150], [2, 900], [1, 150], [0, 400], [3, 190], [0, 190], [3, 190], [0, 190], [3, 190], [0, 700]] },
    gm3: { drawings: [{}, { up: 50, tilt: 5 }, { up: 68, tilt: 4 }, { up: 94, tilt: 0 }, { blink: true }], play: [[0, 1500], [4, 130], [0, 900], [2, 160], [1, 620], [2, 130], [0, 130], [3, 190]] },
    choranomad: { drawings: [{}, { rain: 1 }, { rain: 2 }, { blink: true }, { rain: 1, tilt: -3 }, { rain: 2, tilt: -3 }], play: [[0, 190], [1, 190], [2, 190], [0, 190], [1, 190], [2, 190], [3, 150], [4, 190], [5, 190], [0, 190], [4, 190], [5, 190], [0, 190], [1, 190], [2, 190]] },
    moon: { drawings: [{}, { fly: -9 }, { fly: -17, star: 1 }, { fly: 8, star: 1 }, { fly: 15 }, { blink: true, star: 1 }], play: [[0, 700], [5, 130], [0, 400], [1, 260], [2, 700], [1, 260], [0, 260], [3, 260], [4, 700], [3, 260]] },
    podcast: { drawings: [{ up: 0 }, { up: 1, shut: true }, { up: 2, tilt: -3 }, { up: 3, shut: true, tilt: -2 }, { up: 1, tilt: 2 }, { up: 3, shut: true, blink: true }], play: [[0, 260], [1, 200], [2, 260], [3, 200], [0, 260], [1, 200], [4, 260], [1, 900], [2, 260], [5, 130], [3, 600]] },
    video: { drawings: [{}, { off: true }, { press: -10 }, { press: -18, off: true }, { blink: true }], play: [[0, 900], [4, 130], [0, 400], [2, 140], [3, 380], [2, 140], [1, 300], [0, 300], [1, 300]] },
    blog: { drawings: [{}, { page: 66 }, { page: 24, tilt: -5 }, { page: -24, tilt: -5 }, { page: -66 }, { blink: true }], play: [[0, 1700], [5, 130], [0, 1100], [1, 170], [2, 170], [3, 170], [4, 170]] },
};
const HAND = `${INKS}<clipPath id="shirt"><path d="${TORSO}"/></clipPath><clipPath id="side"><path d="${SIDE}"/></clipPath><filter id="hand" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>`;
const draw = (name, m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs>${HAND}</defs>
    <rect width="800" height="600" fill="${CARD}"/><g filter="url(#hand)">${scenes[name](m)}</g></svg>`;
module.exports = { scenes, moves, draw, man, seated, head, glass, REST, at, line, shape, box, flat, dot, bars, HAND, K, O, W, G };

if (require.main === module) (async () => {
    const names = process.argv[2] ? [process.argv[2]] : Object.keys(scenes);
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 });
    for (const name of names) {
        await page.setContent(`<body style="margin:0">${draw(name)}`);
        const webp = await page.evaluate(async (png) => { // the browser is also the webp encoder
            const img = await createImageBitmap(await (await fetch(png)).blob());
            const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
            c.getContext('2d').drawImage(img, 0, 0);
            return c.toDataURL('image/webp', 0.9);
        }, `data:image/png;base64,${(await page.screenshot()).toString('base64')}`);
        require('fs').writeFileSync(`${__dirname}/../images/covers/${name}.webp`, Buffer.from(webp.split(',')[1], 'base64'));
    }
    await browser.close();
})();
