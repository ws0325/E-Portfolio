// The line drawing that lies very lightly behind the pages: one long line wanders down the page, the drawn one is met on it
// again and again, and around him lies what a designer works with. Only outlines: every fill is white here and becomes
// transparent, so the two pictures (wide and phone) can lie on any colour. Run: node design/backdrop.js
const { HAND, at, K, line, shape, box, dot, head } = require('./covers.js');
const { films } = require('./figures.js');

const pose = (film, x, y, s, move = {}, r = 0) => at(x, y, s, films[film].draw({ ...films[film].drawings[0], ...move }), r);
const cursor = (x, y, s = 1, r = 0) => at(x, y, s, shape('M0 0 L30 88 L47 50 L86 34Z'), r);
const frame = (x, y, w, h, r = 0) => at(x, y, 1, box(0, 0, w, h, 0) + [[0, 0], [w / 2, 0], [w, 0], [0, h / 2], [w, h / 2], [0, h], [w / 2, h], [w, h]].map(([a, b]) => box(a - 7, b - 7, 14, 14, 0)).join(''), r);
const bow = (x, y, s = 1, r = 0) => at(x, y, s, line('M-110 60 C-90-70 90-70 110 60') + line('M-120-38 H120', 3.5) + [[-110, 60], [110, 60], [0, -38]].map(([a, b]) => box(a - 8, b - 8, 16, 16, 0)).join('') + dot(-120, -38, 8) + dot(120, -38, 8), r);
const nib = (x, y, s = 1, r = 0) => at(x, y, s, shape('M0 0 C20 36 38 66 38 98 L22 134 H-22 L-38 98 C-38 66-20 36 0 0Z') + line('M0 2 V70') + dot(0, 80, 10) + box(-24, 134, 48, 26, 0), r);
const plane = (x, y, s = 1, r = 0) => at(x, y, s, shape('M0 0 L130-54 L78 62 L48 22Z') + line('M48 22 L130-54 M48 22 L44 60 L62 40'), r);
const phone = (x, y, s = 1, r = 0) => at(x, y, s, box(-56, -110, 112, 220, 20) + box(-40, -78, 80, 58, 8) + line('M-40 4 H28 M-40 26 H6') + dot(-28, 68, 11) + dot(0, 68, 11) + dot(28, 68, 11), r);
const cards = (x, y, s = 1, r = 0) => at(x, y, s, at(-34, 8, 1, box(-40, -56, 80, 112, 10), -10) + at(30, 0, 1, box(-40, -56, 80, 112, 10) + dot(0, -22, 14) + line('M-22 14 H22 M-22 32 H6'), 8), r);
const say = (x, y, s = 1) => at(x, y, s, shape('M-60-40 H60 Q74-40 74-26 V22 Q74 36 60 36 H-18 L-44 62 L-40 36 H-60 Q-74 36-74 22 V-26 Q-74-40-60-40Z') + line('M-46-14 H44 M-46 8 H10'));
const grid = (x, y, c, r) => Array.from({ length: c * r }, (_, i) => `<circle cx="${x + (i % c) * 26}" cy="${y + Math.floor(i / c) * 26}" r="2.6" class="ink"/>`).join('');
const circles = (x, y, s = 1, r = 0) => at(x, y, s, `<g class="thin">${[[0, 0, 62], [62, 0, 62], [31, -54, 62]].map(([a, b, q]) => `<circle cx="${a}" cy="${b}" r="${q}" class="open"/>`).join('')}</g>`, r);
const star = (x, y, s = 1) => at(x, y, s, line('M0-20 V20 M-17-10 L17 10 M-17 10 L17-10', 4.5));
const curl = (x, y, s = 1, r = 0) => at(x, y, s, line('M0 0 C24-34 44-34 44-8 C44 18 18 16 26-10 C36-44 76-40 84-10 C90 16 62 18 68-10 C78-44 118-34 126-4', 4.5), r);
const dashes = (d) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="2 13" stroke-linecap="round"/>`;

const pictures = {
    // Most of it stands in the margins, beside the column of text
    'backdrop': {
        size: [1600, 2400],
        draw: () => line('M1330 0 C1330 90 1560 120 1560 260 C1560 372 1470 392 1330 392 C1010 392 1010 560 700 560 C420 560 330 690 40 690 C-90 690-90 850 60 850 C300 850 520 830 640 960 C760 1090 1010 1000 1120 1130 C1200 1226 1360 1222 1600 1222 C1720 1222 1720 1380 1560 1380 C1300 1380 1180 1420 1000 1500 C800 1590 560 1470 420 1600 C330 1684 240 1712 40 1712 C-100 1712-90 1890 60 1890 C330 1890 520 1990 760 1990 C1010 1990 1330 2080 1330 2400', 4)
            + pose('sketch', 1420, 392, 0.52) + star(1500, 560, 1.1) + grid(60, 60, 6, 5) + circles(190, 330, 0.8, 12) + cursor(1040, 60, 0.7)
            + pose('fish', 120, 770, 0.6) + cards(100, 1020, 0.95) + curl(330, 960, 1, -8) + plane(1420, 660, 1.1, -8) + dashes('M1400 690 C1300 760 1240 700 1290 650 C1340 604 1370 700 1240 760 C1160 796 1090 770 1050 730')
            + pose('study', 1500, 1222, 0.56) + nib(1210, 960, 0.8, 38) + say(520, 1180, 0.9) + frame(60, 1200, 190, 130, -4) + cursor(262, 1336, 0.7) + star(420, 1330)
            + pose('wave', 1510, 1700, 0.56) + line('M1380 1700 H1600', 4) + phone(1300, 1560, 0.85, 7) + grid(1040, 1560, 6, 3)
            + pose('pull', 150, 1712, 0.56) + curl(1080, 1700, 1, 6) + bow(620, 1760, 0.85, 8) + circles(1440, 2120, 0.9, -8) + plane(160, 2130, 1, -14) + dashes('M150 2160 C90 2230 190 2290 260 2220 C310 2166 230 2120 230 2200 C230 2300 380 2330 470 2270') + cards(1080, 2230, 0.9, 5) + star(860, 2200) + cursor(1500, 1870, 0.8, 6),
    },
    // Phones have next to no margin: fewer things, larger, and in between them only the line
    'backdrop-phone': {
        size: [780, 2000],
        draw: () => line('M620 0 C620 120 800 150 800 270 C800 390 560 330 420 420 C260 520 180 500-20 500 C-90 500-90 640 40 640 C330 640 420 760 560 860 C640 918 700 910 800 910 C900 910 880 1070 740 1070 C500 1070 420 1150 300 1230 C190 1300 110 1300-20 1300 C-100 1300-90 1450 60 1450 C340 1450 620 1600 620 2000', 4)
            + pose('fish', 60, 583, 0.62) + bow(200, 170, 0.8, -6) + star(560, 220) + plane(560, 610, 1, -8) + dashes('M548 640 C470 700 420 650 460 610 C500 570 520 660 400 700')
            + pose('study', 690, 910, 0.56) + frame(70, 880, 150, 110, -4) + cursor(226, 992, 0.7) + cards(620, 1250, 0.9) + pose('pull', 130, 1300, 0.56) + curl(420, 1360, 0.9, -6) + phone(190, 1660, 0.85, -7) + circles(440, 1770, 0.8, 10) + star(700, 1560) + grid(60, 1880, 5, 3),
    },
};
// Black outlines stay, everything else turns white; a black area gets an outline instead
const outline = (svg) => svg.replace(/<[a-z]+ [^>]*>/g, (tag) => {
    if (/class="ink"/.test(tag)) return tag.replace('class="ink"', `fill="${K}"`);
    if (/class="open"/.test(tag)) return tag.replace('class="open"', `fill="none" stroke="${K}" stroke-width="3.5"`);
    tag = tag.replace(/stroke="#[0-9a-f]+"/i, (stroke) => (stroke.includes(K) ? stroke : 'stroke="#fff"')).replace(/fill-opacity="[^"]*"/, 'fill-opacity="0"');
    if (/stroke-width="0"/.test(tag)) return tag; // his eyes
    if (/stroke="/.test(tag)) return tag.replace(/fill="#[0-9a-f]+"/i, 'fill="#fff"');
    return tag.replace(new RegExp(`fill="${K}"`), `fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"`).replace(/fill="#(?!fff)[0-9a-f]+"/i, 'fill="#fff"');
});

(async () => {
    const fs = require('fs');
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    await Promise.all(Object.entries(pictures).map(async ([name, { size: [w, h], draw }]) => {
        const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.25 });
        await page.setContent(`<body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block"><defs>${HAND}</defs>${outline(draw())}</svg>`);
        const webp = await page.evaluate(async (png) => {
            const img = await createImageBitmap(await (await fetch(png)).blob());
            const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), g = c.getContext('2d');
            g.drawImage(img, 0, 0);
            const all = g.getImageData(0, 0, c.width, c.height), d = all.data;
            for (let i = 0; i < d.length; i += 4) { const a = 255 - d[i]; [d[i], d[i + 1], d[i + 2], d[i + 3]] = [22, 20, 18, a > 12 ? Math.min(255, a * 1.08) : 0]; }
            g.putImageData(all, 0, 0);
            return c.toDataURL('image/webp', 0.6);
        }, `data:image/png;base64,${(await page.screenshot()).toString('base64')}`);
        fs.writeFileSync(`${__dirname}/../images/figures/${name}.webp`, Buffer.from(webp.split(',')[1], 'base64'));
        if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/${name}.png` });
    }));
    await browser.close();
})();
