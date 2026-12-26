// The sign of the site in tabs, bookmarks and on home screens: the head of the figure on orange.
// node design/icon.js writes icon.svg, favicon.ico (16, 32 and 48 px) and apple-touch-icon.png (180 px; the phone rounds the corners itself).
const { head, O } = require('./covers.js'), fs = require('fs');
const svg = (round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="${round}" fill="${O}"/><g transform="translate(50 59) scale(0.64) translate(0 352)" fill="none">${head(-6, 0).replace(/\s*\n\s*/g, '')}</g></svg>\n`;

(async () => {
    const browser = await require('playwright').chromium.launch(), page = await browser.newPage();
    const png = async (size, round) => {
        await page.setViewportSize({ width: size, height: size });
        await page.setContent(`<style>body { margin: 0 } svg { display: block; width: ${size}px; height: ${size}px }</style>${svg(round)}`);
        return page.screenshot({ omitBackground: true });
    };
    const sizes = [16, 32, 48], all = [];
    for (const size of sizes) all.push(await png(size, 24));
    const top = Buffer.alloc(6 + 16 * all.length);
    top.writeUInt16LE(1, 2);
    top.writeUInt16LE(all.length, 4);
    all.reduce((at, data, i) => {
        const o = 6 + 16 * i;
        top.set([sizes[i], sizes[i]], o);
        top.writeUInt16LE(1, o + 4);
        top.writeUInt16LE(32, o + 6);
        top.writeUInt32LE(data.length, o + 8);
        top.writeUInt32LE(at, o + 12);
        return at + data.length;
    }, top.length);
    const to = (name, data) => fs.writeFileSync(`${__dirname}/../${name}`, data);
    to('icon.svg', svg(24));
    to('favicon.ico', Buffer.concat([top, ...all]));
    to('apple-touch-icon.png', await png(180, 0));
    await browser.close();
})();
