// Home page only: scroll-driven text, the sideways projects section and the pointer extras.
// scene.js draws the planet and the glass; app.js holds what every page shares (navbar, reveal, language).
document.addEventListener('DOMContentLoaded', () => {

    const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (t) => t * t * (3 - 2 * t);
    const $ = (id) => document.getElementById(id);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const roomToPin = window.matchMedia('(min-width: 1025px) and (min-height: 620px)');
    const isZh = () => document.documentElement.lang.startsWith('zh');

    const pointer = window.Orbit.pointer; // toX, toY: where the mouse is

    // ------------------------------------------------------------------ Split text
    // data-split="words" wraps words; "letters" and "rise" also wrap every letter.
    // Chinese has no spaces, so there each character (with any punctuation after it) counts as a word.
    const splitText = (el) => {
        const text = el.textContent.trim();
        const letters = el.dataset.split !== 'words';
        const pieces = text.match(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef][，。！？、；：）]*|[^\s\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+|\s+/g) || [];
        let i = 0;
        el.textContent = '';
        if (letters) el.setAttribute('aria-label', text); // read as one phrase, not letter by letter
        pieces.forEach(piece => {
            if (!piece.trim()) {
                el.append(' ');
                return;
            }
            const word = document.createElement('span');
            word.className = 'word';
            if (letters) {
                word.setAttribute('aria-hidden', 'true');
                [...piece].forEach(ch => {
                    const c = document.createElement('span');
                    c.className = 'char';
                    c.style.setProperty('--i', i++);
                    c.textContent = ch;
                    word.append(c);
                });
            } else {
                word.textContent = piece;
            }
            el.append(word);
        });
    };

    const splitEls = Array.from(document.querySelectorAll('[data-split]'));
    const heroTitle = document.querySelector('.hero-title');
    const lead = document.querySelector('.about-lead');
    const blogTitle = document.querySelector('.blog-link h3');
    let heroChars = [];
    let leadWords = [];
    let blogWords = [];
    const splitAll = () => {
        splitEls.forEach(splitText);
        heroChars = Array.from(heroTitle.querySelectorAll('.char'));
        leadWords = Array.from(lead.querySelectorAll('.word'));
        blogWords = Array.from(blogTitle.querySelectorAll('.word'));
    };
    splitAll();

    const riseObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('is-in'); });
    }, { threshold: 0.4 });
    splitEls.filter(el => el.dataset.split === 'rise').forEach(el => riseObserver.observe(el));

    // ------------------------------------------------------------------ Hero
    const hero = $('hero');
    const heroName = hero.querySelector('.hero-name');

    // The letters of the name drift apart as you leave, and lift near the pointer while you are there
    const updateHero = (y) => {
        if (y > hero.offsetHeight * 1.1) return;
        const progress = clamp(y / hero.offsetHeight);
        const middle = (heroChars.length - 1) / 2;
        const row = pointer.toX > -900 && y < 200 ? heroTitle.getBoundingClientRect() : null;
        heroChars.forEach((c, i) => {
            const x = (i - middle) * progress * 0.3;
            let lift = -Math.abs(i - middle) * progress * 0.12;
            if (row) {
                const dx = pointer.toX - (row.left + c.offsetLeft - heroTitle.offsetLeft + c.offsetWidth / 2);
                const dy = pointer.toY - (row.top + row.height / 2);
                lift -= clamp(1 - Math.hypot(dx, dy * 0.8) / (row.height * 1.2)) * 0.13;
            }
            c.style.translate = `${x.toFixed(3)}em ${lift.toFixed(3)}em`;
        });
        heroName.style.opacity = (1 - clamp((progress - 0.35) / 0.5)).toFixed(3);
    };

    // ------------------------------------------------------------------ About
    const updateLead = (vh) => {
        const r = lead.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
        const reach = p * (leadWords.length + 5);
        leadWords.forEach((w, i) => { w.style.opacity = mix(0.14, 1, clamp((reach - i) / 5)).toFixed(2); });
    };

    // ------------------------------------------------------------------ Skills
    const skillsPane = $('skillsPane');
    const skills = Array.from(document.querySelectorAll('.skill'));
    let hoveredSkill = null;
    const activateSkill = (li) => {
        skillsPane.style.transform = `translateY(${li.offsetTop}px)`;
        if (li.classList.contains('is-active')) return;
        skills.forEach(other => other.classList.toggle('is-active', other === li));
    };
    skills.forEach(li => {
        li.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse') return;
            hoveredSkill = li;
            activateSkill(li);
        });
        li.addEventListener('pointerleave', () => { hoveredSkill = null; });
    });
    const updateSkills = (vh) => {
        if (hoveredSkill) return;
        let best = skills[0];
        let bestDistance = Infinity;
        skills.forEach(li => {
            const r = li.getBoundingClientRect();
            const d = Math.abs(r.top + r.height / 2 - vh * 0.5);
            if (d < bestDistance) {
                bestDistance = d;
                best = li;
            }
        });
        activateSkill(best);
    };

    // ------------------------------------------------------------------ Marquee
    const marquee = $('marquee');
    const strip = marquee.querySelector('.marquee-row');
    const tools = Array.from(strip.children);
    const COPIES = 4; // enough to fill any screen while one set scrolls out of view
    for (let i = 1; i < COPIES; i++) tools.forEach(tool => strip.append(tool.cloneNode(true)));
    let speed = 0;
    let stripX = 0;
    const updateMarquee = (dt, dy, vh) => {
        speed = mix(speed, clamp(dy * 0.7, -50, 50), 0.12);
        const r = marquee.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const set = strip.scrollWidth / COPIES;
        stripX = ((stripX - dt * 0.045 - speed) % set - set) % set; // stay within one set to the left
        strip.style.transform = `translate3d(${stripX.toFixed(1)}px,0,0)`;
    };

    // ------------------------------------------------------------------ Projects
    // Desktop: the stage pins and scrolling moves the projects sideways.
    // Phones, short windows and reduced motion: a strip to swipe.
    // The arrows, dots, keyboard arrows and mouse drag work in both.
    const works = (() => {
        const section = $('projects');
        const carousel = $('projCarousel');
        const track = $('projTrack');
        const prevBtn = $('projPrev');
        const nextBtn = $('projNext');
        const countEl = $('projCount');
        const dotsEl = $('projDots');
        const slides = Array.from(carousel.querySelectorAll('.slide'));
        const last = slides.length - 1;
        const pad = (n) => String(n).padStart(2, '0');
        let pinned = false;
        let current = -1;
        let aim = null; // the project an arrow or dot is heading for, while the page is still moving
        let aimTimer;

        section.style.setProperty('--steps', last);

        const dots = slides.map((slide, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot';
            dot.setAttribute('aria-label', `Project ${i + 1}`);
            dot.addEventListener('click', () => goTo(i));
            dotsEl.appendChild(dot);
            return dot;
        });

        const setCurrent = (i) => {
            if (i === current) return;
            current = i;
            slides.forEach((slide, k) => slide.classList.toggle('is-active', k === i));
            dots.forEach((dot, k) => {
                dot.classList.toggle('is-active', k === i);
                dot.setAttribute('aria-current', k === i ? 'true' : 'false');
            });
            countEl.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
            prevBtn.disabled = i === 0;
            nextBtn.disabled = i === last;
        };

        // Pictures come into focus as they reach the middle, as if a pane of frosted glass were cleared
        const pictures = slides.map(slide => {
            const img = slide.querySelector('.slide-media img');
            img.loading = 'eager'; // needed before the picture itself is on screen
            return { img, blur: -1 };
        });
        const focusPicture = (picture, distance) => {
            const blur = reducedMotion.matches ? 0 : Math.round(clamp((distance - 0.06) * 1.3) * 22);
            if (blur === picture.blur) return;
            picture.blur = blur;
            picture.img.style.filter = blur ? `blur(${blur}px)` : '';
        };

        const stride = () => slides[1].offsetLeft - slides[0].offsetLeft;
        const travel = () => section.offsetHeight - window.innerHeight; // scroll length while pinned

        const update = () => {
            let u; // position in the strip: 0 = first project, 1 = second ...
            if (pinned) {
                const raw = clamp(-section.getBoundingClientRect().top / travel()) * last;
                const i = Math.min(last - 1, Math.floor(raw));
                u = i + smooth(clamp((raw - i - 0.22) / 0.56)); // each project rests before the next slides in
                track.style.transform = `translate3d(${(-u * stride()).toFixed(1)}px,0,0)`;
            } else {
                u = carousel.scrollLeft / stride();
            }
            setCurrent(clamp(Math.round(u), 0, last));
            pictures.forEach((picture, i) => focusPicture(picture, Math.abs(u - i)));
        };

        function goTo(i) {
            const to = clamp(i, 0, last);
            const behavior = reducedMotion.matches ? 'instant' : 'smooth';
            aim = to;
            clearTimeout(aimTimer);
            aimTimer = setTimeout(() => { aim = null; }, 1200);
            if (pinned) {
                window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + (to / last) * travel(), behavior });
            } else {
                carousel.scrollTo({ left: to * stride(), behavior });
            }
        }
        const step = (d) => goTo((aim === null ? current : aim) + d);
        prevBtn.addEventListener('click', () => step(-1));
        nextBtn.addEventListener('click', () => step(1));
        carousel.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            step(e.key === 'ArrowRight' ? 1 : -1);
        });
        // Tabbing to a link in another project brings that project in
        slides.forEach((slide, i) => slide.addEventListener('focusin', (e) => {
            if (pinned && i !== current && e.target.matches(':focus-visible')) goTo(i);
        }));
        carousel.addEventListener('scroll', () => { if (!pinned) update(); }, { passive: true });

        // Drag with the mouse (touch already scrolls by itself)
        const drag = { active: false, moved: false, x: 0, from: 0, slide: 0 };
        carousel.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            Object.assign(drag, { active: true, moved: false, x: e.clientX, from: pinned ? window.scrollY : carousel.scrollLeft, slide: current });
        });
        window.addEventListener('pointermove', (e) => {
            if (!drag.active) return;
            const dx = e.clientX - drag.x;
            if (!drag.moved && Math.abs(dx) > 5) {
                drag.moved = true;
                carousel.classList.add('is-dragging');
            }
            if (!drag.moved) return;
            if (pinned) {
                const top = section.getBoundingClientRect().top + window.scrollY;
                const y = drag.from - dx * (travel() / last / (window.innerWidth * 0.6));
                window.scrollTo({ top: clamp(y, top, top + travel()), behavior: 'instant' });
            } else {
                carousel.scrollLeft = drag.from - dx;
            }
        });
        const endDrag = (e) => {
            if (!drag.active) return;
            drag.active = false;
            if (!drag.moved) return;
            const dx = e.clientX - drag.x;
            // A decisive pull moves one project on; a small one settles back
            const to = dx < -70 ? drag.slide + 1 : dx > 70 ? drag.slide - 1 : drag.slide;
            requestAnimationFrame(() => {
                goTo(to);
                setTimeout(() => carousel.classList.remove('is-dragging'), pinned ? 0 : 500);
            });
            setTimeout(() => { drag.moved = false; }, 0); // after the click that follows a drag
        };
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);
        carousel.addEventListener('click', (e) => {
            if (!drag.moved) return;
            e.preventDefault(); // a drag that ends over a link must not open it
            e.stopPropagation();
        }, true);

        const setMode = () => {
            pinned = roomToPin.matches && !reducedMotion.matches;
            section.classList.toggle('is-pinned', pinned);
            if (pinned) carousel.scrollLeft = 0;
            else track.style.transform = '';
            update();
        };
        setMode();
        return { update, setMode };
    })();

    // ------------------------------------------------------------------ Blog
    // The words of the title slide in from alternate sides and meet as the section reaches the middle.
    // Chinese characters all come from the right, spread out, so they never pass through each other.
    const updateBlog = (vh) => {
        const r = blogTitle.getBoundingClientRect();
        if (r.top > vh + 100 || r.bottom < -100) return;
        const away = 1 - smooth(clamp((vh * 1.02 - r.top) / (vh * 0.5)));
        const zh = isZh();
        blogWords.forEach((w, i) => {
            const from = zh ? (i + 1) * 9 : (i % 2 ? 22 : -22);
            w.style.translate = `${(away * from).toFixed(2)}vw 0`;
        });
    };

    // ------------------------------------------------------------------ Contact
    const MAIL = 'wangsai0325@gmail.com';
    const copyText = $('copyMailText');
    // Three rings run out through space from the button, like a signal being sent
    const sendWave = () => {
        const r = copyText.getBoundingClientRect();
        [0, 260, 520].forEach(wait => setTimeout(() => window.Orbit.ripple(r.left + r.width / 2, r.top + r.height / 2), wait));
    };
    const writeClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            // Older browsers and plain-http previews
            const box = document.createElement('textarea');
            box.value = text;
            box.style.cssText = 'position:fixed;opacity:0';
            document.body.append(box);
            box.select();
            const ok = document.execCommand('copy');
            box.remove();
            return ok;
        }
    };
    let copyTimer;
    let copyLabel = null;
    $('copyMail').addEventListener('click', async () => {
        const ok = await writeClipboard(MAIL);
        if (copyLabel === null) copyLabel = copyText.textContent;
        copyText.textContent = ok ? (isZh() ? '已复制' : 'Copied') : MAIL;
        $('copyStatus').textContent = copyText.textContent;
        if (ok) sendWave();
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
            copyText.textContent = copyLabel;
            copyLabel = null;
            $('copyStatus').textContent = '';
        }, 2200);
    });

    // ------------------------------------------------------------------ Pointer extras
    if (finePointer.matches) {
        // Buttons lean towards the pointer
        document.querySelectorAll('[data-magnet]').forEach(el => {
            el.addEventListener('pointermove', (e) => {
                if (reducedMotion.matches) return;
                const r = el.getBoundingClientRect();
                el.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`;
            });
            el.addEventListener('pointerleave', () => { el.style.translate = ''; });
        });

        // A small glass tag follows the mouse over project pictures and the blog link
        const LABELS = { view: ['View', '查看'], read: ['Read', '阅读'] };
        const tag = $('cursorTag');
        document.querySelectorAll('[data-cursor]').forEach(el => {
            el.addEventListener('pointerenter', (e) => {
                if (e.pointerType !== 'mouse') return;
                tag.textContent = LABELS[el.dataset.cursor][isZh() ? 1 : 0];
                tag.classList.add('is-on');
            });
            el.addEventListener('pointermove', (e) => { tag.style.translate = `${e.clientX + 18}px ${e.clientY + 18}px`; });
            el.addEventListener('pointerleave', () => tag.classList.remove('is-on'));
        });
    }

    // ------------------------------------------------------------------ Runs just before scene.js draws each frame
    let lastY = -1;
    let lastTime = performance.now();
    let refresh = true;
    const tick = (now) => {
        const y = Math.max(0, window.scrollY);
        const vh = window.innerHeight;
        const dt = Math.min(50, now - lastTime);
        const dy = lastY < 0 ? 0 : y - lastY;
        lastTime = now;
        if (dy !== 0 || refresh) {
            if (dy !== 0) hoveredSkill = null;
            works.update();
            updateSkills(vh);
            if (!reducedMotion.matches) {
                updateLead(vh);
                updateBlog(vh);
            }
        }
        if (!reducedMotion.matches) {
            updateHero(y);
            updateMarquee(dt, dy, vh);
        }
        refresh = false;
        lastY = y;
    };

    const relayout = () => { refresh = true; };
    const changeMode = () => {
        // Drop whatever the animations left on the elements, then start again in the new mode
        [...heroChars, ...leadWords, ...blogWords, heroName].forEach(el => {
            el.style.translate = el.style.opacity = '';
        });
        works.setMode();
        window.Orbit.relayout();
        relayout();
    };
    window.addEventListener('resize', relayout);
    roomToPin.addEventListener('change', changeMode);
    reducedMotion.addEventListener('change', changeMode);
    new ResizeObserver(relayout).observe(document.body);
    document.addEventListener('ws:language', () => {
        splitAll();
        copyLabel = null;
        relayout();
    });

    // The pinned stage makes the page longer after the browser has already picked its scroll position,
    // so jump again: to the section in the link, or on back and reload to where the visitor was.
    window.addEventListener('pagehide', () => {
        try { history.replaceState({ ...history.state, scrollY: window.scrollY }, ''); } catch (e) { /* not critical */ }
    });
    window.addEventListener('load', () => {
        window.Orbit.relayout();
        relayout();
        const nav = performance.getEntriesByType('navigation')[0];
        const returning = nav && nav.type !== 'navigate';
        const section = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
        if (returning && history.state && history.state.scrollY !== undefined) {
            const to = history.state.scrollY;
            requestAnimationFrame(() => window.scrollTo({ top: to, behavior: 'instant' }));
        } else if (!returning && section) {
            section.scrollIntoView({ behavior: 'instant' });
        }
    });
    window.Orbit.onFrame(tick);
});
