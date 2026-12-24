// Draws the covers of the home page: one figure (black hair, black T-shirt), black, white and one orange, on a line.
// To draw them again, or a new one:  node design/covers.js [name]   (needs Playwright; writes images/covers/<name>.webp)
// The moving figures of the pages are drawn in design/figures.js with the same parts.
// The small orange pixel is not in the pictures. It stands on them in index.html (.pixel), because it can hop.
const K = '#161412', O = '#ff8552', W = '#ffffff', P = '#f4f1ec', G = '#dcd7cf', LW = 5;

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
// are the arms on the left and right of the picture: elbow x, y, hand x, y. back: the arm that is behind the body.
const head = (dx, tilt, mouth, blink, friend) => `<g transform="translate(0 -352) rotate(${tilt})">
  ${shape(`M-44-6 C-46 26-26 52 ${dx * 0.3} 52 C28 52 46 26 44-6 C42-46-42-46-44-6Z`)}
  ${shape(dx > 0 ? 'M-45 0 c-14-6-14 20 2 17' : 'M45 0 c14-6 14 20-2 17')}
  ${friend ? `<path d="M-50 40 C-70-30-52-80 0-80 C52-80 70-30 50 40 L34 42 C46 12 44-12 34-28 C8-14-14-14-34-26 C-44-10-46 14-34 42Z" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`
        : `<path d="M-47 6 C-56-14-56-38-42-52 L-46-62 L-28-62 L-24-76 L-8-68 L4-82 L16-69 L34-74 L36-60 L50-54 C58-36 56-12 47 6 L41-10 L34-22 L26-8 L17-24 L6-9 L-3-24 L-14-8 L-22-22 L-33-7 L-40-14Z" fill="${K}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`}
  ${blink ? line(`M${-19 + dx} 11 h10 M${11 + dx} 11 h10`, 3.6) : `<ellipse cx="${-14 + dx}" cy="10" rx="3.6" ry="4.8" fill="${K}"/><ellipse cx="${16 + dx}" cy="10" rx="3.6" ry="4.8" fill="${K}"/>`}
  ${line(`M${1 + dx * 1.3} 14 q${dx > 0 ? 6 : -6} 8 ${dx > 0 ? -1 : 1} 10`, 3.4)}
  ${mouth === 'open' ? `<ellipse cx="${2 + dx}" cy="36" rx="6" ry="7.5" fill="${K}"/>` : line(`M${-9 + dx} 33 q10 9 20-1`, 3.8)}</g>`;
const shoe = (x, y, d, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${shape(`M${-15 * d}-20 l${25 * d} 0 q${22 * d} 4 ${24 * d} 20 l${-50 * d} 0 q${-4 * d}-10 ${d}-20Z`)}</g>`;
const man = ({ l, r, legs = [[-24, -80, -26, -14], [24, -80, 28, -14]], dx = -12, tilt = 0, d = -1, back = 'r', mouth, hold = '', shoes = [0, 0], bent = false, blink = false, friend = false, both = false }) => {
    const shirt = friend ? O : K;
    const arm = ([ex, ey, hx, hy], s) => tube(`M${40 * s}-268 Q${ex} ${ey} ${hx} ${hy}`, 15) + dot(hx, hy, 13)
        + `<path d="M${38 * s}-272 L${40 * s + (ex - 40 * s) * 0.5} ${-268 + (ey + 268) * 0.5}" stroke="${K}" stroke-width="40" fill="none"/><circle cx="${38 * s}" cy="-271" r="20" fill="${K}"/>`
        + (friend ? `<path d="M${38 * s}-272 L${40 * s + (ex - 40 * s) * 0.45} ${-268 + (ey + 268) * 0.45}" stroke="${O}" stroke-width="31" fill="none"/><circle cx="${38 * s}" cy="-271" r="15.5" fill="${O}"/>` : '');
    const behind = back === 'l' ? arm(l, -1) : arm(r, 1), front = back === 'l' ? arm(r, 1) : arm(l, -1);
    const leg = ([kx, ky, fx, fy], i) => tube(bent ? `M${i ? 20 : -20}-168 L${kx} ${ky} L${fx} ${fy}` : `M${i ? 20 : -20}-160 Q${kx} ${ky} ${fx} ${fy}`, 30, G);
    const feet = legs.map(([, , fx, fy], i) => shoe(fx, fy + 14, d, shoes[i])).join('');
    const body = shape('M-13-320 v30 h26 v-30Z') + `<path d="M-50-286 Q-30-300-14-300 Q0-288 14-300 Q30-300 50-286 L47-152 Q0-142-47-152Z" fill="${shirt}" stroke="${K}" stroke-width="${friend ? LW : 4}" stroke-linejoin="round"/>`;
    return `${both ? '' : behind}${bent ? '' : legs.map(leg).join('') + feet}${body}${bent ? legs.map(leg).join('') + feet : ''}${head(dx, tilt, mouth, blink, friend)}${hold}${both ? behind : ''}${front}`;
};
const cloud = (x, y, s) => at(x, y, s, shape('M-70 20 C-100 20-100-18-68-18 C-62-52-14-56-2-30 C22-50 58-34 54-8 C88-10 88 20 62 20Z'));
const star = (x, y, s = 1) => line(`M${x} ${y - 9 * s} v${18 * s} M${x - 9 * s} ${y} h${18 * s}`, 4);

// ---- The scenes, 800 x 600 each
const scenes = {
    guider: (m = {}) => `${ground()}
        ${at(300, 540, 1, `${box(-128, -470, 256, 470, 40, K)}${flat(-114, -456, 228, 442, 28, W)}${flat(-34, -446, 68, 17, 9, K)}${bars(-92, -404, 96)}
            ${[0, 1, 2, 3].map((i) => { const y = -356 + i * 84, on = i === (m.on ?? 1); return box(-98, y, 196, 68, 14, on ? O : P, on ? LW : 3) + bars(-80, y + 26, 84) + (on ? line(`M52 ${y + 34} l12 13 l22-27`, 8) : line(`M58 ${y + 34} h22`)); }).join('')}`, -3)}
        ${at(560, 540, 1.06, man({ l: [-80, -232 + (m.y ?? 0) * 0.5, -128, -262 + (m.y ?? 0)], r: [82, -214, 50, -176], tilt: -(m.y ?? 0) * 0.07, blink: m.blink }))}
        ${at(560, 540 + (m.y ?? 0) * 1.06, 1.06, `${line('M-140-262 L-176-262', 15)}<circle cx="-226" cy="-262" r="50" fill="${W}" fill-opacity=".25" stroke="${K}" stroke-width="9"/>${line('M-254-282 q12-18 32-16')}${dot(-134, -262, 14)}`)}`,

    autofigma: (m = {}) => `${ground()}${[[110, 70], [226, 70], [342, 70], [110, 268], [226, 268]].map(([x, y], i) => box(x, y, 98, 178, 18) + [
        () => `<circle cx="${x + 49}" cy="${y + 58}" r="25" fill="none" stroke="${K}" stroke-width="9"/>${bars(x + 18, y + 112, 58, 3)}`,
        () => flat(x + 14, y + 18, 70, 66, 8, G) + bars(x + 16, y + 106, 50) + flat(x + 14, y + 142, 70, 20, 10, K),
        () => [34, 58, 44, 76, 52].map((h, j) => line(`M${x + 19 + j * 15} ${y + 106} v${-h}`, 8)).join('') + bars(x + 18, y + 128, 60),
        () => [0, 1, 2, 3].map((j) => flat(x + 14 + (j % 2) * 37, y + 18 + (j >> 1) * 44, 32, 38, 7, j === 1 ? K : G)).join('') + bars(x + 16, y + 126, 60),
        () => bars(x + 16, y + 28, 42) + line(`M${x + 14} ${y + 104} q14-40 28-14 t42-26`, 6) + flat(x + 14, y + 128, 70, 32, 8, G)][i]()).join('')}
        ${at(391, 357 + (m.y ?? 0), 1, `${box(-49, -89, 98, 178, 18, O)}${dot(0, -34, 24)}${bars(-32, 18, 58)}${flat(-35, 52, 70, 22, 11, K)}`, m.turn ?? 7)}
        ${at(560, 540, 1.06, man({ l: [-72, -208, -112, -206 + (m.y ?? 0)], r: m.arm ?? [86, -262, 74, -330], tilt: m.tilt ?? -4, blink: m.blink }))}`,

    choranomad: (m = {}) => `${[[70, 96], [150, 60], [322, 74], [372, 150], [66, 250], [352, 300], [396, 40], [300, 34], [46, 380], [748, 84], [756, 250], [744, 400], [230, 28], [380, 420]].map(([x, y], i) => { const d = (((m.rain ?? 0) + i) % 3) * 13 - 13; return line(`M${x - d * 0.26} ${y + d} l-9 34`, 4); }).join('')}${ground(70, 740)}
        ${at(576, 540, 1, `${box(-138, -384, 276, 384, 6, W)}${flat(-112, -30, 224, 26, 0, G)}${line('M-112-4 V-350 M112-4 V-350')}${box(-160, -412, 320, 40, 10, K)}${box(-46, -404, 92, 24, 8, O, 0)}
            ${line('M20-322 l-44 60 M58-322 l-90 124', 4, G)}
            ${line('M-18-132 H106', 9)}${line('M92-128 V-6 M-4-128 V-6', 6)}${shape('M22-138 h58 l10-52 h-58Z', K)}${line('M8-138 h70', 6)}
            ${line('M52-64 h34', 9)}${line('M69-60 V-8', 6)}`)}
        ${at(576, 540, 1, `${shape('M-112-4 V-350 L-178-334 V14Z', W)}${line('M-128-300 l-32 44 M-128-250 l-32 44', 4, G)}${dot(-164, -160, 6, K, 0)}`)}
        ${at(208, 540, 0.9, `${line('M58-196 V-470', 8)}${shape('M-120-430 C-108-540 224-540 236-430 Q208-452 178-430 Q148-452 118-430 Q88-452 58-430 Q28-452-2-430 Q-32-452-62-430 Q-92-452-120-430Z', O)}${line('M58-514 V-532', 7)}${line('M58-512 C20-492 2-464-2-432 M58-512 C96-492 114-464 118-432', 4)}`)}
        ${at(200, 540, 0.9, man({ l: [-84, -214, -52, -168], r: [96, -186, 66, -236], dx: 12, d: 1, back: 'l', tilt: m.tilt ?? 0, blink: m.blink }))}`,

    moon: (m = {}) => `${ground()}
        <g transform="translate(-14 -10) scale(.94)"><clipPath id="m"><circle cx="196" cy="188" r="112"/></clipPath>${dot(196, 188, 112)}
        <g clip-path="url(#m)"><path d="M196 60 A130 130 0 0 1 196 316 A160 160 0 0 0 196 60" fill="${G}" transform="translate(22 0)"/></g>${dot(150, 150, 24, P, 4)}${dot(212, 226, 17, P, 4)}${dot(150, 238, 10, P, 4)}${dot(216, 128, 9, P, 4)}<circle cx="196" cy="188" r="112" fill="none" stroke="${K}" stroke-width="${LW}"/></g>
        ${[[392, 70], [90, 366], [692, 96], [724, 250], [262, 384]].map(([x, y], i) => star(x, y, (i + (m.star ?? 0)) % 2 ? 0.8 : 1.1)).join('')}
        <path d="M458 284 C486 352 440 402 382 378 S330 440 372 478" fill="none" stroke="${K}" stroke-width="${LW}" stroke-linecap="round" stroke-dasharray="3 17"/>
        ${at(382 + (m.fly ?? 0) * 0.9, 206 + (m.fly ?? 0), 0.94, `${shape('M-13 48 Q0 96 13 48Z', W)}${shape('M-22 16 L-46 48 L-20 44Z M22 16 L46 48 L20 44Z', K)}${shape('M0-76 C34-44 34 14 20 48 H-20 C-34 14-34-44 0-76Z', O)}${dot(0, -14, 12)}`, -46 + (m.fly ?? 0) * 0.5)}
        ${at(594, 540, 1.06, man({ l: [-104 + (m.fly ?? 0) * 0.4, -236, -84 + (m.fly ?? 0) * 1.6, -318 + Math.abs(m.fly ?? 0) * 0.3], r: [82, -214, 50, -176], tilt: -5 + (m.fly ?? 0) * 0.2, blink: m.blink }))}`,

    fall: (m = {}) => `${cloud(150, 130, 1.05)}${cloud(214, 486, 1.2)}${cloud(690, 84, 0.72)}
        ${[[250, 40, 120], [322, 20, 70], [474, 20, 90], [598, 150, 70], [196, 220, 90], [98, 270, 60], [724, 190, 90]].map(([x, y, h]) => line(`M${x} ${y + [0, -22, 18][m.rush ?? 0]} v${h}`, 4)).join('')}
        ${[[330, 210, 30, 14], [644, 240, 24, -20], [400, 440, 20, 30], [276, 330, 18, -12]].map(([x, y, s, r]) => at(x, y, 1, box(-s / 2, -s / 2, s, s, 2, O), r + (m.swing ?? 0) * 3)).join('')}
        ${at(478, 140 + Math.abs(m.swing ?? 0), 1, man({ l: [-104, -250 - (m.swing ?? 0) * 2, -124, -318 + (m.swing ?? 0) * 4], r: [104, -262 + (m.swing ?? 0) * 2, 134, -322 - (m.swing ?? 0) * 4], legs: [[-62, -92, -28 - (m.swing ?? 0) * 2, -34], [40, -100, 60 - (m.swing ?? 0) * 3, -22]], dx: 10, d: 1, mouth: 'open', shoes: [24, -16], blink: m.blink }), 158 + (m.swing ?? 0))}`,

    story: (m = {}) => `${ground()}
        ${[[388, 126, 34], [430, 84, 24], [398, 196, 20], [452, 140, 14], [378, 66, 16], [466, 62, 12]].map(([x, y, s], i) => box(x, y + Math.round(Math.sin(((m.up ?? 0) + i * 1.7) * 1.57) * 9), s, s, 2, O)).join('')}
        ${at(588, 540, 1.06, man({ l: m.hand ?? [-104, -232, -128, -300], r: [82, -214, 50, -176], tilt: m.tilt ?? -4, blink: m.blink }))}`,

    podcast: (m = {}) => `${[[150, 142, 62, W], [262, 236, 34, O], [262, 84, 22, W], [332, 156, 12, G], [640, 120, 46, O], [706, 214, 18, W], [90, 262, 16, O]].map(([x, y, s, c], i) => dot(x, y + [0, -5, -9, -5][((m.up ?? 0) + i) % 4] * (m.up === undefined ? 0 : 1), s, c)).join('')}${bars(116, 134 + (m.up === undefined ? 0 : [0, -5, -9, -5][m.up % 4]), 68)}${bars(616, 114 + (m.up === undefined ? 0 : [0, -5, -9, -5][(m.up + 4) % 4]), 48)}
        ${at(470, 590, 1.12, man({ l: [-96, -190, -58, -160], r: [96, -196, 66, -156], back: 'r', mouth: m.shut ? '' : 'open', tilt: m.tilt ?? 0, blink: m.blink, hold: `${line('M-42-374 C-44-452 46-452 46-374', 9)}${box(34, -376, 20, 40, 9, O)}${box(-56, -376, 18, 38, 9, O)}` }))}
        ${box(150, 412, 520, 22, 8, W)}${box(196, 434, 428, 106, 0, W)}${flat(0, 543, 800, 57, 0, P)}${ground()}
        ${line('M286 410 V348 L346 300', 7)}${line('M258 410 h56', 9)}${at(362, 286, 1, `${box(-19, -34, 38, 62, 19, K)}${line('M-10-14 h20 M-10 0 h20', 3, W)}`, 40)}`,

    video: (m = {}) => `${ground()}
        ${box(128, 432, 124, 108, 6, W)}${line('M128 466 h124', 4)}${m.off ? '' : line('M100 344 l-20-16 M118 306 l-10-22 M280 344 l20-16 M262 306 l10-22', 5)}
        ${line('M424 336 L372 538 M424 336 L476 538 M424 336 V538', 8)}${dot(424, 336, 12, K)}
        ${at(424, 246, 1, `${box(-52, -92, 104, 182, 20, K)}${flat(-42, -82, 84, 162, 12, W)}${flat(-15, 10, 30, 30, 3, O)}${line('M-30 48 h60', 4)}${dot(0, -46, 17, O)}${`<path d="M-5-54 L8-46 L-5-38Z" fill="${K}"/>`}`, 0)}
        ${at(604, 540, 1.06, man({ l: [-86, -196, -112 + (m.press ?? 0), -254 + (m.press ?? 0) * 0.6], r: [82, -214, 50, -176], tilt: (m.press ?? 0) * 0.3, blink: m.blink }))}`,

    blog: (m = {}) => `${ground()}
        ${box(356, 474, 268, 66, 10, W)}${line('M384 474 V540', 4)}${line('M410 500 h150', 4)}${box(378, 414, 236, 60, 10, O)}${line('M404 414 V474', 4)}${line('M430 444 h90', 5)}${box(364, 362, 250, 52, 10, K)}${line('M392 366 V410', 4, W)}
        ${at(492, 522, 1.06, man({ l: [-84, -176, -138, -205], r: [30, -190, -21, -206], legs: [[-104, -164, -112, -2], [-86, -148, -78, -2]], bent: true, tilt: m.tilt ?? -7, back: 'r', d: -1, blink: m.blink }))}
        ${at(418, 286, 1, `${shape('M0 12 C-22-4-56-6-78 4 L-78-70 C-56-80-22-78 0-62 C22-78 56-80 78-70 L78 4 C56-6 22-4 0 12Z', W)}${line('M0 10 V-60', 4)}${m.page === undefined ? '' : shape(`M0 10 C${m.page * 0.3}-${20 + Math.abs(m.page) * 0.05} ${m.page * 0.7}-14 ${m.page} ${-22 + Math.abs(m.page) * 0.3} L${m.page} ${-96 + Math.abs(m.page) * 0.3} C${m.page * 0.7}-92 ${m.page * 0.3}-86 0-60Z`, W)}${line('M-60-52 q22-6 44 4 M-60-34 q22-6 44 4 M-60-16 q22-6 44 4 M18-48 q22-8 44-4 M18-30 q22-8 44-4', 4)}`, -4)}
        ${dot(346, 305, 14)}${dot(470, 304, 14)}
        ${box(70, 84, 214, 164, 12, W)}${line('M70 116 h214', 4)}${dot(90, 100, 4, K, 0)}${dot(105, 100, 4, K, 0)}${dot(120, 100, 4, K, 0)}${flat(88, 132, 78, 58, 6, O)}${bars(184, 142, 78, 3)}${line('M90 212 h170 M90 230 h110', 4)}`,
};

// ---- What moves on a cover: the drawings of a flip book and how long each one stays (design/figures.js makes the strips)
const moves = {
    guider: { drawings: [{}, { blink: true }, { y: 40 }, { y: 79, on: 2 }, { y: -40 }, { y: -79, on: 0 }], play: [[0, 1600], [1, 130], [0, 700], [2, 130], [3, 1300], [2, 130], [0, 700], [4, 130], [5, 1300], [4, 130]] },
    autofigma: { drawings: [{}, { turn: 1, y: -10, tilt: 0 }, { turn: -6, y: -20, tilt: 4 }, { arm: [104, -250, 116, -308], tilt: -7 }, { blink: true }], play: [[0, 900], [4, 130], [0, 400], [1, 150], [2, 900], [1, 150], [0, 400], [3, 190], [0, 190], [3, 190], [0, 190], [3, 190], [0, 700]] },
    choranomad: { drawings: [{}, { rain: 1 }, { rain: 2 }, { blink: true }, { rain: 1, tilt: -3 }, { rain: 2, tilt: -3 }], play: [[0, 190], [1, 190], [2, 190], [0, 190], [1, 190], [2, 190], [3, 150], [4, 190], [5, 190], [0, 190], [4, 190], [5, 190], [0, 190], [1, 190], [2, 190]] },
    moon: { drawings: [{}, { fly: -9 }, { fly: -17, star: 1 }, { fly: 8, star: 1 }, { fly: 15 }, { blink: true, star: 1 }], play: [[0, 700], [5, 130], [0, 400], [1, 260], [2, 700], [1, 260], [0, 260], [3, 260], [4, 700], [3, 260]] },
    fall: { drawings: [{}, { swing: 3, rush: 1 }, { swing: 6, rush: 2 }, { swing: -3, rush: 1 }, { swing: -6, rush: 2 }, { blink: true, rush: 1 }], play: [[0, 260], [1, 260], [2, 420], [1, 260], [5, 150], [3, 260], [4, 420], [3, 260]] },
    story: { drawings: [{}, { up: 1, hand: [-108, -236, -148, -290], tilt: -6 }, { up: 2 }, { up: 3, hand: [-100, -236, -106, -310], tilt: -3 }, { up: 2, blink: true }], play: [[0, 420], [1, 420], [2, 420], [3, 420], [0, 420], [1, 420], [2, 900], [4, 130], [2, 420], [3, 420]] },
    podcast: { drawings: [{ up: 0 }, { up: 1, shut: true }, { up: 2, tilt: -3 }, { up: 3, shut: true, tilt: -2 }, { up: 1, tilt: 2 }, { up: 3, shut: true, blink: true }], play: [[0, 260], [1, 200], [2, 260], [3, 200], [0, 260], [1, 200], [4, 260], [1, 900], [2, 260], [5, 130], [3, 600]] },
    video: { drawings: [{}, { off: true }, { press: -10 }, { press: -18, off: true }, { blink: true }], play: [[0, 900], [4, 130], [0, 400], [2, 140], [3, 380], [2, 140], [1, 300], [0, 300], [1, 300]] },
    blog: { drawings: [{}, { page: 66 }, { page: 24, tilt: -5 }, { page: -24, tilt: -5 }, { page: -66 }, { blink: true }], play: [[0, 1700], [5, 130], [0, 1100], [1, 170], [2, 170], [3, 170], [4, 170]] },
};
const HAND = `<filter id="hand" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>`;
const draw = (name, m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs>${HAND}</defs>
    <rect width="800" height="600" fill="${P}"/><g filter="url(#hand)">${scenes[name](m)}</g></svg>`;
module.exports = { scenes, moves, draw, man, head, at, line, shape, box, flat, dot, bars, HAND, K, O, W, G };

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
