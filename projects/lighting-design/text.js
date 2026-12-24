// All words in the game, in English and Chinese. The language is shared with the rest of the portfolio.
const TEXT = {
  back: ['← About this game', '← 项目介绍'],
  title: ['Fly Me To The Moon', '带我飞向月球'],
  lead: [
    'Collect two energy orbs, fly round the moon, and bring the energy home. Someone in a UFO would rather you didn’t.',
    '收集两颗能量球，绕过月球，把能量带回地球。有一架 UFO，不想让你成功。',
  ],
  byHand: ['Play with my hand', '用手势玩'],
  byPointer: ['Play with mouse or finger', '用鼠标或手指玩'],
  note: [
    'Two people? With the camera, the second hand flies the UFO.',
    '两个人玩？打开摄像头，第二只手就能开 UFO。',
  ],
  keys: ['Without it, W, S and Space do.', '不开摄像头，就用 W、S 和空格。'],
  credit: ['A team project for ISD 60504, Taylor’s University', '泰莱大学 ISD 60504 小组项目'],
  soundOn: ['Sound on', '声音 开'],
  soundOff: ['Sound off', '声音 关'],

  waitCamera: ['Waiting for the camera', '等待摄像头'],
  waitCameraText: ['Please allow it when your browser asks. The picture never leaves your device.', '浏览器询问时，请选择允许。画面不会离开你的设备。'],
  waitModel: ['Learning to see hands', '正在学习看手'],
  waitModelText: ['This takes a few seconds the first time.', '第一次需要等几秒。'],
  waitHand: ['Hold up your hand', '把手举到镜头前'],
  waitHandText: ['Your wrist steers. Open your fingers to fly, pinch to drift.', '手腕控制方向。张开手指加速，捏住就滑行。'],
  cameraOff: ['No camera', '没有打开摄像头'],
  cameraOffText: ['That’s fine. The game works with a mouse or a finger, too.', '没关系，用鼠标或手指也能玩。'],
  noCamera: ['Play with mouse or finger', '改用鼠标或手指'],

  steerMouse: ['The rocket follows your mouse', '火箭会跟着鼠标飞'],
  steerTouch: ['Put a finger down and drag to steer', '按住屏幕拖动，控制方向'],
  steerHand: ['Your wrist steers. Open your fingers to fly', '手腕控制方向，张开手指加速'],
  collect: ['Collect two energy orbs', '收集两颗能量球'],
  half: ['Half full. One more orb', '装了一半，还差一颗'],
  toMoon: ['Full tank. Fly to the moon', '装满了，飞向月球'],
  tooEarly: ['The tank isn’t full yet', '能量还没装满'],
  lastChance: ['Not full yet. Catch one on the way home', '还没装满，返程路上再捡'],
  round: ['Round the moon', '绕月球一圈'],
  home: ['Bring it home', '把能量带回家'],
  broken: ['The rocket broke. Back to Earth', '火箭坏了，从地球重新出发'],
  secondHand: ['Someone else is flying the UFO now', '有人接管了 UFO'],
  health: ['Health', '血量'],

  won: ['Mission success', '任务成功'],
  wonText: ['You brought 100% of the energy home in {s} seconds and took {h} hits.', '你用 {s} 秒把 100% 的能量带回了地球，路上挨了 {h} 下。'],
  wonClean: ['You brought 100% of the energy home in {s} seconds without a scratch.', '你用 {s} 秒把 100% 的能量带回了地球，一下都没挨。'],
  lost: ['Home, but not full', '回来了，但没装满'],
  lostText: ['You brought {e}% of the energy home. Earth needs 100%.', '你带回了 {e}% 的能量，地球需要 100%。'],
  again: ['Fly again', '再飞一次'],
  toMenu: ['Change controls', '换一种玩法'],
};

const LANG_KEY = 'ws-portfolio-lang';
let chinese = false;
const say = (key, values = {}) => TEXT[key][chinese ? 1 : 0].replace(/\{(\w)\}/g, (_, name) => values[name]);

function setLanguage(zh, keep) {
  chinese = zh;
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.title = say('title');
  document.querySelectorAll('[data-text]').forEach((el) => { el.textContent = say(el.dataset.text); });
  if (keep) try { localStorage.setItem(LANG_KEY, zh ? 'zh' : 'en'); } catch (e) { /* not critical */ }
}

// The language chosen on the portfolio, otherwise the one of the browser
(() => {
  let zh = /^zh/i.test(navigator.language || '');
  try { const kept = localStorage.getItem(LANG_KEY); if (kept) zh = kept === 'zh'; } catch (e) { /* not critical */ }
  setLanguage(zh);
})();
