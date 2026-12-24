document.addEventListener('DOMContentLoaded', () => {

    // --- Custom cursor: an orange pixel, with a square frame that trails behind it ---
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    const mouse = { x: -100, y: -100, seen: false }; // starts off-screen
    const lerp = (start, end, amount) => (1 - amount) * start + amount * end;

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.seen = true;
        if (cursorDot) {
            cursorDot.style.left = `${mouse.x}px`;
            cursorDot.style.top = `${mouse.y}px`;
        }
    }, { passive: true });

    if (cursorDot && cursorRing) {
        // styles.css only hides the system cursor once this class is set, so the page
        // still has a normal cursor if this script fails to load
        document.documentElement.classList.add('custom-cursor');

        document.addEventListener('mouseleave', () => {
            cursorDot.classList.add('cursor-hidden');
            cursorRing.classList.add('cursor-hidden');
        });
        document.addEventListener('mouseenter', () => {
            cursorDot.classList.remove('cursor-hidden');
            cursorRing.classList.remove('cursor-hidden');
        });

        // The frame follows the pixel with a little lag
        const ringPos = { x: -100, y: -100 };
        const animateCursor = () => {
            ringPos.x = lerp(ringPos.x, mouse.x, 0.18);
            ringPos.y = lerp(ringPos.y, mouse.y, 0.18);
            cursorRing.style.left = `${ringPos.x}px`;
            cursorRing.style.top = `${ringPos.y}px`;
            requestAnimationFrame(animateCursor);
        };
        animateCursor();

        // Grow over anything clickable
        document.querySelectorAll('a, button, .carousel').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorRing.classList.add('active');
                cursorDot.classList.add('active');
            });
            el.addEventListener('mouseleave', () => {
                cursorRing.classList.remove('active');
                cursorDot.classList.remove('active');
            });
        });
    }

    // --- Navbar Scroll Effect ---
    // The home page bar is clear at the top and gains a backdrop once you scroll;
    // project pages ship with the backdrop already on and keep it.
    const navbar = document.querySelector('.navbar');
    if (navbar && !navbar.classList.contains('scrolled')) {
        const updateNavbar = () => navbar.classList.toggle('scrolled', window.scrollY > 50);
        updateNavbar();
        window.addEventListener('scroll', updateNavbar, { passive: true });
    }

    // --- Mobile Navigation Menu ---
    // On small screens the nav links are hidden; the hamburger button drops them down.
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('primaryNav');

    if (navToggle && navLinks) {
        const setMenuOpen = (open) => {
            navLinks.classList.toggle('open', open);
            navToggle.setAttribute('aria-expanded', String(open));
        };

        navToggle.addEventListener('click', () => {
            setMenuOpen(!navLinks.classList.contains('open'));
        });

        // Close after picking a section, tapping outside, pressing Escape,
        // or widening the window back to the desktop layout
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenuOpen(false));
        });
        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
                setMenuOpen(false);
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });
        window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
            if (e.matches) setMenuOpen(false);
        });
    }

    // --- Scroll Reveal Animation (Intersection Observer) ---
    const revealElements = document.querySelectorAll('.reveal');

    // Apple-style fade up relies on detecting when element enters view
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Stop observing once revealed to keep the animation loaded
                // observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // --- Footer Year ---
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // --- Motion settings shared by the background, the parallax and the carousel ---
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smallScreen = window.matchMedia('(max-width: 768px)');
    // Parallax strength: full on desktop, gentler on phones, off when the visitor asks for reduced motion
    const parallaxStrength = () => (reducedMotion.matches ? 0 : (smallScreen.matches ? 0.6 : 1));

    // --- Pixel field: the page background ---
    // Orange pixel-art sparks (little starbursts, crosses and single pixels) cover the whole page in
    // three depth layers. Each layer follows a different share of the scroll, so near sparks slide past
    // faster than far ones. Where a spark sits is worked out from its grid cell alone, so the pattern
    // is the same on every visit and carries on for as long as the page does.
    let field = document.getElementById('pixel-field');
    if (!field && !document.body.classList.contains('story')) {
        // Project pages do not carry the canvas in their markup
        field = document.createElement('canvas');
        field.id = 'pixel-field';
        field.setAttribute('aria-hidden', 'true');
        document.body.prepend(field);
    }

    if (field) {
        const ctx = field.getContext('2d');

        // Sprites, one character per pixel
        const SPRITES = {
            dot: ['#'],
            plus3: [
                '.#.',
                '###',
                '.#.'
            ],
            plus5: [
                '..#..',
                '..#..',
                '#####',
                '..#..',
                '..#..'
            ],
            burst5: [
                '#.#.#',
                '.###.',
                '#####',
                '.###.',
                '#.#.#'
            ],
            spark7: [
                '...#...',
                '.#.#.#.',
                '..###..',
                '#######',
                '..###..',
                '.#.#.#.',
                '...#...'
            ],
            spark9: [
                '....#....',
                '.#..#..#.',
                '..#.#.#..',
                '...###...',
                '#########',
                '...###...',
                '..#.#.#..',
                '.#..#..#.',
                '....#....'
            ],
            spark11: [
                '.....#.....',
                '.#...#...#.',
                '..#..#..#..',
                '...#.#.#...',
                '....###....',
                '###########',
                '....###....',
                '...#.#.#...',
                '..#..#..#..',
                '.#...#...#.',
                '.....#.....'
            ]
        };
        const sprite = (name) => {
            const rows = SPRITES[name];
            const pixels = [];
            rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') pixels.push([x, y]); }));
            return { size: rows.length, pixels };
        };

        // Far to near. px: size of one sprite pixel; cell: grid spacing; speed: share of the scroll the
        // layer follows; fill: how many cells hold a spark; alpha: brightness
        const LAYERS = [
            { px: 2, cell: 46, speed: 0.08, fill: 0.62, alpha: 0.34, sprites: ['dot', 'dot', 'dot', 'plus3'] },
            { px: 3, cell: 104, speed: 0.24, fill: 0.48, alpha: 0.5, sprites: ['plus3', 'burst5', 'plus5', 'dot', 'spark7'] },
            { px: 4, cell: 230, speed: 0.5, fill: 0.4, alpha: 0.85, sprites: ['spark9', 'spark7', 'spark11', 'burst5'] }
        ].map(layer => ({ ...layer, sprites: layer.sprites.map(sprite) }));
        const COLORS = ['#ff6a2b', '#d97757', '#ff8f4d'];
        const GLOW_RADIUS = 170; // sparks light up within this distance of the pointer

        // Repeatable pseudo-random number in [0, 1) for a grid cell
        const hash = (x, y, salt) => {
            let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(salt, 362437);
            h = Math.imul(h ^ (h >>> 13), 1274126177);
            return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
        };

        let viewW = 0;
        let viewH = 0;
        let shownScroll = window.scrollY; // eased copy of the scroll position
        let lastDrawn = -1;
        let lastTwinkle = 0;
        let pointerMoved = false;

        const resizeField = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            viewW = field.clientWidth;
            viewH = field.clientHeight;
            field.width = Math.round(viewW * dpr);
            field.height = Math.round(viewH * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            lastDrawn = -1;
        };

        const drawField = (time) => {
            const strength = parallaxStrength();
            ctx.clearRect(0, 0, viewW, viewH);

            LAYERS.forEach((layer, li) => {
                const { px, cell } = layer;
                const offset = Math.round(shownScroll * layer.speed * strength);
                const firstRow = Math.floor(offset / cell) - 1;
                const rows = Math.ceil(viewH / cell) + 2;
                const cols = Math.ceil(viewW / cell) + 1;

                for (let r = 0; r < rows; r++) {
                    const row = firstRow + r;
                    for (let col = -1; col < cols; col++) {
                        if (hash(col, row, li) > layer.fill) continue;
                        const sp = layer.sprites[Math.floor(hash(col, row, li + 11) * layer.sprites.length)];
                        // Nudge the spark inside its cell, staying on the layer's pixel grid
                        const room = Math.max(1, Math.floor(cell / px) - sp.size);
                        const x = col * cell + Math.floor(hash(col, row, li + 23) * room) * px;
                        const y = row * cell + Math.floor(hash(col, row, li + 37) * room) * px - offset;
                        const half = (sp.size * px) / 2;
                        if (y > viewH || y + half * 2 < 0) continue;

                        // Twinkle in three steps rather than a smooth fade, to keep the pixel-art feel
                        const phase = hash(col, row, li + 53);
                        const wave = strength === 0 ? 1 : Math.sin(time * (0.5 + phase) + phase * 40);
                        let alpha = layer.alpha * (wave > 0.3 ? 1 : wave > -0.4 ? 0.7 : 0.4);

                        if (mouse.seen) {
                            const near = 1 - Math.hypot(mouse.x - (x + half), mouse.y - (y + half)) / GLOW_RADIUS;
                            if (near > 0) alpha += near * 0.6;
                        }

                        ctx.globalAlpha = Math.min(1, alpha);
                        ctx.fillStyle = COLORS[Math.floor(hash(col, row, li + 71) * COLORS.length)];
                        for (const [sx, sy] of sp.pixels) ctx.fillRect(x + sx * px, y + sy * px, px, px);
                    }
                }
            });
            ctx.globalAlpha = 1;
        };

        const tickField = (now) => {
            // Ease towards the real scroll position so the layers glide instead of jumping
            const target = window.scrollY;
            shownScroll = Math.abs(target - shownScroll) < 0.5 ? target : lerp(shownScroll, target, 0.14);

            const twinkleDue = !reducedMotion.matches && now - lastTwinkle > 110;
            if (shownScroll !== lastDrawn || twinkleDue || pointerMoved) {
                if (twinkleDue) lastTwinkle = now;
                lastDrawn = shownScroll;
                pointerMoved = false;
                drawField(now / 1000);
            }
            requestAnimationFrame(tickField);
        };

        resizeField();
        requestAnimationFrame(tickField);
        window.addEventListener('resize', resizeField);
        window.addEventListener('mousemove', () => { pointerMoved = true; }, { passive: true });
        [reducedMotion, smallScreen].forEach(query => query.addEventListener('change', () => { lastDrawn = -1; }));
    }

    // --- Scroll progress bar ---
    const progressBar = document.getElementById('scrollProgress');
    if (progressBar) {
        const updateProgress = () => {
            const range = document.documentElement.scrollHeight - window.innerHeight;
            const done = range > 0 ? Math.min(1, Math.max(0, window.scrollY) / range) : 0;
            progressBar.style.setProperty('--progress', done.toFixed(4));
        };
        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);
    }

    // --- Navigation: mark the link of the section on screen ---
    const sectionLinks = new Map();
    document.querySelectorAll('.nav-link[href^="#"]').forEach(link => {
        const section = document.getElementById(link.getAttribute('href').slice(1));
        if (section) sectionLinks.set(section, link);
    });
    if (sectionLinks.size) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                sectionLinks.forEach(link => link.classList.remove('active'));
                sectionLinks.get(entry.target).classList.add('active');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sectionLinks.forEach((link, section) => sectionObserver.observe(section));
        // Above the first section (in the hero) no link is marked
        const hero = document.getElementById('hero');
        if (hero) {
            new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) sectionLinks.forEach(link => link.classList.remove('active'));
            }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
        }
    }

    // --- Interactive Click Effects ---
    const attachClickEffect = (selector, activeClass, duration) => {
        document.querySelectorAll(selector).forEach(el => {
            el.addEventListener('click', function (e) {
                // Remove class if it exists to allow re-triggering
                this.classList.remove(activeClass);
                // Trigger reflow
                void this.offsetWidth;
                this.classList.add(activeClass);
                setTimeout(() => {
                    this.classList.remove(activeClass);
                }, duration);
            });
        });
    };

    attachClickEffect('.effect-pop', 'pop-active', 150);
    attachClickEffect('.effect-spin-click', 'spin-active', 500);
    attachClickEffect('.effect-slide', 'slide-active', 200);
    attachClickEffect('.effect-bounce', 'bounce-active', 200);

    // Special Ripple Effect
    document.querySelectorAll('.effect-ripple').forEach(btn => {
        btn.addEventListener('click', function (e) {
            let x = e.clientX - e.target.getBoundingClientRect().left;
            let y = e.clientY - e.target.getBoundingClientRect().top;

            let ripples = document.createElement('span');
            ripples.className = 'ripple-element';
            ripples.style.left = x + 'px';
            ripples.style.top = y + 'px';

            const size = Math.max(this.clientWidth, this.clientHeight);
            ripples.style.width = size + 'px';
            ripples.style.height = size + 'px';
            ripples.style.transform = `translate(-50%, -50%) scale(0)`;

            this.appendChild(ripples);

            setTimeout(() => {
                ripples.remove();
            }, 600);
        });
    });

    // --- Project pages opened from story mode lead back to the chapter they came from ---
    const backLink = document.querySelector('.btn-back');
    if (backLink && new URLSearchParams(location.search).get('from') === 'story') {
        backLink.href = `story.html#${backLink.dataset.chapter}`;
        const label = backLink.querySelector('[data-i18n]');
        label.dataset.i18n = 's_back';
        label.textContent = 'Back to the story';
    }

    // --- Language Switcher ---
    // English lives in the HTML itself. Each element's original markup is remembered on load,
    // so switching back to English restores exactly what the page shipped with (icons included).
    const translations = {
        zh: {
            // Home page
            logo: "汪塞<span class='accent'>.</span>",
            nav_about: "关于我",
            nav_projects: "项目展示",
            nav_blog: "博客",
            nav_contact: "联系我",
            hero_status: "开放工作机会",
            hero_greeting: "你好，我是",
            hero_name: "汪塞",
            hero_role: "创意开发者与设计师",
            hero_desc: "我致力于用代码与对细节的热情，构建具有交互性且兼具美感的数字体验。",
            hero_btn_work: "查看作品",
            about_title: "关于我",
            about_p1: "我是一名充满热情的开发者，专注于构建现代化的网络应用。我致力于创造不仅性能优异且视觉效果出众的网页体验。",
            about_p2: "带着对设计敏锐的眼光和对代码的热爱，我将美学与功能完美结合。欢迎来到我的数字简历。",
            skill_1: "JavaScript (ES6+)",
            skill_2: "HTML5 & UI/UX设计",
            skill_3: "原生 CSS 样式设计",
            skill_4: "交互式动画",
            projects_title: "精选作品",
            projects_hint: "滚动、拖动或点击箭头切换",
            project_view: "查看项目",
            hero_scroll: "向下滚动",
            project_4_title: "Taylor’s 选修课指南",
            project_4_desc: "把 152 份课程大纲做成一个能搜索的选课网站：按考试筛选、问 AI、听同学经验。完整 UX 案例。",
            project_1_title: "带我飞向月球 (ISD 60504)",
            project_1_desc: "基于 p5.js 和 ml5.js 开发的双人互动基于手势追踪的游戏。",
            project_2_title: "ChoraNomad - 3D 房间原型",
            project_2_desc: "用 Three.js 制作的雨夜街边玻璃共享工作间原型：预约、付款、扫码进门，并在 3D 空间里体验线上会议。",
            project_3_title: "AutoFigma-AppDesign（Figma 自动设计）",
            project_3_desc: "一个 Claude Code 技能：参考真实的 Behance 作品，在 Figma 里设计整个 iOS App，并避免“AI 味”。",
            bento_badge: "学习博客",
            bento_title: "我的学术进展",
            bento_desc: "深入了解我在泰莱大学（Taylor's University）期间的反思、项目文档以及创意发展过程。",
            bento_link: '阅读博客 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
            contact_title: "保持联系",
            contact_desc: "点击下方的按钮直接通过邮件与我联系。我会尽快回复您！",
            contact_submit: "邮件联系我",
            contact_copy: "复制邮箱地址",
            footer_text: "汪塞. 倾心打造.",

            // Story mode (story.html)
            hero_story: "玩一遍故事版",
            hero_story_note: "六个小章节，主角是一个像素",
            s_home: "作品集",
            s_back: "回到故事",
            s5_home: "回到作品集",
            s_index: "目录",
            s_case: "查看完整案例",
            s0_title: "这是一个像素。",
            s0_prompt: "按住屏幕，叫醒它",
            s0_done: "现在，有几千个了。",
            s1_title: "每个屏幕，一开始都是噪点。",
            s1_text: "设计，就是让每一块回到它该在的位置。",
            s1_prompt: "划过像素，把它们归位",
            s1_done: "你好，我是汪塞。",
            s2_title: "如果你的手，就是手柄呢？",
            s2_text: "一个人飞向月球，另一个人负责拦住他。",
            s2_prompt: "把火箭往后拉，瞄准，松手",
            s2_done: "带我飞向月球",
            s2_desc: "一款在空中玩的双人游戏：摄像头追踪你们的手，不需要手柄。与团队为 ISD 60504 课程制作，使用 p5.js 和 ml5.js。",
            s2_play: "玩一局",
            s3_title: "下雨了，五分钟后你有个会。",
            s3_text: "街角正好有一间玻璃房。",
            s3_prompt: "滑动，打开门锁",
            s3_done: "ChoraNomad",
            s3_desc: "一间可以在 3D 里走进去的街边工作间：预约、付款、扫码，躲开雨，准时上线开会。用 Three.js 制作。",
            s3_open: "进入房间",
            s4_title: "让 AI 设计一个 App，你会得到所有 App 的平均值。",
            s4_text: "所以我教它，先去研究真正的作品。",
            s4_prompt: "选三个你喜欢的参考",
            s4_done: "AutoFigma-AppDesign",
            s4_desc: "一个 Claude Code 技能：先研究三个真实的 Behance 作品，让你做选择，再在 Figma 里设计整个 iOS App。每个数值都有出处。",
            s5_title: "其实，你一直是那个用户。",
            s5_text: "这是你的旅程图，由你刚才的操作画成，没有离开过你的浏览器。",
            s5_ask: "下一个作品，一起做吗？",
            s5_again: "再来一次",
            n_about: "关于我",
            n_contact: "联系我",
            n_douyin: "抖音",
            n_podcast: "播客",
            n_note: "从这里进入，会直接看到结果，不用解谜。",

            // Project 1 page
            // Fly Me To The Moon page
            f_play: "打开游戏",
            f_title: "带我<wbr>飞向月球",
            f_lead: "一个没有手柄的双人游戏。摄像头看着你的手，火箭跟着你走。",
            f_meta: "泰莱大学 ISD 60504 课程的小组项目。创意开发与 UI/UX 设计，使用 p5.js 和 ml5.js。",
            f_steer_t: "手腕<wbr>就是摇杆",
            f_steer_p: "手在哪边，火箭就朝哪边。张开手指加速，捏住就滑行。",
            f_steer_try: "在星空里移动，控制方向。按住就是捏住手指。",
            f_hits_t: "每挨一下，<wbr>就慢一点",
            f_hits_p: "火箭后面的光，就是它的最高速度。第一版最慢会掉到一成，现在不会低于一半，受了伤也还能飞回家。",
            f_hits_1: "撞上陨石，掉 15 点血",
            f_hits_2: "被激光打中，掉 10 点血",
            f_hits_3: "能量球在旁边爆炸，掉 30 点血",
            f_ufo_t: "另一个玩家，<wbr>专门来拦你",
            f_ufo_p: "UFO 只能上下移动。捏手指开火，然后要等四秒。最狠的一招不是打火箭，而是打它旁边的能量球。",
            f_ufo_try: "换你来：点一下，UFO 就飞过去开火。",
            f_orb_t: "两颗能量球，<wbr>就满了",
            f_orb_p: "每颗 50%。血量掉光，就要从零开始。",
            f_lap_t: "绕月球一圈，<wbr>血量回满",
            f_lap_p: "然后整个画面掉头，往反方向飞回家。",
            f_made_t: "大部分，<wbr>是一天之内做出来的",
            f_made_p: "每个火花是一次代码提交。小组一共 32 次，其中 18 次在 3 月 13 日：双人控制、音效、月球、速度和能量。",
            f_made_sr: "2026 年每天的提交次数：2 月 27 日 1 次，3 月 6 日 2 次，3 月 13 日 18 次，3 月 15 日 11 次。",
            f_end_t: "满载能量，<wbr>回到地球",
            f_end_p: "任务成功。只要能量不到 100%，飞回来也算失败。",
            f_more: "更多项目",
            f_end_n: "需要摄像头，最好再找一个人一起玩。",
            p1_back_btn: "返回精选作品",
            p1_overview_title: "1. 项目背景",
            p1_role_label: "角色",
            p1_stack_label: "技术栈",
            p1_footer_text: "汪塞. 精心打造.",
            p3_subtitle: "只要描述你想要的 App：它会研究三个真实的 Behance 案例，写出每个数值都有出处的设计规范，再在 Figma 里画出每一个页面。",
            p3_overview_desc: "如果只对 AI 说“设计一个健身 App”，得到的往往是训练数据的平均值：卡片套卡片、每个区块都有描边和阴影、紫蓝渐变、空洞的文案。<strong>figma-app-design-builder</strong> 反过来做：先向真实作品学习，把每个风格选择交给使用者决定，最后严格按约定的规则来设计。",
            p3_role_value: "作者：构思、技能设计与示例演练",
            p3_license_label: "许可证",
            p3_license_value: "MIT，开源",
            p3_flow_title: "2. 工作流程",
            p3_step0_title: "0 · 需求简述：",
            p3_step0_desc: "询问 App 的目标用户、必备功能和气质，起草页面地图并与你确认。",
            p3_step1_title: "1 · 在 Behance 选 3 个：",
            p3_step1_desc: "从“最受赞赏”“最多浏览”“最多讨论”三个榜单取前列作品，按热度打分，选出三个风格明显不同的。",
            p3_step2_title: "2 · 提取数值：",
            p3_step2_desc: "作品自带风格指南就直接采用；其余部分在“一格等于一个设计像素”的网格上实测。",
            p3_step3_title: "3 · DESIGN.md：",
            p3_step3_desc: "把三个作品逐项并排对比，每个数值都标明来源。",
            p3_step4_title: "4 · 你来选择：",
            p3_step4_desc: "2–3 轮选择题，每个选项都写明具体数值和出处。",
            p3_step5_title: "5 · Figma 页面：",
            p3_step5_desc: "先建立变量、文字样式和组件，再逐页绘制，并按 Apple HIG 与尼尔森十大可用性原则检查。",
            p3_step6_title: "6 · 走查审计：",
            p3_step6_desc: "把每个主要任务从头走到尾，报告单个页面看不出来的问题。",
            p3_feat_title: "3. 核心特性",
            p3_feat1_title: "每个结论都有出处：",
            p3_feat1_desc: "每个数值和判断都带标签：Behance 作品、实测、作者的风格指南、Apple HIG、尼尔森原则、使用者的选择，或者坦白标注的“AI 建议”。",
            p3_feat2_title: "三个辅助脚本：",
            p3_feat2_desc: "<code>rank_candidates.py</code> 给候选作品打分，<code>grid_extract.py</code> 按“一格一像素”测量页面，<code>contrast.py</code> 按 HIG 阈值检查 WCAG 对比度。",
            p3_feat3_title: "反“AI 味”清单：",
            p3_feat3_desc: "列出视觉、结构、文案、数据四类常见症状，以及优秀设计的替代做法；既是设计时的约束，也是审查清单。",
            p3_grid_caption: "grid_extract.py：对一个示例页面做网格总览与放大。",
            p3_install_title: "4. 安装与使用",
            p3_install_desc: "作为 Claude Code 插件安装，重启后直接描述你想要的 App 即可。需要 Claude Code、Figma MCP 服务器，以及用来读取 Behance 的浏览器工具。",
            p3_example_title: "5. 示例：Repwise",
            p3_example_desc: "仓库里附有 Repwise（一款演示用的力量训练记录 App）的完整演练：从 32 个候选中选出 3 个 Behance 参考、带出处的 DESIGN.md、18 个高保真 Figma 页面（含深色版本），以及修复了 8 个问题的走查审计。",
            p3_screens_caption: "示例 App 的关键页面（浅色模式）。",
            p3_dark_caption: "同样的页面（深色模式）。",
            p3_disclaimer: "独立项目，与 Apple、Adobe、Behance、Figma、Nielsen Norman Group 无关联，也未获其背书。Behance 作品归作者所有，本技能只研究版式规律和可测量的数值。",
            p3_github_btn: "在 GitHub 查看",

            // Elective Guider case study
            g_live: "打开网站",
            g_lead: "152 门选修课，每个人最先问的都是同一句话。",
            g_meta: "调研、UX 与 UI 设计，用 Claude Code 协助开发。2026 年 11 月 10 日上线。",
            g_ask_t: "“有没有考试？”",
            g_ask_p: "选课时间很短，答案却埋在 152 份大纲里，所以每一届都在群里重新问一遍。我想让它变成点一下就知道的事。",
            g_data_t: "先整理大纲，再画界面",
            g_data_p: "每个圆是一门课，圆越大，被打开的次数越多。点一个，手机就会打开它。",
            g_sort_weight: "按考试占比",
            g_sort_field: "按领域",
            g_key_a: "52 门没有考试",
            g_key_b: "17 门只有小测",
            g_key_c: "82 门有期末考",
            g_key_d: "1 门待核实",
            g_s1_t: "点一下",
            g_s1_p: "筛选就在列表上方，在手机上点点看。",
            g_s1_d: "大家最常点的，就是“没有考试”。",
            g_s2_t: "看清占比",
            g_s2_p: "一条占比条，直接看出考试占多少分。",
            g_s2_d: "课程详情一共打开 3,772 次。没有考试的课在列表里也排在最前面。",
            g_s3_t: "或者直接问",
            g_s3_p: "AI 根据大纲回答，也可以直接发选课截图。",
            g_s3_d: "一共 527 个提问，有的同时问几件事。大约四分之一提到考试。",
            g_look_w: "11 月 11 日，上线第一个整天",
            g_look_t: "安静下来，答案才看得见",
            g_look_p: "第一版给所有东西都画了框。我量了一遍自己的页面，把重复的删掉，蓝色只留给重点。",
            g_look_d: "这一天的访问量是 135 次，是上线当晚的 5 倍。",
            g_cmp_a: "第一版",
            g_cmp_b: "改版后",
            g_bug_w: "11 月 12 日，离选课还有四天",
            g_bug_t: "朋友点开一门课，屏幕只是变灰",
            g_bug_p: "新布局我只在 Chrome 里看过，到了 Safari，它的高度变成了 0。当晚修好，也在朋友的 iPhone 上确认过。从那以后，只在 Chrome 里看过，不算测过。",
            g_bug_a: "朋友看到的（还原）",
            g_bug_b: "修好之后",
            g_dev_t: "几乎每个人，都拿着手机",
            g_bug_d: "总访问量 2,464 次，87% 来自手机。只在电脑上好用，几乎等于不好用。",
            g_com_w: "11 月 14 日",
            g_com_t: "改了八轮，只为少挡一点路",
            g_com_p: "大纲写不出一门课上起来是什么感觉，所以我加了社区。第一版打开先看到规则和表单，现在打开就是同学说的话。",
            g_com_1: "先看到表单",
            g_com_2: "看到帖子，但很拥挤",
            g_com_3: "只剩下对话",
            g_com_d: "每根线是一次打开，长的那几根留下了帖子。",
            g_mon_w: "11 月 16 日",
            g_mon_t: "然后，选课的星期一到了",
            g_mon_p: "到 12 月 23 日，总访问量 2,464 次，两个星期一就占了 38%。这样的网站没有第二次机会，大家需要它的那个早上，它就得好用。",
            g_end_t: "大家是来查的，不是来写的",
            g_end_p: "在第一个同学用到社区之前，我已经改了八轮。打磨没能告诉我的事，数据告诉我了。下次，我会先拿一个粗糙的版本给几位同学用，然后安静地看。",
            g_more: "更多项目",
            g_note: "数据来自网站自己的匿名统计，2026 年 11 月 10 日至 12 月 23 日，可能包含我自己的访问。页面里的人名、消息、帖子和 AI 回答是示例，课程信息是真实的。这是学生个人项目，不是泰莱大学的官方服务。"
        }
    };

    const LANG_STORAGE_KEY = 'ws-portfolio-lang';
    const langToggleBtn = document.getElementById('langToggle');
    const i18nElements = document.querySelectorAll('[data-i18n]');
    const originalMarkup = new Map();
    i18nElements.forEach(el => originalMarkup.set(el, el.innerHTML));
    let currentLang = 'en';

    const applyLanguage = (lang) => {
        currentLang = lang;
        i18nElements.forEach(el => {
            const zhText = translations.zh[el.getAttribute('data-i18n')];
            el.innerHTML = (lang === 'zh' && zhText) ? zhText : originalMarkup.get(el);
        });
        document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
        if (langToggleBtn) {
            langToggleBtn.textContent = lang === 'zh' ? '中文 / EN' : 'EN / 中文';
        }
        // home.js splits some of this text into letters and has to redo that
        document.dispatchEvent(new CustomEvent('ws:language', { detail: lang }));
    };

    // Remember the choice across reloads and pages (storage can be blocked, e.g. in private mode)
    const loadSavedLanguage = () => {
        try { return localStorage.getItem(LANG_STORAGE_KEY); } catch (e) { return null; }
    };
    const saveLanguage = (lang) => {
        try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch (e) { /* not critical */ }
    };

    if (loadSavedLanguage() === 'zh') {
        applyLanguage('zh');
    }

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            const nextLang = currentLang === 'en' ? 'zh' : 'en';
            applyLanguage(nextLang);
            saveLanguage(nextLang);
        });
    }

});
