// The line drawing that lies very lightly behind the pages: one long line wanders down the page, the drawn one is met on it
// again and again, and around him lies what a designer works with. Only outlines: every fill is white here and becomes
// transparent, so the two pictures (wide and phone) can lie on any colour. Run: node design/backdrop.js
const { HAND, at, K, W, line, shape, box, dot, head } = require('./covers.js');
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

// The AI tools: their signs on a 24 x 24 field, from the package @lobehub/icons-static-svg (MIT). The marks belong to their owners
const signs = {
    deepseek: 'M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z',
    gemini: 'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
    claudecode: 'M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z',
    chatgpt: 'M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z',
};
// x and y are the middle. The knot of ChatGPT is a line already, so it is filled; the others are drawn as outlines
const ai = (name, x, y, size, r = 0) => at(x, y, size / 24, `<path transform="translate(-12 -12)" d="${signs[name]}" fill-rule="evenodd" ${name === 'chatgpt' ? 'class="ink"' : `fill="${W}" stroke="${K}" stroke-width="${(4 * 24) / size}" stroke-linejoin="round"`}/>`, r);

const pictures = {
    // Most of it stands in the margins, beside the column of text
    'backdrop': {
        size: [1600, 2400],
        draw: () => line('M1330 0 C1330 90 1560 120 1560 260 C1560 372 1470 392 1330 392 C1010 392 1010 560 700 560 C420 560 330 690 40 690 C-90 690-90 850 60 850 C300 850 520 830 640 960 C760 1090 1010 1000 1120 1130 C1200 1226 1360 1222 1600 1222 C1720 1222 1720 1380 1560 1380 C1300 1380 1180 1420 1000 1500 C800 1590 560 1470 420 1600 C330 1684 240 1712 40 1712 C-100 1712-90 1890 60 1890 C330 1890 520 1990 760 1990 C1010 1990 1330 2080 1330 2400', 4)
            + pose('sketch', 1420, 392, 0.52) + ai('gemini', 1508, 500, 92) + ai('chatgpt', 118, 128, 116) + circles(190, 330, 0.8, 12)
            + pose('fish', 120, 770, 0.6) + cards(100, 1020, 0.95) + curl(330, 960, 1, -8) + plane(1420, 660, 1.1, -8) + dashes('M1400 690 C1300 760 1240 700 1290 650 C1340 604 1370 700 1240 760 C1160 796 1090 770 1050 730')
            + ai('claudecode', 172, 810, 112) + ai('deepseek', 1474, 850, 138, -4)
            + pose('study', 1500, 1222, 0.56) + nib(1210, 960, 0.8, 38) + say(520, 1180, 0.9) + frame(60, 1200, 190, 130, -4) + cursor(262, 1336, 0.7) + star(420, 1330)
            + pose('wave', 1510, 1700, 0.56) + line('M1380 1700 H1600', 4) + phone(1300, 1560, 0.85, 7) + grid(1040, 1560, 6, 3)
            + pose('pull', 150, 1712, 0.56) + curl(1080, 1700, 1, 6) + bow(620, 1760, 0.85, 8) + ai('chatgpt', 1470, 2110, 120) + ai('claudecode', 268, 1868, 112, 7) + ai('deepseek', 1190, 1840, 130, 4) + plane(160, 2130, 1, -14) + dashes('M150 2160 C90 2230 190 2290 260 2220 C310 2166 230 2120 230 2200 C230 2300 380 2330 470 2270') + cards(1080, 2230, 0.9, 5) + ai('gemini', 850, 2200, 84) + cursor(1500, 1870, 0.8, 6),
    },
    // Phones have next to no margin: fewer things, larger. The first 1300 lie behind the name and the photo and stay nearly empty
    'backdrop-phone': {
        size: [780, 2600],
        draw: () => line('M620 0 C620 120 800 150 800 270 C800 390 560 330 420 420 C260 520 180 500-20 500 C-90 500-90 640 40 640 C330 640 420 760 560 860 C640 918 700 910 800 910 C900 910 880 1070 740 1070 C500 1070 420 1150 300 1230 C190 1300 110 1300-20 1300 C-100 1300-90 1450 60 1450 C340 1450 560 1560 800 1560 C900 1560 900 1730 760 1730 C500 1730 420 1800 300 1880 C190 1950 110 1950-20 1950 C-100 1950-90 2100 60 2100 C340 2100 620 2260 620 2600', 4)
            + ai('gemini', 556, 214, 84) + plane(560, 610, 1, -8) + dashes('M548 640 C470 700 420 650 460 610 C500 570 520 660 400 700') + ai('deepseek', 176, 768, 128, -4)
            + ai('claudecode', 128, 1415, 112, 1) + pose('study', 690, 1560, 0.56) + bow(230, 1660, 0.8, -6) + cards(640, 1880, 0.9) + pose('fish', 60, 2031, 0.62) + curl(440, 2030, 0.9, -6)
            + phone(190, 2290, 0.85, -7) + ai('chatgpt', 440, 2420, 124) + star(700, 2170) + grid(60, 2500, 5, 3),
    },
};
// Black outlines stay, everything else turns white; a black area gets an outline instead
const outline = (svg) => svg.replace(/<g class="print".*?<\/g>/gs, '').replace(/<[a-z]+ [^>]*>/g, (tag) => {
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
