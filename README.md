# E-Portfolio

The personal portfolio site of **Wang Sai**, live at **https://www.silaswang.space**.

It is a small static site: plain HTML, CSS and JavaScript, with no build step. Every push to the `main` branch is deployed automatically by [Vercel](https://vercel.com).

## What is on the site

- **Home page** (`index.html`): a real photo opens it, then the works come first, each with a cover, a name, one line, its field and, for the larger ones, three true numbers. After them: how I work, other things, contact. The movements are small: the photo puts itself together from pixels once, what lies on a cover drifts while you scroll, and a [3D figure](#the-3d-figure) travels along and does something of its own at every work. The bigger animations are on the project pages.
- **Story mode** (`story.html`): a second, playful way through the same work, opened from “Off the clock” on the home page. See [Story mode](#story-mode) below.
- **Project page** (`lighting-design.html`): the write-up for *Fly Me To The Moon*, with its own look (`fly-me.css`, `fly-me.js`). One rocket flies from the first scene to the last and shows the rules of the game on the way: hand control, health and speed, the second player, the energy orbs and the lap round the moon. Two scenes can be played with a mouse or a finger. A button opens the real game.
- **Project page** (`autofigma-appdesign.html`): the write-up for *AutoFigma-AppDesign*, a Claude Code skill that designs iOS apps in Figma from Behance references. It has its own look (`autofigma.css`, `autofigma.js`) and tells one idea: a fixed template makes every app look the same, while this skill has none and learns from real work each time. An artboard changes from scene to scene; the window with the conversation only comes in for the three scenes where a person and the AI really talk (`data-chat` in the markup). The conversation is condensed from the example run in the skill's repository, where all its numbers come from; only the “template skill” at the start is made up. Its eight screens are in `images/autofigma-template.webp`.
- **Project page** (`elective-guider.html`): a UX case study of *Taylor's Free Elective Guider* with its own look. The page runs from launch night to registration morning. One iPhone travels from the first screen to the last and changes what it shows on the way, and each of the site's own numbers has its own animated picture.
- **English / 中文 switch**: the text is translated in the browser and the choice is remembered.
- **Fallbacks**: the home page is complete without JavaScript and without WebGL (only the 3D figure is missing then), and the "reduce motion" setting turns its movements off.
- **Phones** get their own staging, with the words above and the picture below.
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

The page is `elective-guider.html` with `elective-guider.css` and `elective-guider.js`. `elective-guider-data.js` holds the course list and the site's anonymous statistics, both copied on 24 December 2026. The chart of page views shows 10 to 26 November, the time around the two openings of course registration. The phone is one element that moves between the `.dock` places in the page (`data-screen` says what it shows there). On upright phones the page works as one fixed stage instead: every scene is an `.act`, the words fade in and out in place, and the phone flies between large positions without ever leaving the screen. Its guide is a small working copy built from that data; it never contacts the real site. Screenshots are in `images/elective-guider/`, one per language (`-en`, `-zh`); the page shows the set that matches the language switch. Names, posts and the AI answer in them are samples. Without JavaScript the page still shows all the text, screenshots and numbers.

## The 3D figure

`me.js` draws a small figure that travels down the home page with the visitor and does something else at every work: it sits on the first cover, reads its phone next to the elective guide, pushes a screen of AutoFigma into place while you scroll, floats over the moon game, stands under an umbrella in ChoraNomad's rainy street, thinks, compares and builds beside “How I work”, and waves at the end. It looks at the pointer. Click or tap it and it reacts, drag it and it can be thrown (on a phone: sideways first, because up and down scrolls the page).

- **Places**: every element with the class `stand` is one stop. Its bottom centre is the ground, its height is the height of the figure, and `data-do` names what it does there (the functions in `act` in `me.js`).
- **Poses**: hands are given as places and the elbow is worked out, so a new pose is a few numbers. The shown pose always glides towards the wanted one.
- **Model**: `models/me.glb` (about 450 KB) was reduced from a much larger model without a skeleton, given a new texture and simple bones, and compressed with meshopt. The eyes and everything it holds are made in `me.js`.
- **Library**: `lib/three.min.js` holds only the parts of [three.js](https://threejs.org) r188 (MIT licence) that are needed, bundled with esbuild.

## Folder structure

```text
E-Portfolio/
├── index.html              Home page
├── story.html              Story mode
├── lighting-design.html    Project page for Fly Me To The Moon (with fly-me.css and fly-me.js)
├── autofigma-appdesign.html  Project page for AutoFigma-AppDesign (with autofigma.css and autofigma.js)
├── elective-guider.html    Case study for Taylor's Free Elective Guider (with its own .css, .js and -data.js)
├── home.css, home.js       Home page: layout and covers; the photo, the drift and the copy button
├── me.js                   Home page: the 3D figure (with models/ and lib/)
├── story.css, story.js     Story mode: colours and layout; the pixels and the six chapters
├── app.js                  Every page: Chinese texts, language switch, fade-in
├── fonts/                  WS Pixel, used by story mode: a subset of the Fusion Pixel font (SIL OFL);
│                           Hanken Grotesk, used by the other pages, and Inter, used in the AutoFigma
│                           page's example app (both SIL OFL)
├── images/                 Pictures used by the pages
├── lib/                    three.js, only the parts in use
├── models/                 The 3D figure
└── projects/
    ├── lighting-design/    The playable game (has its own README)
    └── choranomad-3d/      The 3D room prototype: built bundle (Vite output) plus
                            enhance.js / enhance.css (rain, wet street, extra detail)
```

Folder and file names are lowercase, with hyphens and no spaces. Windows treats `Images` and `images` as the same folder, but web servers (including Vercel) do not, so mixed case can work on your own computer and then break online.

## Changing the home page

- **Add a work**: copy an `<article>` in `index.html`. `class="wide"` takes the whole row, two without it share a row. The Chinese texts are in `app.js`.
- **Covers** are in `images/covers/`. A single picture gets `class="full"`; the other covers are built from several pictures with a transparent background, placed in `home.css`.
- **Many works**: keep the best six or seven with a cover and put the older ones in a compact list right after the `works` section:

  ```html
  <ul class="list">
      <li><a href="project.html"><strong>Name</strong><span>One line about it</span><span>Field</span></a></li>
  </ul>
  ```
- **The photo** is `images/me/hello.webp` (transparent background).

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
2. Add a page `<project-name>.html` next to `index.html`, and an `<article>` for it in `index.html` (see [Changing the home page](#changing-the-home-page)).
3. Keep names lowercase, with hyphens instead of spaces.

## Credits

The Lighting Design game was made by a team; the original repository is [Ko0808/p5Projection](https://github.com/Ko0808/p5Projection). This repo keeps a trimmed copy so the game can be played from the portfolio site.
