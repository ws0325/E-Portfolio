// The site itself, small, inside the back office: as it would look with unsaved changes (works.js), or with the clicks of the visitors on it (page.js).
// It is the real page in a frame. visits.js does not count in frames, and links do not lead away.
import { h, icon } from './base.js';

const choice = (label, list, value, change) => { const el = h('div.ranges.small', { role: 'group', 'aria-label': label }, list.map(([id, name, sign]) => h('button', { 'aria-pressed': String(id === value), onclick: (e) => { el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); change(id); } }, sign && icon(sign, 18), name))); return el; };

const SIZES = { phone: [390, 760], computer: [1280, 800] };
export const siteView = (path, { ready, at, size = 'phone', over } = {}) => {
    try { sessionStorage.wsSeen = 1; sessionStorage.wsBuilt = 1; } catch { /* then the opening is shown */ }
    const frame = h('iframe', { title: '网站', src: path }), box = h('div.site', frame, over);
    let lang = 'zh';
    const speak = () => frame.contentWindow.wsLanguage?.(lang);
    const pick = h('div.choices', choice('手机还是电脑', [['phone', '手机', 'phone'], ['computer', '电脑', 'computer']], size, (id) => { size = id; fit(); }), choice('语言', [['zh', '中文'], ['en', '英文']], lang, (id) => { lang = id; speak(); }));
    const fit = () => {
        const wide = el.clientWidth;
        if (!wide) return;
        const [w, high] = SIZES[size], k = Math.min(size === 'phone' ? 400 : 9999, wide) / w;
        Object.assign(frame.style, { width: `${w}px`, height: `${high}px`, transform: `scale(${k})` });
        Object.assign(box.style, { width: `${w * k}px`, height: `${high * k}px` });
        el.dispatchEvent(new Event('fit'));
    };
    const el = h('div.site-view', pick, box);
    const watch = new ResizeObserver(() => requestAnimationFrame(fit));
    watch.observe(el);
    frame.addEventListener('load', () => {
        const { contentDocument: doc, contentWindow: win } = frame;
        if (!doc) return;
        doc.addEventListener('click', (e) => { if (e.target.closest?.('a[href]:not([href^="#"])')) e.preventDefault(); }, true);
        speak();
        ready?.(win);
        if (at) setTimeout(() => { const y = doc.querySelector(at)?.getBoundingClientRect().top; if (y) win.scrollTo({ top: win.scrollY + y - 8, behavior: 'instant' }); }, 60);
    });
    return { el, box, frame, end: () => watch.disconnect(), scale: () => box.clientWidth / SIZES[size][0] };
};
