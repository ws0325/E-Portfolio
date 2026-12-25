# E-Portfolio

The personal portfolio site of **Wang Sai**, live at **https://www.silaswang.space**.

It is a small static site: plain HTML, CSS and JavaScript, with no build step. Every push to the `main` branch is deployed automatically by [Vercel](https://vercel.com).

## What is on the site

- **Home page** (`index.html`): a real photo on a line, and under the line the kinds of work: Selected, Products, AI tools, Games and About. One kind is shown at a time, so the page stays short however many works there are. The address remembers the kind (`index.html#games`), and a link to one work (`index.html#moon`) opens the right kind. Every work has one card across the column, and in it two small ones, equally high, beside a name and a line or two: its cover with a label (Solo or Team, what it is, the year) and a real screen of it (`images/screens/`). The whole card is the link. The photo puts itself together from pixels once in a visit. The podcast, the videos and the blog are not works: they stand at the end of “About”, three small cards in one. All covers are drawn in one style: the same figure in black and white with one orange, and an orange pixel that hops. The bigger animations are on the project pages.
- **Story mode** (`story.html`): a second, playful way through the same work, opened from “Games” on the home page. See [Story mode](#story-mode) below.
- **All the Way Down** (`fall.html`): a one-minute 3D game, opened from “Games” on the home page. See [The game](#the-game) below.
- **Project page** (`lighting-design.html`): the write-up for *Fly Me To The Moon*, with its own look (`fly-me.css`, `fly-me.js`). One rocket flies from the first scene to the last and shows the rules of the game on the way: hand control, health and speed, the second player, the energy orbs and the lap round the moon. Two scenes can be played with a mouse or a finger. A button opens the real game.
- **Project page** (`autofigma-appdesign.html`): the write-up for *AutoFigma-AppDesign*, a Claude Code skill that designs iOS apps in Figma from Behance references. It has its own look (`autofigma.css`, `autofigma.js`) and tells one idea: a fixed template makes every app look the same, while this skill has none and learns from real work each time. An artboard changes from scene to scene; the window with the conversation only comes in for the three scenes where a person and the AI really talk (`data-chat` in the markup). The conversation is condensed from the example run in the skill's repository, where all its numbers come from; only the “template skill” at the start is made up. Its eight screens are in `images/autofigma-template.webp`.
- **Project page** (`elective-guide.html`): a UX case study of *Taylor's Free Elective Guide* with its own look. The page runs from launch night to registration morning. One iPhone travels from the first screen to the last and changes what it shows on the way, and each of the site's own numbers has its own animated picture.
- **Project page** (`ar-library.html`): the UX case study for *ARchive*, a library app that shows the way to a book as a line on the floor, a group project for the course Human Computer Interaction. It starts with an overview (one sentence, three screens, who did what, time, tools), then one picture (`ar-library.js`, drawn on a canvas) that goes on while you scroll: he has found the book on his phone, the library grows around him, the line appears and he follows it. Then come the five steps of the project (a click on a step jumps there; `data-step` on a scene says which step it belongs to, shown at the top while scrolling), and after that the project in the order it happened: interviews, the problem, the persona Emma, her journey, 32 first ideas, three directions, the user flow, two storyboards, the paper prototype, what another group criticised and what changed, the grey version, three tests with their changes, the finished screens, the app to click through, the final test and a look back (`ar-case.js`). In it a scene starts when it is half visible, and its picture then plays to the end by itself, so it never stops half drawn. All numbers and statements come from the group's report; the end of the page says what the author took part in and which parts were mainly teammates' work. Everything in `images/ar-library/` is the group's own work: the paper sheets, sketches (`ideas`, `concept-*`), storyboards (`story-*`), the grey screens (`grey/`) and the finished ones (`app/`), exported from Figma. In the finished ones three small mistakes were repaired (a leftover placeholder, a cover and a book title that did not match).
- **Project page** (`huawei-store.html`): the UX case study *Huawei store: spatial interaction design* (华为零售店空间交互设计), a spatial design course project of 2025. Overview, five steps, then a visit to a real store, a survey of 30 people, two personas and their journeys, one design principle (the closer you come, the more the room answers), the plan with seven zones, four installations that react to people, two routes through the finished store, measurements and a look back. The checks were made in the 3D model, not in a real store, and the page says so. See [The store](#the-store) below.
- **Project page** (`ai-meter.html`): an introduction to *AI Meter*, a menu bar app for the Mac that shows how much of the quota of Claude Code and Codex is left, when it resets and what the tokens would have cost. The menu bar with the app's panel goes through the whole page and can be used, and in one scene the app's own main window opens. See [AI Meter](#project-ai-meter) below.
- **Openings**: the works that are not UX case studies begin with a scene, not with a list of facts. Two short lines (`.say` in `transition.css`), and the picture plays them: he asks whether there is quota left and pulls the panel of AI Meter down; a sentence is typed and AutoFigma draws the screen; a hand opens and the rocket takes off; in the game he sits on the name and waits. `--at` says when a line comes, so it keeps step with the script of the page. Below them stands, small, what it is, who made it and when (`.by`).
- **Next project** (`.onward` in `transition.css`): every page ends with the way to the next one: guide, AutoFigma, AI Meter, ARchive, Huawei store, All the Way Down, Fly Me To The Moon, One Pixel, and round again. ChoraNomad is not in the row.
- **English / 中文 switch**: the text is translated in the browser and the choice is remembered.
- **Fallbacks**: the home page is complete without JavaScript, and the "reduce motion" setting turns its movements off.
- **The bar** (`transition.css`): on the six project pages the way back, the steps of the case study and the language stay at the top. `--bar` is its height; the scenes begin below it, and what scrolls fades out behind it.
- **Scrolling** (`stops.js`, the six project pages): every page hands over its stops, the places where a picture is complete and there is something to read (`data-rest` on a scene in AutoFigma and Fly Me To The Moon, from 0 to 1; the beats and scenes in the guide, ARchive, the store and AI Meter). Whoever goes slowly gets one stop after the other, so nothing is passed by accident; whoever goes fast, or again at once, scrolls in the normal way, as fast and as far as the hand says.
  - On touch screens the browser itself scrolls, so the page keeps to the finger. When a slow swipe lets go, the page is led to the next stop; a fast one keeps its swing and comes to rest at a stop. The body scrolls there and not the window, so nothing changes its size while the bars of the browser come and go. What stands still and can be touched is not `position: fixed` but sticks inside `.pinned`: a fixed layer would swallow the swipe. It does not use CSS scroll snapping, because Safari on phones then takes the swing out of a fast swipe.
  - On computers a page scrolls as always between two stops, and one push of a wheel or trackpad, with all its momentum, goes to the next stop at most. Going back is free.
- **Phones** (upright, up to 860px) get the computer's version fitted to the screen, not a squeezed one: the same order everywhere, words first and the picture below, with larger type. Charts and the chat window keep their wide shape. Where one screen is too small there are two beats, first the words with the whole chart, then the whole iPhone. Its flights run to their end by themselves, so it never stops half on screen. The scripts measure the places (`giveRoom` in `elective-guide.js`, `stand` in `autofigma.js`, `--under` in `fly-me.js`). `<div class="beside">` holds what stands beside the phone there; on wide screens it is `display: contents` and changes nothing. Phones held sideways (up to 520px high) have an arrangement of their own, in which every screen is whole below the bar.
- **Old addresses**: the guide was called *Guider* until December 2026. `vercel.json` sends `/elective-guider.html` to the new page, `home.js` does the same for `index.html#guider`.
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

## Project: Taylor's Free Elective Guide

A bilingual guide to 152 free electives at Taylor's University, with an AI chat and a community. The portfolio holds only the case study. The site itself runs on its own at [taylor-free-elective-guider.vercel.app](https://taylor-free-elective-guider.vercel.app), because it needs a server and a database, and its repository is private.

The page is `elective-guide.html` with `elective-guide.css` and `elective-guide.js`. `elective-guide-data.js` holds the course list and the site's anonymous statistics, both copied on 24 December 2026. The chart of page views shows 10 to 26 November, the time around the two openings of course registration. The phone is one element that moves between the `.dock` places in the page (`data-screen` says what it shows there). On upright phones the page works as one fixed stage instead: every scene is an `.act`, the words fade in and out in place, and the phone flies between large positions without ever leaving the screen. Its guide is a small working copy built from that data; it never contacts the real site. Screenshots are in `images/elective-guide/`, one per language (`-en`, `-zh`); the page shows the set that matches the language switch. Names, posts and the AI answer in them are samples. Without JavaScript the page still shows all the text, screenshots and numbers.

## Project: AI Meter

The app itself lives in its own repository, [ws0325/ai-meter](https://github.com/ws0325/ai-meter). The page shows it in two ways:

- **The panel** is drawn again in HTML after `mac/Status.swift` of the app: `meter.js` builds it, `meter.css` dresses it. Periods, used or left, the list of models and the choice of what stands in the menu bar all work. `LOOK` says what it shows in a scene, `poseOf` where it is, `play` what happens there.
- **The main window** is the real one, in [`meter-app/`](meter-app/): the front end of version 1.3.3, built with `npx vite build --base ./`. Only the path of its icon was changed (`/mark.svg` to `mark.svg`). In place of the app's local service `demo.js` answers with a made-up ledger and one fixed moment, so nothing is read from the visitor's computer and nothing is saved. `THIRD_PARTY.md` names the libraries inside.

All numbers on the page belong to that sample ledger. They were added up by the app's own code; whoever changes the ledger in `demo.js` has to change `PERIODS`, `LIMITS` and `SUBS` in `meter.js` as well. The signs of the tools in `images/meter/` come from [@lobehub/icons-static-svg](https://github.com/lobehub/lobe-icons) (MIT), like in the app. The memory and processor figures are from the app's release notes, measured on one Mac.

## The store

The rooms in `huawei-store.html` are pictures from a 3D model (Blender), but the light in them is not: it changes while a figure walks through.

- **One picture per state**: for every view there is a line drawing (`-ink`), the room (`-off`, and `-on` with every lamp lit) and a small map with the light of each lamp by itself (`-map`), in `images/huawei-store/`. `store-light.js` mixes them on the graphics card, so any lamp can be bright or dark at any moment, and lets the colour spread over the drawing when a room appears. A room that is not on the screen is not painted. Without WebGL the finished picture is shown.
- **Figures in the room**: `store-views.js` holds the camera of each view, so a place in the store (in metres) becomes a place in the picture. Figures get the right size, stand behind what is nearer, and light up what they come close to. The names end in `-l` (wide) and `-u` (upright, for phones).
- **`huawei-store.js`** is the page: who walks where, which lamp answers whom, the survey, the journeys and the plan. `store-drawings.js` draws the scenes that are ink only: the street of shops, the four distances, the measurements.
- **`scenes.js` and `scenes.css`** are shared with ARchive: a scene stays in place while its picture plays, starts when it is half visible and plays to the end by itself.
- **The numbers**: the survey ran from 28 May to 10 June 2025 with 30 answers, 27 of them from people between 18 and 25. `ANSWERS` in `huawei-store.js` holds only the group each person belongs to, no names or texts. Widths and heights are measured in the model. The distances in the design principle come from Edward T. Hall, *The Hidden Dimension* (1966).

## The game

In `fall.html` a small 3D Wang Sai jumps off his own name and falls through four works. Each has something to catch and something to avoid that comes from the work itself: courses without an exam and exam papers (real course names from `elective-guide-data.js`), real designs and templates that all look the same, energy orbs and rocks, entry codes and shop signs. It ends on the mat in front of the ChoraNomad room, with links to the four works. Nobody can lose; a bump only costs the catches it makes you miss. Steering works with a mouse, the arrow keys or a finger.

- `fall.js` is the game: `LEVELS` holds the speed and the order of things (`+` to catch, `-` to avoid), `make` builds the things, `scenery` what is far away.
- `me.js` is the figure: its poses, eyes, umbrella and helmet. The model `models/me.glb` was reduced from a much larger one and given simple bones.
- `lib/three.min.js` holds only the parts of [three.js](https://threejs.org) r188 (MIT licence) that are needed, bundled with esbuild. Only this page loads it.
- Without JavaScript or WebGL the page is a short introduction with links to the works. The best result is kept in the browser only.

## Folder structure

```text
E-Portfolio/
├── index.html              Home page
├── story.html              Story mode
├── lighting-design.html    Project page for Fly Me To The Moon (with fly-me.css and fly-me.js)
├── autofigma-appdesign.html  Project page for AutoFigma-AppDesign (with autofigma.css and autofigma.js)
├── ar-library.html         Case study for ARchive (with ar-library.css, the opening in ar-library.js, the rest in ar-case.js)
├── huawei-store.html       Case study for the Huawei store (with huawei-store.css, .js and store-light.js, store-views.js, store-drawings.js)
├── ai-meter.html           Project page for AI Meter (with meter.css and meter.js)
├── meter-app/              AI Meter's main window as it is, with sample data (a built bundle and demo.js)
├── scenes.css, scenes.js   What the case studies ARchive and Huawei store share: type, scenes that play by themselves, the five steps
├── elective-guide.html     Case study for Taylor's Free Elective Guide (with its own .css, .js and -data.js)
├── transition.css, .js     Every page: the way from page to page, loading, changing the language; the drawing behind the pages
├── stops.js                Project pages: where scrolling comes to rest
├── home.css, home.js       Home page: layout and covers; the photo, the drift and the copy button
├── fall.html, .css, .js     The falling game (with me.js, models/ and lib/)
├── story.css, story.js     Story mode: colours and layout; the pixels and the six chapters
├── app.js                  Every page: Chinese texts, language switch, fade-in
├── vercel.json             The old address of the guide
├── fonts/                  WS Pixel, used by story mode: a subset of the Fusion Pixel font (SIL OFL);
│                           Hanken Grotesk, used by the other pages, and Inter, used in the AutoFigma
│                           page's example app (both SIL OFL)
├── images/                 Pictures used by the pages
└── projects/
    ├── lighting-design/    The playable game (has its own README)
    └── choranomad-3d/      The 3D room prototype: built bundle (Vite output) plus
                            enhance.js / enhance.css (rain, wet street, extra detail)
```

Folder and file names are lowercase, with hyphens and no spaces. Windows treats `Images` and `images` as the same folder, but web servers (including Vercel) do not, so mixed case can work on your own computer and then break online.

## Changing the home page

- **Add a work**: copy an `<article>` in `index.html`, keep its text to one or two sentences, write its label (Solo or Team · what it is · year), put a real screen of it into `images/screens/` (upright, 480 × 864), choose the words of its link (`h_go_…`) and say in `data-kind` where it belongs (`best`, `products`, `tools`, `games`; several are fine). `best` is what visitors see first, so keep it to two or three. The Chinese texts are in `app.js`.
- **Add a kind**: a link in `.kinds` with its name as the address (`href="#films"`), and that name in `data-kind`.
- **Figures**: the moving figures (home page, guide, AutoFigma, ARchive, Huawei store, AI Meter) are drawn frame by frame in `design/figures.js`. `node design/figures.js [name]` writes `images/figures/` and `figures.css`; in a page they are `<i class="film look"></i>`. Every kind of work in the row of the home page has a sign, `kind-…`: an outline first, then coloured in, then two for its small move. The three in the opening of the home page wear the signs of Codex, Claude Code and Gemini (`logo` of `man` and `seated`). The covers move too: what moves is in `moves` in `design/covers.js`, and `node design/figures.js cover-guide` writes `images/covers/guide-moving.webp`. A film with `still: true` does not play by itself: the page chooses the drawing with `--n`.
- **Line drawing behind the pages**: `design/backdrop.js` draws one long line with the figure, a designer's tools and the signs of DeepSeek, Gemini, Claude Code and ChatGPT on it, in outline only and see-through, once for wide screens and once for phones. A page gets it with `<body class="lined">`; how strong it is stands in `--faint` (`transition.css`). The four signs come from `@lobehub/icons-static-svg` (MIT); the marks belong to their owners.
- **Transitions**: `transition.js` and `transition.css`, on every page. A click on a link inside the site: the figure pulls a sheet across the screen, draws a line while the next page loads, and pulls the sheet away again. The first visit starts with the same sheet. The other language is pulled in the same way (`wsWipe`, called by `app.js`). With reduced motion none of this happens, and without JavaScript the links are plain links.
- **Language of a link**: `/?lang=zh` opens the site in Chinese (the code on the Chinese poster uses it), `/?lang=en` in English. It counts like a choice made on the page (`transition.js`).
- **Covers**: `design/covers.js` draws all of them (800 × 600, the figure is the function `man`). Add a scene there and run `node design/covers.js name`; it writes `images/covers/name.webp`. Its ground is the colour of the small cards: change `CARD` there and `--card` in `home.css` together, then draw all covers and their moving versions again. The orange pixel is placed in `index.html`, not in the picture.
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
