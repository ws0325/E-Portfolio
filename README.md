# E-Portfolio

The personal portfolio site of **Wang Sai**, live at **https://www.silaswang.space**.

It is a small static site: plain HTML, CSS and JavaScript, with no build step. Every push to the `main` branch is deployed automatically by [Vercel](https://vercel.com).

## What is on the site

- **Home page** (`index.html`): an interactive story instead of a page to scroll. It fills the screen and has six chapters, each one flat colour, and in each the visitor does something before the result appears:
  1. **One pixel**: press and hold to wake it.
  2. **About**: sweep over noise until it sorts itself into a portrait.
  3. **Fly Me To The Moon**: pull a rocket back, aim and launch it past the UFO.
  4. **ChoraNomad**: slide the lock open and let someone in from the rain.
  5. **AutoFigma-AppDesign**: pick three references and watch an app take shape.
  6. **Your journey**: a chart of what the visitor just did, and the contact links. The numbers stay in the browser tab (`sessionStorage`) and are sent nowhere.
- **For visitors in a hurry**: "Skip" shows a chapter's result at once, the Index opens any chapter directly, and links such as `index.html#room` do the same.
- **Pixels**: the same few thousand pixels draw everything, from the portrait to the chart, and each project's picture is built from them before the real picture takes over.
- **Controls**: mouse, touch, and keyboard (arrow keys to move, space to hold or launch). With "reduce motion" on, pixels jump into place instead of flying. Without JavaScript the story reads as a normal page.
- **Project page** (`lighting-design.html`): the write-up for *Lighting Design* ("Fly Me To The Moon"), with a button to play the game.
- **Project page** (`autofigma-appdesign.html`): the write-up for *AutoFigma-AppDesign*, a Claude Code skill that designs iOS apps in Figma from Behance references.
- **English / 中文 switch**: the text is translated in the browser and the choice is remembered.
- **Project pages**: an ink-black page with loose pixels behind the text that follow the scroll at three depths. Each page uses the colour of its chapter.
- **Visitor stats**: [Vercel Web Analytics](https://vercel.com/docs/analytics) is added to every page with two script tags. It also has to be switched on once in the Vercel dashboard (project → Analytics → Enable), otherwise nothing is counted.

## Project: Lighting Design

A two-player interactive game controlled by hand tracking (p5.js and ml5.js), built with a team for a university assignment. It runs in the browser and needs a webcam. The playable copy lives in [`projects/lighting-design/`](projects/lighting-design/); its README explains the controls, the file layout and the project history.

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

## Folder structure

```text
E-Portfolio/
├── index.html              Home page
├── lighting-design.html    Project page for Lighting Design
├── autofigma-appdesign.html  Project page for AutoFigma-AppDesign
├── story.css               Home page: chapter colours, layout, type
├── story.js                Home page: the pixels, the six chapters, moving between them
├── styles.css              Project pages
├── app.js                  Every page: Chinese text and language switch; on project pages also
│                           the pixel background, cursor and reveal
├── fonts/                  WS Pixel, a subset of the Fusion Pixel font (SIL Open Font License)
├── images/                 Pictures used by the pages
└── projects/
    ├── lighting-design/    The playable game (has its own README)
    └── choranomad-3d/      The 3D room prototype: built bundle (Vite output) plus
                            enhance.js / enhance.css (rain, wet street, extra detail)
```

Folder and file names are lowercase, with hyphens and no spaces. Windows treats `Images` and `images` as the same folder, but web servers (including Vercel) do not, so mixed case can work on your own computer and then break online.

## Changing the story

- **Words**: English is in `index.html`, Chinese in `translations` in `app.js` (matched by `data-i18n`). The few words the script writes itself, such as the chart labels, are in `WORDS` in `story.js`.
- **Colours**: one line per chapter at the top of `story.css`.
- **Chapters**: each is an object in `SCENES` in `story.js`: `enter()` draws the task, `result()` draws the outcome, `tick()` runs every frame in between.
- **Font**: `fonts/pixel.woff2` holds Latin letters and about 3,800 common Chinese characters. A rarer character falls back to the system font. The font is drawn on a 12px grid, so sizes that are multiples of 12 look sharpest.

## Run it locally

```bash
python -m http.server 5500
```

Then open <http://localhost:5500>. Use a local server rather than opening the files directly, so the game can load its images and sounds. Browsers allow webcam access on `localhost`.

## Adding another project

1. Put the project's files in `projects/<project-name>/`.
2. Add a page `<project-name>.html` next to `index.html`. For a chapter in the story, add a `<section class="scene">` and an Index link in `index.html`, a colour in `story.css`, and a scene plus its name in `ORDER` and `WORDS` in `story.js`.
3. Keep names lowercase, with hyphens instead of spaces.

## Credits

The Lighting Design game was made by a team; the original repository is [Ko0808/p5Projection](https://github.com/Ko0808/p5Projection). This repo keeps a trimmed copy so the game can be played from the portfolio site.
