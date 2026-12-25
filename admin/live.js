// Who is on the site at this moment: asked every 20 seconds while this page is in front, and passed on to whoever wants to show it.
import { office } from './base.js';

const listeners = new Set();
let rows = [], timer, running = false;
const ask = async () => {
    clearTimeout(timer);
    if (!running) return;
    if (!document.hidden) { try { rows = await office('live'); listeners.forEach((f) => f(rows)); } catch { /* the next time */ } }
    timer = setTimeout(ask, 20000);
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && running) ask(); });
/** live(f): f(rows) now and after every answer, until the element f belongs to is gone (live returns the way to stop). live(null): stop everything */
export const live = (f) => {
    if (!f) { running = false; listeners.clear(); clearTimeout(timer); rows = []; return () => {}; }
    listeners.add(f);
    f(rows);
    if (!running) { running = true; ask(); }
    return () => listeners.delete(f);
};
