# E-Portfolio

The personal portfolio site of **Wang Sai**, live at **https://www.silaswang.space**.

It is a small static site: plain HTML, CSS and JavaScript, with no build step. Every push to the `main` branch is deployed automatically by [Vercel](https://vercel.com).

## What is on the site

- **Home page** (`index.html`): hero, about, projects, blog and contact sections. There are no cards or panels: the text sits straight on the background.
- **Pixel swarm**: about 2,000 pixels tell the page's story. They start as the hero photo, break apart as you scroll, and rebuild themselves as a drawing for each skill, the number of the current project, an open book and an envelope. The pointer pushes them aside and a click knocks them loose.
- **Projects**: on a desktop the section pins to the screen and scrolling moves the projects sideways, with each picture going from coarse pixels to sharp. On phones it is a strip to swipe. The arrow buttons, dots, keyboard arrows and mouse drag work in both.
- **Story mode** (`story.html`): a second, playful way through the same work, opened from the colour-changing pixel in the home page's hero. See [Story mode](#story-mode) below.
- **Project page** (`lighting-design.html`): the write-up for *Fly Me To The Moon*, with its own look (`fly-me.css`, `fly-me.js`). One rocket flies from the first scene to the last and shows the rules of the game on the way: hand control, health and speed, the second player, the energy orbs and the lap round the moon. Two scenes can be played with a mouse or a finger. A button opens the real game.
- **Project page** (`autofigma-appdesign.html`): the write-up for *AutoFigma-AppDesign*, a Claude Code skill that designs iOS apps in Figma from Behance references. It has its own look (`autofigma.css`, `autofigma.js`): one artboard goes from blank to a finished screen on a design canvas, and visitors can read its pixels and choose its colours. All numbers come from the example run in the skill's repository.
- **Project page** (`elective-guider.html`): a UX case study of *Taylor's Free Elective Guider* with its own look. The page runs from launch night to registration morning. One iPhone travels from the first screen to the last and changes what it shows on the way, and each of the site's own numbers has its own animated picture.
- **English / 中文 switch**: the text is translated in the browser and the choice is remembered.
- **Background**: a "pixel black" page covered in orange pixel-art sparks, drawn on a canvas by `app.js` in three depth layers. The layers follow the scroll at different speeds (parallax), twinkle, and light up near the pointer.
- **Motion**: text that lights up word by word, headings that rise letter by letter, a marquee that follows the scroll speed, buttons that lean towards the pointer, scroll parallax, a progress bar, a custom cursor and click effects. All of it respects the visitor's "reduce motion" setting, and the parallax is gentler on phones.
- **Responsive layout** with a mobile menu.
- **Visitor stats**: [Vercel Web Analytics](https://vercel.com/docs/analytics) is added to every page with two script tags. It also has to be switched on once in the Vercel dashboard (project → Analytics → Enable), otherwise nothing is counted.

## Project: Lighting Design

A game controlled by hand tracking (p5.js and ml5.js), built with a team for a university assignment. It runs in the browser; without a webcam it can be played with a mouse or a finger, and the computer can fly the UFO. The playable copy lives in [`projects/lighting-design/`](projects/lighting-design/); its README explains the controls, the rules and the files.

## Project: ChoraNomad 3D Room Prototype

An interactive 3D prototype (Three.js) of a street-side glass work room, made for a business showcase in Multidisciplinary Project II. A visitor can book the room, pay (simulated), enter with a QR code, run a video-call session and leave. Payment, QR check and the meeting login are all simulated.

The scene is a rainy night street:

- **Rain**: falling streaks, splash rings on the ground and roof, drops that sit on and run down the glass, and an optional rain sound. The "Rain" and "Rain sound" buttons (bottom left) switch them.
- **Wet ground**: the pavement and road darken, turn glossy and hold puddles that mirror the room, the lamps and the buildings.
- **Light and shadow**: the two nearest street lamps cast shadows, and each lamp has a soft cone of light that shows up in the rain.
- **Detail**: roof kit (solar array, ventilation unit, drip edge), door canopy, doormat, a sign by the door, cushions, a laptop, a mug and a plant inside, a person with an umbrella, fuller trees, bollards, and building facades with framed windows.

How it is put together: the room itself is a built bundle in [`projects/choranomad-3d/assets/`](projects/choranomad-3d/assets/) (its source code lives outside this repository). Everything in the list above lives in one readable file, [`projects/choranomad-3d/enhance.js`](projects/choranomad-3d/enhance.js), which is loaded after the bundle. The bundle hands it the scene through a small hook, `window.__CHORA__` (three.js classes, scene, camera, renderer, the room and a per-frame callback). If the bundle is ever rebuilt from its source, that hook has to be added again in the entry file, just before the render loop starts, with a call to `window.__CHORA__.onFrame` inside the loop.

## Project: AutoFigma-AppDesign

A Claude Code skill that designs a whole iOS app in Figma from real Behance references, with sourced numbers and checks against Apple HIG, without the "AI look". The portfolio has a write-up page; the code lives in its own repository, [ws0325/AutoFigma-AppDesign](https://github.com/ws0325/AutoFigma-AppDesign), and the screenshots on the page come from that repo's README.

### Taylor's Free Elective Guider

A bilingual guide to 152 free electives at Taylor's University, with an AI chat and a community. The portfolio holds only the case study. The site itself runs on its own at [taylor-free-elective-guider.vercel.app](https://taylor-free-elective-guider.vercel.app), because it needs a server and a database, and its repository is private.

The page is `elective-guider.html` with `elective-guider.css` and `elective-guider.js`; it does not use `styles.css`. `elective-guider-data.js` holds the course list and the site's anonymous statistics, both copied on 24 December 2026. The phone is one element that moves between the `.dock` places in the page (`data-screen` says what it shows there). On upright phones the page works as one fixed stage instead: every scene is an `.act`, the words fade in and out in place, and the phone flies between large positions without ever leaving the screen. Its guide is a small working copy built from that data; it never contacts the real site. Screenshots are in `images/elective-guider/`, one per language (`-en`, `-zh`); the page shows the set that matches the language switch. Names, posts and the AI answer in them are samples. Without JavaScript the page still shows all the text, screenshots and numbers.

## Folder structure

```text
E-Portfolio/
├── index.html              Home page
├── story.html              Story mode
├── lighting-design.html    Project page for Fly Me To The Moon (with fly-me.css and fly-me.js)
├── autofigma-appdesign.html  Project page for AutoFigma-AppDesign
├── elective-guider.html    Case study for Taylor's Free Elective Guider (with its own .css, .js and -data.js)
├── styles.css              Styles for the home page and the project pages
├── story.css, story.js     Story mode: colours and layout; the pixels and the six chapters
├── app.js                  Every page: pixel background, cursor, menu, reveal, language switch
├── home.js                 Home page only: pixel swarm, scroll scenes, projects section
├── fonts/                  WS Pixel, used by story mode: a subset of the Fusion Pixel font (SIL OFL);
│                           Hanken Grotesk, used by the Elective Guider page (SIL OFL)
├── images/                 Pictures used by the pages
└── projects/
    ├── lighting-design/    The playable game (has its own README)
    └── choranomad-3d/      The 3D room prototype: built bundle (Vite output) plus
                            enhance.js / enhance.css (rain, wet street, extra detail)
```

Folder and file names are lowercase, with hyphens and no spaces. Windows treats `Images` and `images` as the same folder, but web servers (including Vercel) do not, so mixed case can work on your own computer and then break online.

## Changing the pixel drawings

Any element with `data-shape="<name>"` on the home page becomes a stop for the swarm, in page order. The drawings are small text maps in `DRAWINGS` in `home.js` (`#` is a pixel). `data-hold` on a parent marks the stretch of page during which the drawing stays complete.

## Story mode

`story.html` fills the screen and has six chapters, each one flat colour. In each the visitor does something before the result appears:

1. **One pixel**: press and hold to wake it.
2. **About**: sweep over noise until it sorts itself into a portrait.
3. **Fly Me To The Moon**: pull a rocket back, aim and launch it past the UFO.
4. **ChoraNomad**: slide the lock open and let someone in from the rain.
5. **AutoFigma-AppDesign**: pick three references and watch an app take shape.
6. **Your journey**: a chart of what the visitor just did, and the contact links. The numbers stay in the browser tab (`sessionStorage`) and are sent nowhere.

"Skip" shows a chapter's result at once, the Index opens any chapter, and links such as `story.html#room` do the same. Mouse, touch and keyboard all work (arrow keys to move, space to hold or launch). Project pages opened from the story (`?from=story`) lead back to their chapter.

To change it:

- **Words**: English is in `story.html`, Chinese in `translations` in `app.js` (matched by `data-i18n`). The few words the script writes itself, such as the chart labels, are in `WORDS` in `story.js`.
- **Colours**: one line per chapter at the top of `story.css`.
- **Chapters**: each is an object in `SCENES` in `story.js`: `enter()` draws the task, `result()` draws the outcome, `tick()` runs every frame in between.
- **Font**: `fonts/pixel.woff2` holds Latin letters and about 3,800 common Chinese characters; a rarer one falls back to the system font. It is drawn on a 12px grid, so multiples of 12 look sharpest.

## Run it locally

```bash
python -m http.server 5500
```

Then open <http://localhost:5500>. Use a local server rather than opening the files directly, so the game can load its images and sounds. Browsers allow webcam access on `localhost`.

## Adding another project

1. Put the project's files in `projects/<project-name>/`.
2. Add a page `<project-name>.html` next to `index.html`, and add an `<article class="slide">` for it in the projects carousel in `index.html` (the arrows, dots, counter and pixel number pick it up by themselves).
3. Keep names lowercase, with hyphens instead of spaces.

## Credits

The Lighting Design game was made by a team; the original repository is [Ko0808/p5Projection](https://github.com/Ko0808/p5Projection). This repo keeps a trimmed copy so the game can be played from the portfolio site.
