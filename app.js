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
            h_lead: "AI 独立开发者、<wbr>交互设计师、<wbr>UI/UX 设计师。",
            h_open: "开放工作机会",
            h_g_t: "Taylor’s <wbr>选修课指南",
            h_g_p: "泰莱有 152 门选修课，选课前大家都想知道哪门没有期末考。我把大纲全部整理成了一个能查的网站，懒得翻的话也可以直接问 AI。大部分人是用手机看的。",
            h_f_p: "直接让 AI 设计 App，出来的东西常常长得差不多。所以我写了这个 Claude Code 技能，让它先去 Behance 研究三个做得好的作品，再问你喜欢哪种风格，最后在 Figma 里画出整套页面。",
            h_m_t: "带我飞向月球",
            h_m_p: "我们小组在泰莱的课上做的双人游戏，不用手柄，对着摄像头动手就能玩。一个人开火箭去月球再飞回来，另一个人开着 UFO 拦他。没有摄像头的话，用鼠标也行。",
            h_m_play: "直接玩",
            h_c_p: "一间开在街边的玻璃房，临时要开会的时候可以租来用。我把它做成了 3D 原型：外面下着雨，你在手机上订好、付完款，扫一下门口的码，进去就能开会。",
            h_b_pod: "随机气泡",
            h_b_dy: "我的抖音",
            h_b_blog: "学习博客",
            h_e_t: "一起做点什么？",
            h_e_copy: "复制",
            h_e_by: "汪塞",
            h_g_k: "UX 设计、前端，2,464 次访问",
            h_f_k: "AI 设计工具、开源",
            h_m_k: "互动游戏、团队作品",
            h_c_k: "3D 交互原型",
            h_nav_work: "作品",
            h_w_t: "我平时怎么做东西",
            h_w_1: "先听大家在问什么",
            h_w_1p: "做选课指南的时候，大家问的总是同一个问题：这门课有没有考试？所以打开网站，最先看到的就是这个答案，其他信息都排在后面。",
            h_w_2: "动手之前，先看别人怎么做",
            h_w_2p: "AutoFigma 的示例 App，是从 32 个真实作品开始的。最后只留下三个风格差别很大的，我再从里面选方向。",
            h_w_3: "先上线，再一点点改",
            h_w_3p: "选课指南上线第二天，我就把界面重做了一遍。第三天朋友发现 iPhone 上点不开课程，当晚就修好了。代码是我和 Claude Code 一起写的，所以改起来很快。",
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
            h_d_p: "用这个作品集做的小游戏。你会从我的名字上跳下去，一路穿过四个作品，边掉边接东西，最后落在那间玻璃房门口。一局大概一分钟。",
            h_d_k: "3D 小游戏",
            h_s_t: "一个像素",
            h_s_p: "这个作品集的另一个版本，主角是一个像素。一共六章，每一章都要你动手才会往下走，比如按住屏幕、划开门锁，或者把火箭往后拉。",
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
            a_lead: "这是我写的一个 Claude Code 技能。你告诉它想做什么 App，它会先去 Behance 找三个做得好的作品，量清楚，再问你喜欢哪种风格，最后在 Figma 里把所有页面画出来。",
            a_t2: "套用固定模板",
            a_t2b: "做好了！释放你的潜能 🚀",
            a_t3: "那菜谱、记账、旅行的呢？",
            a_t3b: "做好了！做好了！做好了！🚀🚀🚀",
            a_t3c: "怎么全都长一个样？",
            a_t4: "换上这个技能",
            a_avg_t: "套模板做出来的，<wbr>全都长一个样",
            a_t5: "先不急着画。这个 App 给谁用？他们平时卡在哪里？你想要什么感觉？",
            a_t6: "给每周练三次左右的人，他们老是忘记上次举了多重。感觉要平静、专注。",
            a_t7: "好，我先把需要的页面列出来。",
            a_ask_t: "所以我让它<wbr>先问几个问题",
            a_pick_t: "然后去找<wbr>做得好的作品",
            a_mea_t: "好看在哪里，<wbr>可以量出来",
            a_o1: "浅色，柠檬绿",
            a_o2: "深色，蓝色",
            a_o3: "黑白",
            a_t13: "我找到了三种方向，整体想跟哪一种？",
            a_t14: "C",
            a_t15: "纯黑不好看，要鲜明一点，比如青色。",
            a_t16: "换成青色了。不过白字放上去，对比度只有 1.81:1，会看不清。",
            a_t17: "我把字改成接近黑色，对比度到了 10.31:1。",
            a_t18: "你也来选选看：",
            a_cho_t: "选哪种风格，<wbr>你说了算",
            a_pag_t: "定下来以后，<wbr>再画所有页面",
            a_aud_1: "“Push A”写了两遍",
            a_aud_2: "一会儿叫“Sessions”，一会儿叫“Workouts”",
            a_aud_3: "旁边已经有 PR，又写了一遍“Personal record”",
            a_aud_t: "画完以后，<wbr>它自己再用一遍",
            a_aga_t: "同样一句话，<wbr>两种结果",
            a_copy: "复制这两行",
            a_end_t: "想试试的话",
            a_input: "说说你想做什么",
            a_github: "在 GitHub 上查看",
            a_more: "更多项目",
            a_pick_p: "做这个健身 App 时，它在 Behance 上找了 32 个作品，先去掉 5 个不合适的。最受欢迎的 8 个里只有两种风格，没什么可选的，所以它一直看到第 16 名，才挑出 3 个差别明显的。",
            a_mea_p: "它把截图放到网格下面，一格就是一个像素，边距、字号、圆角和颜色都量出来，写进设计规范。每个数字后面都会注明是从哪个作品来的。",
            a_pag_p: "示例里一共有 18 个页面，用的是同一套变量，颜色改一次，所有页面都会跟着变。用户老是忘记上次举了多重，所以开练之前，页面上就写着上次的重量。",
            a_aud_p: "它会把主要的操作从头到尾走一遍，哪里别扭就改哪里。这次最大的问题是字太多，所以“少说几个字”也写进了技能里，下一个 App 会直接照着做。",
            a_aga_p: "左边是套模板的，右边是用这个技能做的，拖一下就能对比。",
            a_end_p: "在 Claude Code 里运行这两行，装好以后告诉它你想做什么 App。另外还需要连上 Figma MCP，以及一个能打开 Behance 的浏览器。",
            a_note: "对话是根据示例项目的记录整理的，有删减。开头那个套模板的技能只是示意，不是真实的产品。这是一个独立项目，与 Apple、Adobe、Behance、Figma、Nielsen Norman Group 没有关联，也没有得到它们的认可。Behance 上的作品归各自的作者所有，技能只研究排版规律和可以测量的数值。",
            p1_back_btn: "返回精选作品",

            // Elective Guider case study
            g_live: "打开网站",
            g_lead: "泰莱有 152 门选修课。选课前大家最想知道的，就是哪门没有期末考，可是答案分散在 152 份大纲里。我把它们整理到一起，做成了一个能查、也能直接问的网站。",
            g_meta: "大纲整理、界面设计和上线都是我做的，代码用 Claude Code 协助完成。2026 年 11 月 10 日上线。",
            g_ask_t: "“这门课有考试吗？”",
            g_ask_p: "选课的时间不长，信息又很分散，大家多半是靠问的：问朋友，问学长学姐，或者在群里问一句。等到下个学期，又有人从头开始问。",
            g_data_t: "先整理 152 份大纲",
            g_data_p: "画界面之前，我先把每门课怎么考核、各占多少分都整理了出来。下面一个方块就是一门课，方块越大，被点开的次数越多。点一个，手机会打开那门课。",
            g_sort_weight: "按考试占比",
            g_sort_field: "按领域",
            g_key_a: "52 门没有考试",
            g_key_b: "17 门只有小测",
            g_key_c: "82 门有期末考",
            g_key_d: "1 门待核实",
            g_s1_t: "先把有考试的筛掉",
            g_s1_p: "打开网站，最上面就是筛选按钮。这台手机是真的可以点的，你可以试试。",
            g_s1_d: "点得最多的是“没有考试”，占了四成。",
            g_s2_t: "看看考试占多少分",
            g_s2_p: "点开一门课会先看到一条占比条，红色的部分就是考试。",
            g_s2_d: "没有考试的课只占三分之一，却占了 68% 的点击。当然，它们在列表里本来就排在前面。",
            g_s3_t: "懒得翻，就直接问 AI",
            g_s3_p: "打一句话，或者发一张选课截图，AI 会照着大纲回答。",
            g_s3_d: "一共收到 527 个问题，大约四分之一提到了考试。",
            g_look_w: "11 月 11 日，上线第二天",
            g_look_t: "第二天，我把界面重做了一遍",
            g_look_p: "第一版什么都有框：筛选有框，课程有框，连每一项作业也有框，最重要的“没有考试”反而不显眼。我数了数，光圆角就有 5 种，所以把能删的都删了，蓝色只留给重点。",
            g_look_d: "那天有 135 次访问，上线当晚是 27 次。",
            g_cmp_a: "第一版",
            g_cmp_b: "一天以后",
            g_bug_w: "11 月 12 日，离选课还有四天",
            g_bug_t: "朋友点开一门课，屏幕灰了",
            g_bug_p: "朋友用 iPhone 打开网站，点了一门课，屏幕变灰，什么都没出来。原来我刚改过的弹窗在 Safari 里高度变成了 0，而我只在 Chrome 里看过。当晚修好以后，我请朋友用同一台手机又试了一次。",
            g_bug_a: "朋友看到的（还原）",
            g_bug_b: "修好以后",
            g_dev_t: "大部分人是用手机看的",
            g_bug_d: "2,464 次访问里，87% 来自手机。还好那个问题是在选课之前发现的。",
            g_com_w: "11 月 14 日",
            g_com_t: "后来加了一个社区",
            g_com_p: "大纲会写考试占多少分，但作业多不多、老师怎么样，只有上过的人才知道。社区的第一版，打开先看到规则和表单。来来回回改了八轮，现在一进来就能看到大家在说什么。",
            g_com_1: "最早：先看到规则和表单",
            g_com_2: "中间：能看到帖子，但很挤",
            g_com_3: "现在：打开就是大家的对话",
            g_com_d: "每根线代表有人打开过一次社区，橙色的长线是留下帖子的那几次。",
            g_mon_w: "11 月 16 日",
            g_mon_t: "选课那天",
            g_mon_p: "选修课开放了两次，分别是 11 月 16 日和 23 日，两次访问量都一下子冲了上去，最多的一天有 565 次。到 12 月 23 日为止，光这两天就占了总访问量的 38%。",
            g_end_t: "看的人多，发帖的人少",
            g_end_p: "社区改到第八轮的时候，还没有一个同学真正用过。后来看数据我才知道，大家大多是来查课的，查完就走了。下次再做新功能，我会先拿个粗糙的版本给几个同学试试，再决定哪些地方值得细改。",
            g_more: "更多项目",
            g_note: "数据来自网站自己的匿名统计，时间是 2026 年 11 月 10 日到 12 月 23 日，可能包含我自己的访问。页面里出现的人名、消息、帖子和 AI 回答都是示例，课程信息是真实的。这是我的个人项目，不是泰莱大学的官方服务。"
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
