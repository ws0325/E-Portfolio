// What the short names in the data mean. The headings are those on the pages; when one changes there, change it here.
export const PAGES = {
    index: { name: '主页', short: '主页', path: '/', parts: { opening: '开头', guide: '卡片：选修课指南', figma: '卡片：AutoFigma', gm3: '卡片：GM3', meter: '卡片：QuotaWink', library: '卡片：ARchive', store: '卡片：华为零售店', room: '卡片：ChoraNomad', moon: '卡片：带我飞向月球', how: '关于我', media: '社交媒体', contact: '联系方式' } },
    'elective-guide': { name: 'Taylor’s 选修课指南', short: '选修课指南', path: '/elective-guide.html', parts: { open: '开头', ask: '“这门课有考试吗？”', paper: '答案在大纲里，要自己找', steps: '每门课，只留下一条横条', courses: '没有期末考，不代表没有考试', bug: '朋友点开课程，只看到一片灰色', talk: '有些信息，上过课才知道', down: '一次更新，让 AI 停了 27 分钟', views: '选课那两天，来的人最多', used: '大家来查课，不是来聊天', versions: '六周半，八个版本', look: '信息都在，却不好找', end: '先让人用，再打磨', desk: '在电脑上重新排版（旧版）', water: '再晚四天，影响就大了（旧版）', voices: '社区的留言（旧版）', dawn: '选课开始了（旧版）' } },
    'autofigma-appdesign': { name: 'AutoFigma', short: 'AutoFigma', path: '/autofigma-appdesign.html', parts: { open: '开头', average: '换了八个主题，还是同一个 App', ask: '动手之前，先明确目标用户', pick: '最热门的作品，风格都差不多', measure: '“看着舒服”，要落到具体数值', choose: '风格由你选，有问题它会提醒', pages: '上次练了多重，一眼就能看到', audit: '单独看都没问题，走完流程才发现毛病', again: '同一句话，两种结果', end: '你想做什么 App？' } },
    'gm3-design-skill': { name: 'GM3 Design Skill', short: 'GM3', path: '/gm3-design-skill.html', parts: { open: '开头', lost: '要是没人提醒，这句话就没了', pages: '谷歌早就写过答案', ask: '问一个问题，只翻几张卡片', window: '宽到 840，列表才出来', differ: '谷歌自己，也有对不上的时候', end: '放进技能文件夹，就能用' } },
    'argus-ai-usage': { name: 'QuotaWink', short: 'QuotaWink', path: '/argus-ai-usage.html', parts: { open: '开头', first: '为什么推翻 1.x', light: '用光代替读字', seats: '空间礼貌', style: '三档克制', reset: '临时重置', window: '7 个诚实页面', private: '用架构守隐私', both: 'Mac 和 Windows 同步', quiet: '待机 0.04% CPU', end: '下载', stuck: '写到一半，额度用完了（旧）', look: '刘海两边，正好空着（旧）', point: '指一下，就知道它几点回来（旧）' } },
    'ar-library': { name: 'ARchive', short: 'ARchive', path: '/ar-library.html', parts: { brief: '开头', walk: '网上查得到，馆里找不到', process: '五个阶段，边测试边迭代', asked: '4 位受访者中，3 位找不到书', trouble: '三个核心痛点', persona: 'Emma，19 岁，大一新生', journey: '查到书之后，体验越来越差', ideas: '32 个初步想法', concepts: '三个概念方向，选了手机 AR', flow: '书被借走时的备选路径', boards: '故事板', paper: '先用纸和笔把流程走通', checked: '发现了 4 个可用性问题', changes: '完成第一轮迭代', grey: '进入 Figma，先确定布局', tests: '打开相机后，忘了要找哪本书', colour: '再加入视觉设计', app: '首次使用：登录与功能介绍', screens: '体验完整流程', result: '测试结果', think: '反思' } },
    'huawei-store': { name: '华为零售店空间交互设计', short: '华为零售店', path: '/huawei-store.html', parts: { brief: '开头', street: '分不清哪家是哪家', process: '五个阶段，每个决定都有依据', visit: '门口最显眼的，是一只熊猫', crowd: '30 人里，25 人想亲手体验', chen: '陈宇，22 岁，科技体验型', lin: '林伟，28 岁，理性评估型', curves: '路过和浏览时，情绪最低', rule: '人走得越近，空间回应越多', plan: '一条主动线，串起七个区域', arch: '先用灯光把人引进来', forest: '一张长桌，拆成十六根棱柱', wear: '手表挂在彩绳上，伸手就能试戴', prism: '一个人，只能点亮一半', quiet: '另外三个区域，保持安静', ways: '带着两个人，把新店走一遍', sight: '从店外看不到 Prism Array', reach: '走得过去，也够得着', think: '反思', part: '由我独立完成' } },
    'lighting-design': { name: '带我飞向月球', short: '飞向月球', path: '/lighting-design.html', parts: { open: '开头', steer: '用手腕控制方向', hits: '每次受伤，速度都会下降', ufo: '另一位玩家，负责拦截', moon: '两颗能量球，就能充满', made: '从一枚火箭开始', land: '带着满格能量，回到地球' } },
    'projects/lighting-design': { name: '带我飞向月球（玩游戏）', short: '飞向月球·玩', path: '/projects/lighting-design/', parts: {} },
    'projects/choranomad-3d': { name: 'ChoraNomad', short: 'ChoraNomad', path: '/projects/choranomad-3d/', parts: {} },
};
/** Pages that are gone: the visits of that time still name them */
const GONE = {
    'ai-meter': { name: 'AI Meter（旧版介绍）', short: 'AI Meter（旧）', path: '/argus-ai-usage.html', parts: { open: '开头', stuck: '写到一半，额度用完了', glance: '点开菜单栏，额度就在眼前', warn: '快用完了，先提醒你', cost: '都是 Token，价钱差很多', worth: '每月 $20，用得值吗', window: '要看细账，打开主窗口', private: '只留数字，不留对话', light: '一直开着，就得够轻', end: '装到你的 Mac 上试试' } },
};
export const page = (id) => PAGES[id] || GONE[id] || { name: id, short: id, path: `/${id}`, parts: {} };
export const partName = (id, name) => (name === 'onward' ? '最后：下一个项目' : page(id).parts[name] || name || '');

/** The works on the home page: id in the database → drawing, page */
export const WORKS = {
    guide: { page: 'elective-guide', cover: 'guide', title: 'Taylor’s 选修课指南' }, figma: { page: 'autofigma-appdesign', cover: 'autofigma', title: 'AutoFigma' }, gm3: { page: 'gm3-design-skill', cover: 'gm3', title: 'GM3 Design Skill' }, meter: { page: 'argus-ai-usage', cover: 'meter', title: 'QuotaWink' }, library: { page: 'ar-library', cover: 'library', title: 'ARchive' },
    store: { page: 'huawei-store', cover: 'store', title: '华为零售店空间交互设计' }, room: { page: 'projects/choranomad-3d', cover: 'choranomad', title: 'ChoraNomad' }, moon: { page: 'lighting-design', cover: 'moon', title: '带我飞向月球' },
};

export const DEVICES = { phone: '手机', computer: '电脑', tablet: '平板' };
export const device = (id) => DEVICES[id] || '不清楚';
export const LANGS = { zh: '中文', en: '英文' };

const SITES = {
    'google.com': 'Google', 'google.com.my': 'Google', 'google.com.hk': 'Google', 'bing.com': '必应', 'baidu.com': '百度', 'duckduckgo.com': 'DuckDuckGo', 'linkedin.com': 'LinkedIn', 'lnkd.in': 'LinkedIn', 'com.linkedin.android': 'LinkedIn', 'github.com': 'GitHub',
    'xiaohongshu.com': '小红书', 'xhslink.com': '小红书', 'douyin.com': '抖音', 'v.douyin.com': '抖音', 'weixin.qq.com': '微信', 'mp.weixin.qq.com': '微信公众号', 'zhihu.com': '知乎', 'bilibili.com': 'B 站', 'weibo.com': '微博', 't.co': 'X', 'x.com': 'X', 'instagram.com': 'Instagram',
    'facebook.com': 'Facebook', 'youtube.com': 'YouTube', 'chatgpt.com': 'ChatGPT', 'claude.ai': 'Claude', 'perplexity.ai': 'Perplexity', 'behance.net': 'Behance', 'dribbble.com': 'Dribbble', 'figma.com': 'Figma', 'mail.google.com': 'Gmail', 'mail.qq.com': 'QQ 邮箱', 'outlook.live.com': 'Outlook', 'taylor-free-elective-guider.vercel.app': '选修课指南（网站）',
};
export const channels = new Map(); // code → name, filled when signed in (admin.js)
/** 'c:code', 'r:host' or 'direct' */
export const source = (id) => (id === 'direct' || !id ? '直接打开' : id.startsWith('c:') ? channels.get(id.slice(2)) || `链接 ${id.slice(2)}` : SITES[id.slice(2)] || id.slice(2));

let regions;
try { regions = new Intl.DisplayNames('zh-Hans', { type: 'region' }); } catch { /* the letters will do */ }
const SHORT = { HK: '香港', MO: '澳门', TW: '台湾' };
const CITIES = {
    'Kuala Lumpur': '吉隆坡', 'Subang Jaya': '梳邦再也', 'Petaling Jaya': '八打灵再也', 'Shah Alam': '莎阿南', Puchong: '蒲种', Cheras: '蕉赖', Cyberjaya: '赛城', Putrajaya: '布城', 'George Town': '乔治市', 'Johor Bahru': '新山', Ipoh: '怡保', 'Kota Kinabalu': '亚庇', Kuching: '古晋', Malacca: '马六甲', Singapore: '新加坡',
    Beijing: '北京', Shanghai: '上海', Shenzhen: '深圳', Guangzhou: '广州', Hangzhou: '杭州', Chengdu: '成都', Wuhan: '武汉', Nanjing: '南京', Suzhou: '苏州', Chongqing: '重庆', "Xi'an": '西安', Changsha: '长沙', Xiamen: '厦门', Fuzhou: '福州', Qingdao: '青岛', Tianjin: '天津', Zhengzhou: '郑州', Hefei: '合肥', Dongguan: '东莞', Foshan: '佛山', Ningbo: '宁波', Wuxi: '无锡', Jinan: '济南', Kunming: '昆明', Zhuhai: '珠海',
    'Hong Kong': '香港', Macau: '澳门', Taipei: '台北', London: '伦敦', 'New York': '纽约', 'San Francisco': '旧金山', 'Los Angeles': '洛杉矶', Seattle: '西雅图', Sydney: '悉尼', Melbourne: '墨尔本', Tokyo: '东京', Osaka: '大阪', Seoul: '首尔', Bangkok: '曼谷', Jakarta: '雅加达', Dubai: '迪拜', Paris: '巴黎', Berlin: '柏林', Toronto: '多伦多', Vancouver: '温哥华',
};
/** A country by its two letters; without them the time zone says at least something */
export const country = (id) => (!id ? '不清楚' : id.length === 2 ? SHORT[id] || regions?.of(id) || id : id.split('/').pop().replace(/_/g, ' '));
export const city = (name) => CITIES[name] || name;
export const place = (v) => (v.city ? `${city(v.city)}${v.country && country(v.country) !== city(v.city) ? ` · ${country(v.country)}` : ''}` : v.country ? country(v.country) : v.zone ? country(v.zone) : '位置不清楚');
/** Somebody without a name is called by the first letters of their number */
export const person = (v) => v.name || `访问者 ${String(v.visitor || v.id).slice(0, 4).toUpperCase()}`;
/** What was clicked, in words */
export const clicked = (c) => (c.kind === 'none' ? `${c.words || '空白处'}（没有反应）` : c.words || c.href || '按钮');
