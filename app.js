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
            h_g_p: "选课最怕选完才发现考试占了一半的分。我把泰莱 152 门选修课的大纲整理到了一起，哪门有考试、占多少，选之前就能查到，也可以直接问 AI。",
            h_f_p: "用固定模板的设计技能，做什么 App 都长一个样。这个 Claude Code 技能没有模板，每次都先去研究三个真实的好作品，让你挑方向，再到 Figma 里画出整套页面。",
            h_m_t: "带我飞向月球",
            h_m_p: "我们小组在泰莱的课上做的双人游戏，不用手柄，对着摄像头动手就能玩。一个人开火箭去月球再飞回来，另一个人开着 UFO 拦他。没有摄像头的话，用鼠标也行。",
            h_m_play: "直接玩",
            h_c_p: "人在外面，马上要开视频会议，却找不到一个安静的地方。ChoraNomad 是开在街边的共享玻璃房，用手机就能订。在这个 3D 原型里，你可以付款、扫门口的码进去，听着外面的雨把会开完。",
            h_b_pod: "随机气泡",
            h_b_dy: "我的抖音",
            h_b_blog: "学习博客",
            h_e_t: "一起做点什么？",
            h_e_p: "有工作机会，想找人一起做个东西，或者用我的作品时哪里不顺手，都可以写信给我。",
            h_e_copy: "复制",
            h_e_by: "汪塞",
            h_g_k: "UX 设计、前端，2,464 次访问",
            h_f_k: "AI 设计工具、开源",
            h_m_k: "互动游戏、团队作品",
            h_c_k: "3D 交互原型",
            h_nav_work: "作品",
            h_w_t: "我做设计，也写代码",
            h_w_p: "一个想法，从草图到能打开来用，我习惯自己走完。画界面的时候，我就知道哪里不好做；写代码的时候，也知道哪些细节不能省。",
            h_w_1: "先听大家反复在问什么",
            h_w_1p: "同一个问题听到第三遍，我就知道它的答案该放在最先看到的地方，其他的都可以往后排。",
            h_w_2: "动笔之前先多看",
            h_w_2p: "先看很多别人的作品，看到能说出大家都在怎么做，再决定我要在哪里不一样。",
            h_w_3: "早点做成能点的",
            h_w_3p: "静态的图看着都挺好，点起来才知道哪里别扭。所以我会早点把它做出来，自己用，也给朋友用，哪里不顺就改哪里。写代码有 Claude Code 帮忙。",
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
            a_lead: "让 AI 设计一个 App，拿到的常常是卡片套卡片、紫蓝渐变，再加一句“释放你的潜能”。所以我写了这个 Claude Code 技能。它没有固定模板，每次都先去研究三个真实的好作品，让你挑方向，再到 Figma 里画出整套页面。",
            a_t2: "套用固定模板",
            a_t2b: "做好了！释放你的潜能 🚀",
            a_t3: "那菜谱、记账、旅行的呢？",
            a_t3b: "做好了！做好了！做好了！🚀🚀🚀",
            a_t3c: "这不都是同一个 App 吗？",
            a_t4: "换上这个技能",
            a_avg_t: "换了八个主题，<wbr>还是同一个 App",
            a_t5: "先不画。这个 App 给谁用？他们现在卡在哪里？你想要什么感觉？",
            a_t6: "给每周去健身房三次左右的人。他们老是想不起上次举了多重，只能靠猜。要冷静、专注一点，不要荧光色。",
            a_t7: "那就先解决这件事。我把需要的页面列出来，你看过了我再往下做。",
            a_ask_t: "画之前，<wbr>先问清楚给谁用",
            a_pick_t: "最热门的那几个，<wbr>其实都差不多",
            a_mea_t: "“看着舒服”<wbr>是画不出来的",
            a_o1: "浅色，柠檬绿",
            a_o2: "深色，蓝色",
            a_o3: "黑白",
            a_t13: "我找到三种方向，整体想跟哪一种？",
            a_t14: "C",
            a_t15: "纯黑有点闷，想鲜明一点，比如青色。",
            a_t16: "换成青色了。不过白字放上去，对比度只有 1.81:1，会看不清。",
            a_t17: "所以我把字改成了接近黑色，现在是 10.31:1。",
            a_t18: "你也可以换换看：",
            a_cho_t: "风格你来挑，<wbr>有问题它会提醒",
            a_pag_t: "上次举了多重，<wbr>不用再猜了",
            a_aud_1: "“Push A”写了两遍",
            a_aud_2: "一会儿叫“Sessions”，一会儿叫“Workouts”",
            a_aud_3: "旁边已经有 PR，又写了一遍“Personal record”",
            a_aud_t: "一页页看都没问题，<wbr>连着用才发现毛病",
            a_aga_t: "它们都是从<wbr>同一句话开始的",
            a_copy: "复制这两行",
            a_end_t: "你想做什么 App？",
            a_input: "说说你想做什么",
            a_github: "在 GitHub 上查看",
            a_more: "更多项目",
            a_pick_p: "它在 Behance 上找到 32 个健身 App，先去掉 5 个量不了的，或者根本不是 App 的。剩下最热门的 8 个只有两种风格，从里面挑三个等于没得选。所以它一直看到第 16 名，留下了三个真正不一样的。",
            a_mea_p: "所以它把截图放到网格下面，一格就是一个像素，把边距、字号和圆角都量成数字。每个数字后面都写着来自哪个作品，读不到的就写“未读取”，不然 AI 很容易自己编一个。",
            a_pag_p: "这是一开始就说好要解决的事，所以训练开始前和每一组旁边，都写着上次的重量。18 个页面共用一套变量，数字也对得上：首页的 12,450 公斤，加上今天练的 4,943 公斤，到了进步页就是 17,393 公斤。",
            a_aud_p: "所以画完以后，它会像第一次用的人那样，把主要的操作从头走到尾。这次一共改了 8 处，最大的问题是啰嗦。“少说几个字”后来也写进了技能里，下一个 App 一开始就会照着做。",
            a_aga_p: "“帮我设计一个健身 App。”左边直接套了模板，右边先问了给谁用，再去看别人做得好的。拖一下，对比看看。",
            a_end_p: "在 Claude Code 里运行这两行，然后告诉它。它需要连上 Figma，还要一个能打开 Behance 的浏览器。画出来的是一个好的开始，上线之前还是要有人检查一遍。",
            a_note: "对话是根据示例项目的记录整理的，有删减。开头那个套模板的技能只是示意，不是真实的产品。这是一个独立项目，与 Apple、Adobe、Behance、Figma、Nielsen Norman Group 没有关联，也没有得到它们的认可。Behance 上的作品归各自的作者所有，技能只研究排版规律和可以测量的数值。",
            p1_back_btn: "返回精选作品",

            // Elective Guider case study
            g_live: "打开网站",
            g_lead: "选课最怕的，是选完才发现考试占了一半的分。泰莱有 152 门选修课，考不考试、占多少，都写在各自的大纲里。我把它们整理到了一起，选之前就能查清楚。",
            g_meta: "大纲整理、界面设计和前端都是我做的，写代码时有 Claude Code 帮忙。2026 年 11 月 10 日上线。",
            g_ask_t: "“这门课有考试吗？”",
            g_ask_p: "这个问题以前没有地方可以直接查。答案散在大纲、学校通知、群聊和学长学姐的经验里，选课时间又很短，所以每一届都要重新问一遍，也重新踩一遍坑。",
            g_data_t: "没有期末考，<wbr>不等于不用考试",
            g_data_p: "152 门课里，有 17 门没有期末考，平时却有小测。只写“没有期末”还是会让人踩坑，所以我把它们单独分成一类。<span class=aside>还有一门怎么都查不到考核方式，我就标成待核实，没有去猜。</span>圆点越大，那门课被点开的次数越多。",
            g_sort_weight: "按考试占比",
            g_sort_field: "按领域",
            g_key_a: "52 门没有考试",
            g_key_b: "17 门只有小测",
            g_key_c: "82 门有期末考",
            g_key_d: "1 门待核实",
            g_s1_t: "最想知道的，<wbr>放在最前面",
            g_s1_p: "想找没有考试的课，不应该一门一门去翻。所以筛选放在最上面，点一下就只剩那 52 门。这台手机真的能点，试试看。",
            g_s1_d: "筛选被点了 1,409 次，四成点的都是“没有考试”。",
            g_s2_t: "考试占多少，<wbr>不用自己加",
            g_s2_p: "大纲里，期中、小测和期末是分开写的，想知道考试到底占多少，得自己一项一项加。现在点开一门课，最上面就是一条占比条，红色的部分是考试。",
            g_s2_d: "没有考试的课只占三分之一，却拿走 68% 的点击。当然，它们本来就排在最前面。",
            g_s3_t: "说不出课名，<wbr>也可以问",
            g_s3_p: "有时候心里只有一个条件，比如“想选写作类的，但是不要考试”，筛选帮不上忙。所以我加了 AI，打一句话，或者发一张选课截图，它会去翻大纲。它也会答错，所以下面一直写着以学校的大纲为准。",
            g_s3_d: "一共 527 个问题，有的一次问好几件事。四分之一提到考试，更多人想知道一门课到底学什么。",
            g_look_w: "11 月 11 日，上线第二天",
            g_look_t: "答案都在，<wbr>就是看不见",
            g_look_p: "第一版什么都加了框，筛选有框，课程有框，连每一项作业也有框。蓝色又用得到处都是，结果最该看到的“没有考试”反而不显眼。我拿自己另一个项目 AutoFigma 的方法查了一遍，光圆角就有 5 种，字重有 4 种。",
            g_look_d: "后来都只留下两种，蓝色也只用在关键的地方。",
            g_cmp_a: "第一版",
            g_cmp_b: "一天以后",
            g_bug_w: "11 月 12 日，离选课还有四天",
            g_bug_t: "朋友点开一门课，<wbr>只看到一片灰",
            g_bug_p: "朋友用 iPhone 扫码进来，点了课程，详情一直没有出来。这是我的疏忽：改版以后我只在 Chrome 里试过，到了 Safari，详情窗口的高度变成了 0。当晚修好以后，我又请朋友用同一台手机确认了一遍。",
            g_bug_a: "朋友看到的（还原）",
            g_bug_b: "修好以后",
            g_dev_t: "晚四天发现，<wbr>就麻烦了",
            g_bug_d: "2,464 次访问里，87% 来自手机。要是拖到选课那天才发现，用 iPhone 的同学点开课程，看到的很可能也是这片灰。",
            g_com_w: "11 月 14 日",
            g_com_t: "有些事，<wbr>只有上过的人知道",
            g_com_p: "作业多不多，值不值得选，大纲里没有，AI 也答不上来，所以我加了一个社区。第一版打开先是规则和表单，想看别人怎么说还得往下翻。改了八轮，才把这些都挪开，现在不用登录，一进来就能看帖子。",
            g_com_1: "最早：先看到规则和表单",
            g_com_2: "中间：能看到帖子，但很挤",
            g_com_3: "现在：打开就是大家的对话",
            g_com_d: "每根线代表有人打开过一次社区，橙色的长线是留下帖子的那几次。",
            g_mon_w: "11 月 16 日",
            g_mon_t: "选课开始了",
            g_mon_p: "选修课在 11 月 16 日和 23 日各开放了一次，访问量也在这两天冲到 377 和 565 次，占了到 12 月 23 日为止总访问量的 38%。大家正好是在要选课的时候打开它的。",
            g_end_t: "先给人试，<wbr>再去打磨",
            g_end_p: "社区在没有一个同学用过之前，我就改了八轮。上线以后它被打开 286 次，只有 6 条帖子，而课程详情被点开了 3,772 次。大家是来查东西的，不是来写东西的。下次我会先拿一个粗糙的版本给几个同学用，再决定要不要细改。",
            g_more: "更多项目",
            g_note: "数据来自网站自己的匿名统计，时间是 2026 年 11 月 10 日到 12 月 23 日，可能包含我自己的访问。页面里出现的人名、消息、帖子和 AI 回答都是示例，课程信息是真实的。这是我的个人项目，不是泰莱大学的官方服务。",

            // The library app (ar-library.html)
            l_1_t: "书搜到了，<wbr>人迷路了",
            l_1_p: "在图书馆搜一本书，几秒就有结果。难的是走进去以后：好几层楼，一排排书架，全都长得一样。",
            l_2_t: "手机只告诉你，<wbr>它在 QA76.9.H85",
            l_2_p: "我们访谈了 4 个学生，3 个觉得索书号难懂，看着就发怵。有人去找馆员帮忙，有人干脆不找了。",
            l_3_t: "那就画一条线，<wbr>带他走过去",
            l_3_p: "打开相机，线就在地上。先往哪走，坐到几楼，停在哪一排，跟着它就行。",
            l_4_t: "就是这一本",
            l_4_p: "要找的书会在架上亮起来，不用再对着编号，一本一本地找。",
            l_s_1: "直走，去坐电梯",
            l_s_2: "上 3 楼",
            l_s_3: "出电梯，往左走",
            l_s_4: "就是这本",
            l_note: "ARchive 是一个原型，2026 年我们小组为泰莱大学的人机交互课做的。我负责使用流程、草图、纸面原型和第一轮修改。"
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
            (langToggleBtn.querySelector('span') || langToggleBtn).textContent = lang === 'zh' ? '中文 / EN' : 'EN / 中文';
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
            const change = () => { applyLanguage(nextLang); saveLanguage(nextLang); };
            if (window.wsWipe) window.wsWipe(change); else change(); // transition.js
        });
    }

});
