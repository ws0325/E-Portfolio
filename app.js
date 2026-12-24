// Every page: the language switch, texts that fade in, and the way back into story mode.
document.addEventListener('DOMContentLoaded', () => {

    // --- Texts marked .reveal fade in when they come into view (Elective Guider page) ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // --- Footer year ---
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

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
            h_name: "汪塞",
            h_lead: "我设计界面，也亲手把它写出来。",
            h_open: "开放工作机会",
            h_g_t: "Taylor’s <wbr>选修课指南",
            h_g_p: "152 门选修课，哪门没有期末考？现在一查就知道。",
            h_f_p: "没有固定模板的设计技能：先学真实的好作品，再为你的 App 重新设计。",
            h_m_t: "带我飞向月球",
            h_m_p: "空着手就能玩的游戏：手往哪边，火箭就往哪边飞。",
            h_m_play: "直接玩",
            h_c_p: "雨夜街边的一间玻璃工作室。预约、扫码、推门进去，正好赶上线上会议。",
            h_b_pod: "随机气泡",
            h_b_dy: "我的抖音",
            h_b_blog: "学习博客",
            h_e_t: "一起做点什么？",
            h_e_copy: "复制",
            h_e_by: "汪塞",
            h_g_k: "UX 设计、前端",
            h_f_k: "AI 设计工具、开源",
            h_m_k: "互动游戏、团队作品",
            h_c_k: "3D 交互原型",
            h_nav_work: "作品",
            h_g_1: "次访问",
            h_g_2: "门选修课",
            h_g_3: "来自手机",
            h_f_1: "个真实作品",
            h_f_2: "个留下来细学",
            h_f_3: "个成套页面",
            h_me_t: "我叫汪塞",
            h_me_p: "AI 独立开发者、<wbr>交互设计师、<wbr>UI/UX 设计师。",
            h_w_t: "从一个真问题，<wbr>做到真的能用",
            h_w_1: "先问清楚",
            h_w_1p: "做选课指南之前，大家先问的都是同一句：这门课有没有期末考？所以打开网站，第一眼看到的就是答案。",
            h_w_2: "去看，去比，再选",
            h_w_2p: "做 AutoFigma 的示例时，看了 32 个真实作品，只留下 3 个。风格始终由人来定。",
            h_w_3: "然后亲手做出来",
            h_w_3p: "界面、动效和 3D，最后都写成真正能跑的代码，Claude Code 是我的搭档。这个网站也是这样做的。",
            d_home: "回作品集",
            d_caught: "接住",
            d_sound: "声音 关",
            d_title: "一路<wbr>往下掉",
            d_lead: "从我的名字上跳下去，一路穿过我的四个作品。",
            d_mouse: "移动鼠标，或按方向键控制方向。",
            d_touch: "手指放在屏幕任意位置，拖动控制方向。",
            d_go: "跳！",
            d_without: "这个游戏需要支持 3D 图形（WebGL）的浏览器。四个作品在这里：",
            d_landed: "落地！",
            d_again: "再跳一次",
            h_c_best: "精选",
            h_c_products: "产品",
            h_c_tools: "AI 工具",
            h_c_games: "游戏",
            h_c_media: "内容",
            h_c_about: "关于我",
            h_b_pod_k: "播客",
            h_b_dy_k: "视频",
            h_b_dy_w: "抖音",
            h_b_blog_k: "文章",
            d_title_plain: "一路往下掉",
            h_d_p: "从我的名字上跳下去，一路穿过四个作品。一分钟，鼠标或手指都能玩。",
            h_d_k: "3D 小游戏",
            h_s_t: "一个像素",
            h_s_p: "用一个像素的故事，把这个作品集重新讲一遍。每一章都要你动手。",
            h_s_k: "互动故事",
            h_nav_contact: "联系",
            logo: "汪塞<span class='accent'>.</span>",
            hero_role: "创意开发者与设计师",
            hero_desc: "我致力于用代码与对细节的热情，构建具有交互性且兼具美感的数字体验。",
            project_4_title: "Taylor’s 选修课指南",
            contact_submit: "邮件联系我",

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
            f_lead: "一个空手就能玩的游戏。摄像头看着你的手，火箭跟着你走。",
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
            f_made_t: "从一枚火箭开始",
            f_made_p: "最开始，只有一只手和一枚火箭。后来，我们小组给它加了对手、要抵达的月球和要带回家的能量。最后，整片星空还能投影到真实的墙上。",
            f_end_t: "满载能量，<wbr>回到地球",
            f_end_p: "任务成功。只要能量不到 100%，飞回来也算失败。",
            f_more: "更多项目",
            f_end_n: "没有摄像头，用鼠标或手指也能玩。",
            // AutoFigma page
            a_t1: "帮我设计一个健身 App。",
            a_lead: "没有固定模板的设计技能。它先学真实的好作品，再为你的 App 重新设计一套。概念、技能和示例都由我完成。",
            a_t2: "套用固定模板",
            a_t2b: "做好了！释放你的潜能 🚀",
            a_t3: "那菜谱、记账、旅行呢？",
            a_t3b: "做好了！做好了！做好了！🚀🚀🚀",
            a_t3c: "怎么全都一个样。",
            a_t4: "换上这个技能",
            a_avg_t: "套模板，<wbr>做什么都一个样",
            a_t5: "我不套模板。这个 App 给谁用？他们难在哪里？该是什么感觉？",
            a_t6: "每周练三次的人，总忘了上次举多重。要平静、专注。",
            a_t7: "记下了。先把需要的页面都列出来。",
            a_ask_t: "AutoFigma 没有模板，<wbr>所以先问",
            a_pick_t: "它去学<wbr>真正的好作品",
            a_mea_t: "好在哪里，<wbr>一格一格量出来",
            a_o1: "浅色，柠檬绿",
            a_o2: "深色，蓝色",
            a_o3: "黑白",
            a_t13: "我找到了三种方向，整体风格跟哪个走？",
            a_t14: "C",
            a_t15: "纯黑不好看，要鲜明一点，比如青色。",
            a_t16: "换成青色了。不过白字放上去只有 1.81:1，看不清。",
            a_t17: "改用近黑色的字，对比度 10.31:1。",
            a_t18: "换你来选：",
            a_cho_t: "做决定的，<wbr>始终是人",
            a_pag_t: "然后，<wbr>画出每一页",
            a_aud_1: "“Push A”说了两遍",
            a_aud_2: "“Sessions”和“Workouts”混着用",
            a_aud_3: "“Personal record”和 PR 重复",
            a_aud_t: "画完，<wbr>它再当一次用户",
            a_aga_t: "同一句话，<wbr>两个结果",
            a_copy: "复制这两行",
            a_end_t: "下一句，<wbr>由你来说",
            a_input: "说说你想做什么",
            a_github: "在 GitHub 上查看",
            a_more: "更多项目",
            a_pick_p: "找来 32 个作品，去掉不合适的 5 个。按人气排，前 8 名只有两种风格，所以一直看到第 16 名，留下 3 个明显不同的。",
            a_mea_p: "截图放到网格下，一格就是一个像素。每个数字都写进设计规范，并注明出处。",
            a_pag_p: "18 个页面共用一套变量，颜色改一次，全部跟着变。开练之前，就能看到上次举了多重。",
            a_aud_p: "从第一步走到最后一步，改好了 8 处。“少说几个字”还写回了技能里，下个 App 会直接照做。",
            a_aga_p: "左边是套模板的，右边是先学再画的。",
            a_end_p: "装进 Claude Code，说一句你想做什么。每个新 App，它都会重新去学一遍。另外需要 Figma MCP，和一个能打开 Behance 的浏览器。",
            a_note: "对话整理自示例项目的记录，有删减；开头的模板技能是示意，不是真实产品。独立项目，与 Apple、Adobe、Behance、Figma、Nielsen Norman Group 没有关联，也未获其认可。Behance 上的作品归各自作者所有，技能只研究排版规律和可以测量的数值。",
            p1_back_btn: "返回精选作品",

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
            g_mon_t: "然后，选修课开放了",
            g_mon_p: "选修课开放了两次，访问量也冲高了两次，最多一天 565 次。到 12 月 23 日总访问量 2,464 次，38% 就来自这两天。大家需要它的那个早上，它就得好用。",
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
        // The pages measure their texts again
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
