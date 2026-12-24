// Hand tracking with ml5 HandPose. Turns what the camera sees into at most two steady hands in screen pixels:
// { points: 21 × {x, y}, wrist, open: 0 (pinched) to 1 (wide open), pinched, age }
//
// Two things were changed from the first version of the game. The pinch is measured against the size of the hand,
// so it works at any distance from the camera. And the points are smoothed and survive a few lost frames.
const hands = {
  video: null,
  model: null,
  list: [], // smoothed hands
  loading: null,

  // Resolves when the camera and the model are running; onStep is told what the player is waiting for
  start(onStep) {
    if (this.loading) return this.loading;
    this.loading = this.open(onStep).catch((error) => { this.stop(); throw error; });
    return this.loading;
  },

  async open(onStep) {
    onStep('waitCamera');
    if (!navigator.mediaDevices) throw new Error('no camera');
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false });
    this.video = document.createElement('video');
    this.video.width = 640;
    this.video.height = 480;
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.srcObject = this.stream;
    await this.video.play();
    onStep('waitModel');
    if (!window.ml5) await this.script('https://unpkg.com/ml5@1.2.1/dist/ml5.min.js');
    const model = ml5.handPose({ maxHands: 2 });
    await model.ready;
    if (!this.stream) return; // the player went back in the meantime
    this.model = model;
    this.model.detectStart(this.video, (found) => this.see(found));
  },

  script(src) {
    return new Promise((done, fail) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = done;
      el.onerror = () => fail(new Error('could not load ' + src));
      document.head.append(el);
    });
  },

  stop() {
    if (this.model) this.model.detectStop();
    if (this.stream) this.stream.getTracks().forEach((track) => track.stop());
    this.model = this.stream = this.video = this.loading = null;
    this.list = [];
  },

  // Called by ml5 for every camera frame
  see(found) {
    const [vw, vh] = [this.video ? this.video.videoWidth || 640 : 640, this.video ? this.video.videoHeight || 480 : 480];
    const free = this.list.slice();
    found.slice(0, 2).forEach((hand) => {
      // Mirrored, so that moving your hand to the right moves it to the right on the screen
      const points = hand.keypoints.map((p) => ({ x: (1 - p.x / vw) * width, y: (p.y / vh) * height }));
      const near = free.map((h) => dist(h.wrist.x, h.wrist.y, points[0].x, points[0].y));
      const i = near.indexOf(Math.min(...near));
      if (i >= 0 && near[i] < width * 0.3) {
        free[i].target = points;
        free[i].seen = millis();
        free.splice(i, 1);
      } else {
        this.list.push({ target: points, points: points.map((p) => ({ ...p })), wrist: points[0], seen: millis(), open: 1, pinched: false, age: 0 });
      }
    });
  },

  update(dt) {
    this.list = this.list.filter((hand) => millis() - hand.seen < 450);
    this.list.forEach((hand) => {
      hand.age += dt;
      const k = 1 - Math.exp(-dt * 18);
      hand.points.forEach((p, i) => { p.x += (hand.target[i].x - p.x) * k; p.y += (hand.target[i].y - p.y) * k; });
      hand.wrist = hand.points[0];
      const span = (a, b) => dist(hand.points[a].x, hand.points[a].y, hand.points[b].x, hand.points[b].y);
      // Points of the hand: 0 wrist, 4 tip of the thumb, 8 tip of the index finger, 9 root of the middle finger
      const gap = span(4, 8) / Math.max(1, span(0, 9));
      hand.pinched = gap < (hand.pinched ? 0.42 : 0.3);
      hand.open = hand.pinched ? 0 : constrain((gap - 0.3) / 0.7, 0.2, 1);
    });
  },
};
