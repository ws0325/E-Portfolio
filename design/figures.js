// Draws the moving figures of the pages: a few drawings each, like a flip book, in one strip next to each other.
// It also makes the moving versions of the covers (moves in design/covers.js): node design/figures.js cover-guider
// To draw them again:  node design/figures.js [name]   (needs Playwright; writes images/figures/<name>.webp and figures.css)
// In the page:  <i class="film look"></i>   The first drawing is the one that stands still with reduced motion.
const { moves, draw: drawCover, man, head, at, line, shape, box, flat, dot, bars, HAND, K, O, W, G } = require('./covers.js');

const say = (x, y, w, h, tail, body) => at(x, y, 1, shape(`M${-w / 2 + 16} ${-h / 2} H${w / 2 - 16} q16 0 16 16 V${h / 2 - 16} q0 16-16 16 ${tail < 0 ? `H${-w / 2 + 44} l-26 24 l4-24` : `h-8 l4 24 l-26-24 H${-w / 2 + 16}`} H${-w / 2 + 16} q-16 0-16-16 V${-h / 2 + 16} q0-16 16-16Z`) + body);
const ask = (x, y, s, r) => at(x, y, s, line('M-15-16 C-16-42 20-42 18-16 C17 0 1-2 1 16', 9) + dot(1, 33, 5, K, 0), r);
const word = (x, y, text, size, colour = K) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Hanken Grotesk, sans-serif" font-weight="700" font-size="${size}" fill="${colour}">${text}</text>`;
const phone = (x, y, r) => at(x, y, 1, box(-19, -36, 38, 66, 9, K) + flat(-13, -28, 26, 50, 4, W), r);

const bucket = line('M-24 24 Q0-22 24 24', 4) + shape('M-29 22 H29 L23 74 H-23Z', W) + shape('M-29 22 Q0 12 29 22 Q31 34 18 33 L15 50 Q9 57 5 48 L3 32 Q-16 36-29 22Z', O, 4);
const films = {
    // Opening of the guide: he goes down a list with the magnifier, behind him the pile of syllabi
    look: {
        size: [590, 470], foot: [290, 455],
        draw: ({ y = -262, blink }) => {
            const pile = Array.from({ length: 13 }, (_, i) => box(118 + [0, 7, -5, 4, -8, 9, 0, -6, 6, -3, 8, -4, 3][i], -17 - i * 17, 138, 17, 3, i % 5 === 3 ? G : W, 4)).join('');
            return `${pile}${at(188, -78, 1, box(-42, -30, 84, 58, 4, O) + word(0, 13, '152', 36), -5)}
                ${man({ l: [-82, -232 + (y + 262) * 0.5, -128, y], r: [82, -214, 50, -176], tilt: -(y + 262) * 0.07, blink })}
                ${at(0, y + 262, 1, `${line('M-140-262 L-176-262', 15)}<circle cx="-226" cy="-262" r="50" fill="${W}" fill-opacity=".25" stroke="${K}" stroke-width="9"/>${line('M-254-282 q12-18 32-16')}${dot(-134, -262, 14)}`)}`;
        },
        drawings: [{}, { blink: true }, { y: -296 }, { y: -330 }, { y: -222 }, { y: -184 }],
        play: [[0, 1500], [1, 130], [0, 700], [2, 130], [3, 1300], [2, 130], [0, 130], [4, 130], [5, 1300], [4, 130]],
    },
    // Nobody knows: he sits on a box with his phone and scratches his head
    ask: {
        size: [360, 480], foot: [210, 465],
        draw: ({ n = 3, scratch, blink }) => `${box(-46, -150, 112, 150, 5, W)}${line('M-46-112 h112', 4)}
            ${man({ l: [-88, -196, -92, -236], r: scratch ? [104, -270, 60, -356] : [102, -284, 54, -372], legs: [[-104, -164, -112, -2], [-86, -148, -78, -2]], bent: true, tilt: scratch ? -3 : 2, blink, hold: phone(-104, -254, -14) })}
            ${[[-92, -392, 0.8, -12], [-146, -330, 0.62, -20], [96, -416, 0.72, 14]].slice(0, n).map((q) => ask(...q)).join('')}`,
        drawings: [{}, { n: 0 }, { n: 1, scratch: true }, { n: 2 }, { n: 3, scratch: true }, { blink: true }],
        play: [[1, 900], [2, 260], [2, 500], [3, 700], [4, 300], [0, 300], [4, 300], [0, 900], [5, 130], [0, 900]],
    },
    // The grey screen
    worry: {
        size: [300, 480], foot: [170, 465],
        draw: ({ tilt = 6, r = -12, lines = true, blink }) => `${man({ l: [-84, -206, -70, -238], r: [100, -286, 52, -368], tilt, mouth: 'open', blink })}${at(-78, -262, 1, box(-17, -34, 34, 62, 8, G) + dot(8, 16, 12), r)}
            ${lines ? line('M-70-396 l-14-12 M-80-368 l-20-4 M-56-420 l-8-16') : ''}`,
        drawings: [{}, { tilt: 1, r: 2, lines: false }, { tilt: -4, r: 8 }, { blink: true }],
        play: [[0, 1300], [3, 130], [0, 500], [1, 130], [2, 170], [1, 130], [0, 170], [1, 130], [2, 170], [1, 130]],
    },
    // The community: he and somebody who took the course
    pair: {
        size: [560, 590], foot: [0, 575],
        draw: ({ a = 2, b = 2, talks, blink }) => `${at(170, 0, 1, man({ l: [-84, -214, -52, -168], r: talks === 'a' ? [94, -206, 92, -254] : [92, -206, 64, -168], dx: 12, d: 1, back: 'l', tilt: talks === 'a' ? 3 : 0, mouth: talks === 'a' ? 'open' : '', blink }))}
            ${at(392, 0, 1, man({ l: talks === 'b' ? [-94, -206, -92, -254] : [-92, -206, -64, -168], r: [84, -214, 52, -168], dx: -12, d: -1, back: 'r', tilt: talks === 'b' ? -3 : 0, mouth: talks === 'b' ? 'open' : '', friend: true, blink }))}
            ${a ? say(150, -506, 170, 74, -1, bars(-60, -8, 110, a)) : ''}${b ? say(408, -494, 176, 74, 1, bars(-62, -8, 116, b)) : ''}`,
        drawings: [{}, { a: 1, b: 0, talks: 'a' }, { a: 2, b: 0 }, { a: 2, b: 1, talks: 'b' }, { talks: 'b' }, { blink: true }],
        play: [[1, 420], [2, 260], [1, 260], [2, 900], [3, 420], [0, 260], [4, 260], [0, 1500], [5, 130], [0, 900]],
    },
    // Goodbye
    wave: {
        size: [380, 470], foot: [240, 455],
        draw: ({ hand = [-96, -236, -104, -322], tilt = -5, blink }) => man({ l: hand, r: [82, -214, 50, -176], tilt, blink }),
        drawings: [{}, { hand: [-102, -240, -138, -314], tilt: -7 }, { hand: [-92, -238, -78, -328], tilt: -3 }, { blink: true }, { hand: [-92, -214, -66, -172], tilt: 0 }],
        play: [[4, 1500], [0, 130], [1, 210], [0, 130], [2, 210], [0, 130], [1, 210], [0, 130], [2, 210], [0, 1100], [3, 130], [0, 500]],
    },
    // Opening of AutoFigma: he draws along the edge of the artboard with a very big pencil
    draw: {
        size: [430, 480], foot: [260, 465],
        draw: ({ y = 0, x = 0, blink }) => {
            const pencil = shape('M0 0 L46-17 V17Z', W) + `<path d="M0 0 L17-6.5 V6.5Z" fill="${K}"/>` + shape('M46-17 H236 V17 H46Z', O) + line('M46 0 H236', 4) + shape('M236-17 H254 V17 H236Z', G) + shape('M254-17 h16 q14 0 14 17 t-14 17 h-16Z', W);
            const [tx, ty] = [-196 + x, -160 + y];
            return man({ l: [-94, -226 + y * 0.6, tx + 108, ty - 24], r: [106, -214 + y * 0.4, tx + 224, ty - 50], tilt: -y * 0.09, blink, both: true, hold: at(tx, ty, 1, pencil, -13) });
        },
        drawings: [{}, { y: -22 }, { y: -44 }, { y: -64, x: 3 }, { blink: true }],
        play: [[3, 700], [2, 150], [1, 150], [0, 900], [4, 130], [0, 600], [1, 150], [2, 150], [3, 150], [2, 150], [1, 150], [0, 500], [1, 150], [2, 150]],
    },
    // One cell of the grid is one pixel, so everything gets a number
    measure: {
        size: [440, 470], foot: [280, 455],
        draw: ({ x = -176, n = true, blink }) => man({ l: [(-40 + x) / 2 - 10, -246, x, -186], r: [108, -222, 74, -184], tilt: n ? -4 : 0, blink, both: true,
            hold: `${box(x, -196, 40 - x, 28, 0, W, 4)}${Array.from({ length: Math.floor((30 - x) / 18) }, (_, i) => line(`M${22 - i * 18}-194 v${i % 3 ? 9 : 16}`, 3)).join('')}${box(22, -222, 62, 62, 12, O)}${dot(50, -191, 11)}` })
            + (n ? say(-160, -300, 92, 58, 1, word(0, 13, '16', 38)) : ''),
        drawings: [{}, { x: -76, n: false }, { x: -112, n: false }, { x: -148, n: false }, { x: -176, n: false }, { blink: true }],
        play: [[1, 900], [2, 150], [3, 150], [4, 350], [0, 1500], [5, 130], [0, 1100], [4, 150], [3, 110], [2, 110]],
    },
    // A whole stack of screens
    carry: {
        size: [280, 480], foot: [140, 465],
        draw: ({ sway = 0, blink }) => man({ l: [-104, -206, -62, -178], r: [104, -206, 62, -178], tilt: sway * 1.4, blink, both: true })
            + Array.from({ length: 5 }, (_, i) => at(sway * i * 1.7, -190 - i * 24, 1, box(-76, -12, 152, 24, 8, [W, G, W, O, W][i], 4) + (i % 2 ? '' : line('M-54 0 h34', 4)) + dot(56, 0, 3.5, K, 0), sway * 0.5)).join('')
            + dot(-64, -178, 13) + dot(64, -178, 13),
        drawings: [{}, { sway: 2 }, { sway: 4 }, { sway: -2 }, { sway: -4 }, { blink: true }],
        play: [[0, 500], [1, 190], [2, 420], [1, 190], [0, 170], [3, 190], [4, 420], [3, 190], [0, 900], [5, 130], [0, 400]],
    },
    // The walk-through: one tick after the other
    check: {
        size: [440, 470], foot: [320, 455],
        draw: ({ n = 3, row = 3, blink }) => {
            const y = [-268, -268, -222, -176][row];
            const list = `${line('M-262-96 L-280 0 M-176-96 L-158 0', 8)}${box(-292, -330, 146, 236, 10, W)}${box(-246, -342, 54, 26, 7, K)}${[0, 1, 2].map((i) => (i < n ? line(`M-272 ${-266 + i * 46} l9 10 l17-20`, 7, O) : box(-272, -276 + i * 46, 22, 22, 5, W, 4)) + line(`M-232 ${-265 + i * 46} h64`, 5)).join('')}`;
            return list + man({ l: [-98, -206 + (y + 222) * 0.4, -168, y + 12], r: [82, -214, 50, -176], tilt: -(y + 222) * 0.09, blink }) + at(-168, y + 12, 1, line('M6 6 L-32-12', 10, K) + line('M-24-8 L-32-12', 5, O)) + dot(-168, y + 12, 13);
        },
        drawings: [{}, { n: 0, row: 1 }, { n: 1, row: 1 }, { n: 1, row: 2 }, { n: 2, row: 2 }, { n: 2, row: 3 }, { blink: true }],
        play: [[1, 900], [2, 700], [3, 300], [4, 700], [5, 300], [0, 1500], [6, 130], [0, 900]],
    },
    // Say what you want to make, and the screens come out
    type: {
        size: [480, 480], foot: [0, 465],
        draw: ({ n = 3, tilt = 2, blink }) => `${at(300, 0, 1, man({ l: [-92, -190, -46, -150], r: [92, -190, 46, -150], tilt, blink }))}
            ${box(84, -140, 356, 139, 0, W)}${box(60, -156, 404, 20, 6, W)}
            ${at(300, -154, 1, `${box(-84, -108, 168, 104, 12, W)}${box(-15, -72, 30, 30, 2, O, 4)}${line('M-98 0 H98', 9)}`)}
            ${[[112, -238, -8], [48, -336, 6], [150, -384, -4]].slice(0, n).map(([x, y, r], i) => at(x, y, 1, box(-34, -58, 68, 116, 12, i === 1 ? O : W) + [bars(-18, -34, 36) + flat(-20, 4, 40, 32, 5, G), dot(0, -14, 15) + bars(-18, 22, 36), flat(-20, -40, 40, 30, 5, K) + bars(-18, 10, 36)][i], r)).join('')}`,
        drawings: [{}, { n: 0 }, { n: 0, tilt: -1 }, { n: 1 }, { n: 2, tilt: -1 }, { blink: true }],
        play: [[1, 220], [2, 220], [1, 220], [2, 220], [1, 300], [3, 500], [4, 500], [0, 1700], [5, 130], [0, 900]],
    },
    // Home page, contact: he puts a letter into the mailbox, the flag goes up and he waves
    post: {
        size: [500, 470], foot: [130, 455],
        draw: ({ r = [96, -196, 92, -232], l = [-82, -214, -50, -176], letter = [104, -240, -8], flag = 0, tilt = 0, blink }) => {
            const mail = letter && at(letter[0], letter[1], 1, shape('M-34-22 H34 V22 H-34Z') + line('M-33-20 L0 5 L33-20', 5), letter[2]);
            return line('M250 0 V-160', 34) + line('M250 0 V-160', 20, G)
                + shape('M196-292 H290 Q336-292 336-240 V-160 H190Z', O)
                + shape('M156-160 V-244 Q158-292 196-292 Q234-292 236-244 V-160Z', K)
                + at(292, -214, 1, line('M0 0 V-62', 7) + shape('M0-64 H40 V-34 H0Z'), [84, 40, 0][flag])
                + dot(292, -214, 7, K)
                + man({ l, r, dx: 12, d: 1, back: 'l', tilt, blink, hold: mail || '' });
        },
        drawings: [{}, { blink: true }, { r: [102, -236, 132, -232], letter: [160, -232, -3], tilt: 4 }, { r: [104, -240, 146, -230], letter: 0, flag: 1, tilt: 5 }, { r: [84, -212, 52, -174], letter: 0, flag: 2 },
            { r: [84, -212, 52, -174], letter: 0, flag: 2, l: [-104, -240, -122, -318], tilt: -4 }, { r: [84, -212, 52, -174], letter: 0, flag: 2, l: [-98, -240, -84, -326], tilt: -1 }, { r: [98, -204, 98, -226], letter: 0 }],
        play: [[7, 1000], [0, 900], [1, 130], [0, 500], [2, 420], [3, 380], [4, 700], [5, 230], [6, 230], [5, 230], [6, 230], [5, 230], [4, 1400]],
    },
    // The menu of the home page: four small signs. They move when the pointer is on them, only he blinks by himself
    'nav-work': {
        size: [200, 200], foot: [100, 100], small: true,
        draw: ({ y = 0, r = 7 }) => at(-22, 4, 2, box(-28, -38, 54, 76, 9, G) + line('M-18-24 h14', 4), -9) + at(22, 10 + y, 2, box(-28, -38, 56, 76, 9, O) + dot(0, -14, 11) + line('M-15 10 H15 M-15 23 H5', 4.5), r),
        drawings: [{}, { y: -14, r: 1 }, { y: -26, r: -7 }],
        play: [[0, 130], [1, 130], [2, 420], [1, 130], [0, 320]],
    },
    'nav-about': {
        size: [200, 200], foot: [100, 100], small: true,
        draw: ({ tilt = 0, blink, mouth, dx = -10 }) => at(0, 498, 1.36, head(dx, tilt, mouth, blink)),
        drawings: [{}, { blink: true }, { tilt: -7, dx: 10 }, { tilt: 5 }],
        play: [[0, 2300], [1, 130], [0, 1200], [2, 700], [0, 900], [1, 130], [3, 500]],
    },
    'nav-contact': {
        size: [200, 200], foot: [100, 116], small: true,
        draw: ({ up }) => at(0, 0, 2, up === undefined ? box(-41, -28, 82, 58, 5) + line('M-38-24 L0 8 L38-24', 5)
            : shape('M-41-26 L0-52 L41-26Z', G) + at(0, -up, 1, box(-30, -26, 60, 50, 4, O) + line('M-18-12 H18 M-18 0 H6', 4.5)) + shape('M-41-28 L0 6 L41-28 V30 H-41Z')),
        drawings: [{}, { up: 2 }, { up: 14 }, { up: 22 }],
        play: [[0, 130], [1, 130], [2, 130], [3, 600], [2, 130], [1, 130], [0, 300]],
    },
    'nav-lang': {
        size: [200, 200], foot: [100, 100], small: true,
        draw: ({ a = 0, b = 0 }) => at(-28, -22 + a, 1.85, shape('M-24-27 H20 Q30-27 30-17 V9 Q30 19 20 19 H-8 L-22 32 L-20 19 H-24 Q-33 19-33 9 V-17 Q-33-27-24-27Z', O) + line('M-25 7 L-15-17 L-5 7 M-21 0 H-9', 5))
            + at(34, 26 + b, 1.85, shape('M-24-25 H20 Q30-25 30-15 V13 Q30 23 20 23 L22 35 L8 23 H-24 Q-33 23-33 13 V-15 Q-33-25-24-25Z') + line('M-2-19 V-13 M-18-10 H14 M8-9 C4 4-8 12-18 15 M-12-9 C-8 4 4 12 14 15', 4.6)),
        drawings: [{}, { a: -12 }, { b: -12 }],
        play: [[1, 260], [0, 130], [2, 260], [0, 330]],
    },
    // Home page, opening. He sits on the last letter of the name and fishes
    fish: {
        size: [470, 500], foot: [110, 540],
        draw: ({ tip = [262, -372], y = -150, x = 262, swing = 0, tilt = 0, mouth, blink, feet = 0, turn = 0 }) => {
            const rod = line(`M66-214 Q${(66 + tip[0]) / 2 - 10} ${(-214 + tip[1]) / 2 - 26} ${tip[0]} ${tip[1]}`, 7) + line(`M${tip[0]} ${tip[1]} Q${(tip[0] + x) / 2 + swing} ${(tip[1] + y) / 2} ${x} ${y - 52}`, 3.4);
            const fish = at(x, y - 54, 1, shape(`M-3 74 C2 84 ${-22 + turn * 0.6} 92 ${-26 + turn} 108 C-8 104 6 104 ${24 + turn} 110 C18 94 0 86 5 74Z`, O) + shape('M0 0 C24 14 30 50 2 80 C-28 50-24 14 0 0Z', O) + line('M-15 30 Q0 38 16 29', 4) + `<circle cx="7" cy="17" r="4" fill="${K}"/>` + line('M-4 50 q6 5 12 0 M-5 62 q5 4 9 0', 3.6), turn);
            return man({ l: [-20, -196, 60, -206], r: [96, -196, 88, -224], legs: [[44, -160, 36 + feet, -74], [64, -160, 66 - feet, -78]], bent: true, dx: 12, d: 1, back: 'l', tilt, mouth, blink, hold: rod + fish });
        },
        drawings: [{}, { y: -142, feet: 6 }, { blink: true }, { tip: [266, -356], y: -118, feet: 6, turn: 5, tilt: 5 }, { tip: [250, -404], x: 246, y: -236, turn: -14, tilt: -6, mouth: 'open', feet: -8 }, { tip: [256, -396], x: 268, y: -214, turn: 12, tilt: -6, feet: -4 }],
        play: [[0, 700], [1, 700], [0, 600], [2, 130], [1, 600], [0, 500], [3, 260], [0, 160], [3, 260], [4, 520], [5, 260], [4, 260], [5, 260], [0, 700], [1, 700], [2, 130], [0, 260]],
    },
    // He stands on the ladder and draws on the photo (what he draws is in index.html). One round is seven seconds, like there
    paint: {
        size: [480, 760], foot: [130, 740],
        draw: ({ x = 0, y = 0, tilt = -8, blink, l = [-88, -214, -56, -174], mouth }) => {
            const pencil = shape('M0 0 L46-17 V17Z', W) + `<path d="M0 0 L17-6.5 V6.5Z" fill="${K}"/>` + shape('M46-17 H236 V17 H46Z', O) + line('M46 0 H236', 4) + shape('M236-17 H254 V17 H236Z', G) + shape('M254-17 h16 q14 0 14 17 t-14 17 h-16Z', W);
            const [tx, ty] = [226 + x, -590 + y];
            return man({ l, r: [118 + x * 0.3, -330 + y * 0.4, tx - 104, ty + 176], legs: [[-26, -84, -30, -14], [40, -104, 34, -54]], dx: 12, d: 1, back: 'l', tilt, blink, mouth, hold: at(tx, ty, 1, pencil, 120) });
        },
        drawings: [{ x: -28, y: 44, tilt: -4 }, {}, { x: 24, y: -34 }, { x: 44, y: -62, tilt: -11 }, { x: -28, y: 44, tilt: -4, blink: true }, { x: -28, y: 44, tilt: -6, l: [-108, -236, -120, -314] }, { x: -28, y: 44, tilt: -6, l: [-100, -240, -82, -324] }],
        play: [[1, 180], [2, 180], [3, 180], [2, 180], [1, 180], [2, 180], [3, 180], [2, 180], [1, 180], [0, 880], [4, 130], [0, 670], [5, 220], [6, 220], [5, 220], [6, 220], [0, 1400], [4, 130], [0, 400], [2, 150], [1, 150], [2, 150], [1, 150], [2, 190], [0, 110]],
    },
    // He brings the paint (to the right; css turns him round for the way back)
    walk: {
        size: [270, 470], foot: [120, 455],
        draw: ({ step = 0 }) => at(0, step % 2 ? -7 : 0, 1, man({ dx: 12, d: 1, back: 'l', tilt: step % 2 ? 2 : 0,
            legs: [[[-36, -78, -62, -26], [34, -84, 52, -14]], [[-6, -92, -34, -52], [16, -78, 8, -7]], [[36, -84, 52, -14], [-36, -78, -62, -26]], [[16, -78, 8, -7], [-6, -92, -34, -52]]][step],
            shoes: [[34, -14], [48, 0], [-14, 34], [0, 48]][step],
            l: [[-70, -196, -8, -188], [-86, -208, -50, -172], [-104, -216, -98, -172], [-86, -208, -50, -172]][step],
            r: [82, -224, 86, -176], hold: at(86, -176, 1, bucket, [6, 0, -6, 0][step]) })),
        drawings: [{}, { step: 1 }, { step: 2 }, { step: 3 }],
        play: [[0, 150], [1, 150], [2, 150], [3, 150]],
    },
    // Then he looks up, lifts the bucket and waves to the one on the ladder
    bring: {
        size: [270, 470], foot: [120, 455],
        draw: ({ r = [82, -224, 86, -176], l = [-84, -214, -52, -174], tilt = -10, blink }) => man({ l, r, dx: 12, d: 1, back: 'l', tilt, blink, hold: at(r[2], r[3], 1, bucket) }),
        drawings: [{}, { blink: true }, { r: [104, -222, 104, -238], tilt: -12 }, { l: [-104, -240, -122, -318] }, { l: [-98, -240, -84, -326] }],
        play: [[0, 900], [1, 130], [0, 670], [2, 700], [0, 300], [2, 700], [0, 700], [3, 210], [4, 210], [3, 210], [4, 210], [3, 210], [0, 1200], [1, 130], [0, 520]],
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
${Object.entries(films).map(([name, { size: [w, h], drawings, play }]) => {
        const last = drawings.length - 1, whole = play.reduce((sum, [, ms]) => sum + ms, 0);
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
    const sharp = await browser.newPage({ deviceScaleFactor: 1.75 }), coarse = await browser.newPage({ deviceScaleFactor: 1.2 });
    fs.mkdirSync(dir, { recursive: true });
    const font = fs.readFileSync(`${__dirname}/../fonts/hanken-grotesk.woff2`).toString('base64');
    for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(films)) {
        const { size: [w, h], drawings, cover, small } = films[name];
        const page = cover || small ? coarse : sharp;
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
