# E-Portfolio

The personal portfolio site of **Wang Sai**, live at **https://www.silaswang.space**.

It is a small static site: plain HTML, CSS and JavaScript, with no build step. Every push to the `main` branch is deployed automatically by [Vercel](https://vercel.com).

## What is on the site

- **Home page** (`index.html`): hero, about, skills, projects, blog and contact sections. Headings and long text sit straight on the sky; glass panes hold the intro card, the projects and the contact details.
- **Orbit scene**: the whole site looks out on a planet from low orbit, drawn live with WebGL. The camera has one shot per section and glides between them as you scroll: sunrise, night side, full planet, and a solar eclipse at the end. The pointer carries a lens and a click sends a ring through space.
- **Glass**: every `.glass` element is real refracting glass: it blurs the scene behind it, bends it at the edges, splits the light a little, and catches highlights from the pointer.
- **Projects**: on a desktop the section pins to the screen and scrolling moves the projects sideways, with each picture coming into focus. On phones it is a strip to swipe. The arrow buttons, dots, keyboard arrows and mouse drag work in both.
- **Project page** (`lighting-design.html`): the write-up for *Lighting Design* ("FLY ME To THE MOON"), with a button to play the game.
- **Project page** (`autofigma-appdesign.html`): the write-up for *AutoFigma-AppDesign*, a Claude Code skill that designs iOS apps in Figma from Behance references.
- **English / 中文 switch**: the text is translated in the browser and the choice is remembered.
- **Slow or missing graphics**: the scene lowers its own resolution when frames take too long, and without WebGL the page falls back to a still sky and the browser's own blur.
- **Motion**: text that lights up word by word, headings that rise letter by letter, a pane of glass that slides to the current skill, a marquee that follows the scroll speed, buttons that lean towards the pointer. All of it respects the visitor's "reduce motion" setting.
- **Responsive layout** with a mobile menu.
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
├── styles.css              Styles for all pages
├── scene.js                Every page: the planet, the sky and the glass (WebGL)
├── app.js                  Every page: menu, reveal, language switch
├── home.js                 Home page only: scroll-driven text, projects section, pointer extras
├── fonts/                  Michroma, the display font (SIL Open Font License)
├── images/                 Pictures used by the pages
└── projects/
    ├── lighting-design/    The playable game (has its own README)
    └── choranomad-3d/      The 3D room prototype: built bundle (Vite output) plus
                            enhance.js / enhance.css (rain, wet street, extra detail)
```

Folder and file names are lowercase, with hyphens and no spaces. Windows treats `Images` and `images` as the same folder, but web servers (including Vercel) do not, so mixed case can work on your own computer and then break online.

## Changing the scene

- **Camera**: a section with `data-shot="<name>"` uses that entry of `SHOTS` in `scene.js` (planet position and size, sun direction and brightness, for wide and tall screens). Pages without any `data-shot` use the `page` shot.
- **Glass**: add the class `glass` to any element and give it a `border-radius`; `scene.js` finds it by itself (up to 10 on screen at once). Use the class `bar` for small things that float over pictures.

## Run it locally

```bash
python -m http.server 5500
```

Then open <http://localhost:5500>. Use a local server rather than opening the files directly, so the game can load its images and sounds. Browsers allow webcam access on `localhost`.

## Adding another project

1. Put the project's files in `projects/<project-name>/`.
2. Add a page `<project-name>.html` next to `index.html`, and add an `<article class="slide">` for it in the projects carousel in `index.html` (the arrows, dots and counter pick it up by themselves).
3. Keep names lowercase, with hyphens instead of spaces.

## Credits

The Lighting Design game was made by a team; the original repository is [Ko0808/p5Projection](https://github.com/Ko0808/p5Projection). This repo keeps a trimmed copy so the game can be played from the portfolio site.
