# E-Portfolio

The personal portfolio site of **Wang Sai**, live at **https://www.silaswang.space**.

It is a small static site: plain HTML, CSS and JavaScript, with no build step. Every push to the `main` branch is deployed automatically by [Vercel](https://vercel.com). Behind it is a [back office](#back-office) for the owner.

## What is on the site

- **Home page** (`index.html`): a real photo on a line, and under the line the kinds of work: Selected, Products, AI tools, Games and About. One kind is shown at a time, so the page stays short however many works there are. The address remembers the kind (`index.html#games`), and a link to one work (`index.html#moon`) opens the right kind. Every work has one card across the column, and in it two small ones, equally high, beside a name and a line or two: its cover with a label (Solo or Team, what it is, the year) and a real screen of it (`images/screens/`). A work that has no fitting upright screen has the cover alone. The whole card is the link. The photo puts itself together from pixels once in a visit. The podcast, the videos and the blog are not works: they stand at the end of “About”, three small cards in one. All covers are drawn in one style: the same figure in black and white with one orange, and an orange pixel that hops. The bigger animations are on the project pages.
- **Project page** (`lighting-design.html`): the write-up for *Fly Me To The Moon*, with its own look (`fly-me.css`, `fly-me.js`). One rocket flies from the first scene to the last and shows the rules of the game on the way: hand control, health and speed, the second player, the energy orbs and the lap round the moon. Two scenes can be played with a mouse or a finger. A button opens the real game.
- **Project page** (`autofigma-appdesign.html`): the write-up for *AutoFigma-AppDesign*, a Claude Code skill that designs iOS apps in Figma from Behance references. It has its own look (`autofigma.css`, `autofigma.js`) and tells one idea: a fixed template makes every app look the same, while this skill has none and learns from real work each time. An artboard changes from scene to scene; the window with the conversation only comes in for the three scenes where a person and the AI really talk (`data-chat` in the markup). The conversation is condensed from the example run in the skill's repository, where all its numbers come from; only the “template skill” at the start is made up. Its eight screens are in `images/autofigma-template.webp`.
- **Project page** (`gm3-design-skill.html`): an introduction to *GM3 Design Skill*, with which AI agents design by Google's Material Design 3. One example goes through the whole page: half a sentence in a plant journal, while the phone is being unfolded. It stays; it gets lost when nobody thought of it; the answer lies in 266 pages, becomes a box with 155 notes, is asked for and tried out in a window that can be pulled wider and narrower. See [GM3 Design Skill](#project-gm3-design-skill) below.
- **Project page** (`elective-guide.html`): the UX case study of *Taylor's Free Elective Guide*, a story in four chapters that are named in the bar: why there is a site (somebody looks for the exams of one course in its syllabus, and there are 152 of them), what went wrong on the way, what people did with it, and its eight versions. The phones in it stand still, as solid things. What the words are about rises from the screen (the bar of a course, the filters, the answer of the AI), and some of it can be used. See [Taylor's Free Elective Guide](#project-taylors-free-elective-guide) below.
- **Project page** (`ar-library.html`): the UX case study for *ARchive*, a library app that shows the way to a book as a line on the floor, a group project for the course Human Computer Interaction. It starts with an overview (one sentence, three screens, who did what, time, tools), then one picture (`ar-library.js`, drawn on a canvas) that goes on while you scroll: he has found the book on his phone, the library grows around him, the line appears and he follows it. Then come the five steps of the project (a click on a step jumps there; `data-step` on a scene says which step it belongs to, shown at the top while scrolling), and after that the project in the order it happened: interviews, the problem, the persona Emma, her journey, 32 first ideas, three directions, the user flow, two storyboards, the paper prototype, what another group criticised and what changed, the grey version, three tests with their changes, the finished screens, the app to click through, the final test and a look back (`ar-case.js`). In it a scene starts when it is half visible, and its picture then plays to the end by itself, so it never stops half drawn. All numbers and statements come from the group's report; the end of the page says what the author took part in and which parts were mainly teammates' work. Everything in `images/ar-library/` is the group's own work: the paper sheets, sketches (`ideas`, `concept-*`), storyboards (`story-*`), the grey screens (`grey/`) and the finished ones (`app/`), exported from Figma. In the finished ones three small mistakes were repaired (a leftover placeholder, a cover and a book title that did not match).
- **Project page** (`huawei-store.html`): the UX case study *Huawei store: spatial interaction design* (华为零售店空间交互设计), a spatial design course project of 2025. Overview, five steps, then a visit to a real store, a survey of 30 people, two personas and their journeys, one design principle (the closer you come, the more the room answers), the plan with seven zones, four installations that react to people, two routes through the finished store, measurements and a look back. The checks were made in the 3D model, not in a real store, and the page says so. See [The store](#the-store) below.
- **Project page** (`argus-ai-usage.html`): an introduction to *QuotaWink*, formerly Argus AI Usage, an app for Mac and Windows that lives in the Mac's notch and tells with light which AI agent works, which one waits, and how much quota is left. The page is the screen of a Mac on one evening and tells the story in six acts: three agents run and one has been waiting for four minutes; why version 1 failed at the edge of one's sight; the light and the seats of 2.0; *One Reset*; the main window; privacy and power. See [QuotaWink](#project-quotawink) below.
- **Openings**: the works that are not UX case studies begin with a scene, not with a list of facts. Two short lines (`.say` in `transition.css`), and the picture plays them: he has one big job left, looks up at the notch of the Mac and throws the job to the one who has room; a sentence is typed and AutoFigma draws the screen; a phone is unfolded in the middle of a sentence; a hand opens and the rocket takes off. `--at` says when a line comes, so it keeps step with the script of the page. Below them stands, small, what it is, who made it and when (`.by`).
- **Next project** (`.onward` in `transition.css`): every page ends with the way to the next one: guide, AutoFigma, GM3 Design Skill, QuotaWink, ARchive, Huawei store, Fly Me To The Moon, and round again. ChoraNomad is not in the row.
- **English / 中文 switch**: the text is translated in the browser and the choice is remembered.
- **Fallbacks**: the home page is complete without JavaScript, and the "reduce motion" setting turns its movements off.
- **The bar** (`transition.css`): on the seven project pages the way back, the steps of the case study and the language stay at the top. `--bar` is its height; the scenes begin below it, and what scrolls fades out behind it.
- **Scrolling** (`stops.js`, the seven project pages): every page hands over its stops, the places where a picture is complete and there is something to read (`data-rest` on a scene in AutoFigma and Fly Me To The Moon, from 0 to 1; the beats and scenes in the guide, GM3, QuotaWink, ARchive and the store). Whoever goes slowly gets one stop after the other, so nothing is passed by accident; whoever goes fast, or again at once, scrolls in the normal way, as fast and as far as the hand says.
  - On touch screens the browser itself scrolls, so the page keeps to the finger. When a slow swipe lets go, the page is led to the next stop; a fast one keeps its swing and comes to rest at a stop. The body scrolls there and not the window, so nothing changes its size while the bars of the browser come and go. What stands still and can be touched is not `position: fixed` but sticks inside `.pinned`: a fixed layer would swallow the swipe. It does not use CSS scroll snapping, because Safari on phones then takes the swing out of a fast swipe.
  - On computers a page scrolls as always between two stops, and one push of a wheel or trackpad, with all its momentum, goes to the next stop at most. Going back is free.
- **Phones** (upright, up to 860px) get the computer's version fitted to the screen, not a squeezed one: the same order everywhere, words first and the picture below, with larger type. Charts keep their wide shape where they can. On low screens, and that is most phones with the bars of the browser, less important words are left out so that the picture stays large and whole. The scripts measure the places (`stand` in `autofigma.js`, `--under` in `fly-me.js`). Phones held sideways (up to 520px high) have an arrangement of their own, in which every screen is whole below the bar.
- **Old addresses**: the guide was called *Guider* until December 2026. `vercel.json` sends `/elective-guider.html` to the new page, `home.js` does the same for `index.html#guider`. AI Meter became Argus AI Usage in the same month and QuotaWink after that: `/ai-meter.html` and `/quotawink` lead to its page, which is still `/argus-ai-usage.html`. Two small games, *All the Way Down* and *One Pixel*, were on the site until December 2026; their addresses lead to “Games”.
- **Visitor stats**: the site's own ones are in the [back office](#back-office). [Vercel Web Analytics](https://vercel.com/docs/analytics) is on every page as well, with two script tags; it also has to be switched on once in the Vercel dashboard (project → Analytics → Enable).
- **Nothing jumps while a page loads**: `html.unready`, set in the head of a page, hides it until its last script has put everything in its place (`wsReady` in `transition.js`), but for two and a half seconds at most. `app.js` also sees to it that no paragraph ends with two or three characters on a line of their own.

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

## Project: GM3 Design Skill

A skill for AI agents: Google's 266 pages about Material Design 3, condensed into 155 short notes, and a way to open only the few that a question needs. It lives in its own repository, [ws0325/gm3-design-skill](https://github.com/ws0325/gm3-design-skill). It is an independent project, not endorsed by Google, and the page says so.

The page is `gm3-design-skill.html` with `gm3.css` and `gm3.js`, on the scenes it shares with the case studies (`scenes.js`).

- **The journal** is the example from the skill's README. Its plants are taken from the drawing there (`art/continuity.svg`, CC BY 4.0); the rest is drawn again in HTML, so it can be typed in, unfolded and pulled. The app does not exist.
- **The box** is drawn on a canvas and holds as many cards as there are notes, in their real order: `STARTS` says at which card a group begins, and the numbers in `QUESTIONS` where the cards stand that come out. What the cards say is what the notes say, in short. When the notes change, change `PAGES`, `NOTES`, `STARTS` and `QUESTIONS`.
- **The sizes** are the ones from the notes: two columns from 840 dp, 64 dp in the guidelines and 68 dp in the specs for a message with two lines.

## Project: Taylor's Free Elective Guide

A bilingual guide to 152 free electives at Taylor's University, with an AI chat and a community. The portfolio holds only the case study. The site itself runs on its own at [taylor-free-elective-guider.vercel.app](https://taylor-free-elective-guider.vercel.app), because it needs a server and a database, and its repository is private.

The page is `elective-guide.html` with `elective-guide.css` and `elective-guide.js`, on the scenes it shares with ARchive, the Huawei store, GM3 and QuotaWink (`scenes.js`). Every picture has one movement that explains something. It plays once when somebody gets there, and then the picture stays as it is.

- **The numbers**: `elective-guide-data.js` holds the course list and the site's anonymous statistics, both copied on 24 December 2026. The chart of page views shows 10 to 26 November, the time around the two openings of course registration; the circles in “They came to look things up” are totals from 10 November to 23 December.
- **The syllabi**: the same file holds how long each of the 152 syllabi is and where its table with the assessments stands, and the syllabus of Introduction to Accounting, line by line. Its words are there up to that table; of the rest only their lengths, because the syllabi belong to the university. `typeset` in `elective-guide.js` sets it on pages, and the magnifying glass draws what lies below it again, larger.
- **The phones**: the body is one picture with a hole where the screen is, `phone.webp`. `design/phone.js` models it in Three.js: one outline, moved outwards for the black edge and the metal, so the edge is equally wide on the sides and round the corners. The screen lies behind the hole as a plane in the same perspective (`.phone` in `elective-guide.css`). `--w` is the width of a phone and `--u` one point of its screen. A `.lift` lies flat on the screen and rises with `.up`. For another angle change it in both files.
- **The screens** are in `images/elective-guide/`, one per language (`-en`, `-zh`); the page shows the set that matches the language switch. `v1` to `v8` are the versions 1.0 to 3.0 and `down-*` the evening the AI was down: each comes from the site's own code of that day, run with sample data. `bug-*` and `community-1-*` are older versions the text tells about. The numbers of the versions were given for this page; the days are those of the releases. The list with the filters is a small working copy built from the data, and it never contacts the real site. Names, posts and the AI answers are samples. Without JavaScript the page still shows all the text and screens.

## Project: QuotaWink

The app lives in its own repository, [ws0325/quotawink](https://github.com/ws0325/quotawink) (GNU AGPL v3). It used to be called Argus AI Usage, and before that AI Meter. The page keeps its old address `argus-ai-usage.html`, with `argus.css` and `argus.js`, on the scenes it shares with the case studies (`scenes.js`). `argus.js` has a comment on every scene that says what its picture shows. The page shows the app in two ways:

- **The notch** is drawn again in HTML after the app's own code (`mac/Island*.swift`, version 2.0.0): the same sizes, colours, words and springs, the seats beside the camera (left first), the three styles, the pill, the eyes in the menu bar and the three pages of the panel with their five gauges. `notch.js` builds it and hears the mouse, a finger and the keys; `argus.js` says what it does in a scene (`pose`, `tell`). `old: true` shows it with the green rings of 1.x. Whoever uses it comes first, and the story goes on around it. Where the next project is on the page, it is gone.
- **The light** (`light.js`) is the filament and its glow: pictures drawn once on a canvas, in Display P3 where the screen has it, and then only their opacity changes. `STATES` has the rhythms of the nine states; `wsLight.at(state, t)` gives the curve that the page draws.
- **The main window** is the real one, in [`argus-app/`](argus-app/): the front end of version 2.0.0. Two things were changed: the path of its icon, and *One Reset* does not name the person who announces, because the announcement in the sample is made up. The sidebar and the toolbar are native in the app, so `window.js` and `window.css` draw them and speak with the pages like the Mac does. In place of the app's local service `demo.js` answers with a made-up ledger and one fixed moment (28 December 2026, 23:12:48), so nothing is read from the visitor's computer and nothing is saved. `?zh` opens it in Chinese, `argusLanguage()` changes the language later, `argusGo(route)` opens a page. `THIRD_PARTY.md` names the libraries inside.
- **It is an app for computers**, and the page says so on every screen. On upright phones and tablets the edge of a Mac's screen with its menu bar lies below the bar, and the notch hangs from it. On phones the main window is a picture of the window on a computer (`images/argus/`), and the three highlights have pictures of their own: the accounts, the two sums, the year and the share card.
- **The numbers** belong to one sample ledger: three plans, $60 a month, $204 at API prices, 3.4×. The next reset is 08:47:12 away, in the story and in the window. CPU, power and memory are the measured values from the app's repository.

To bring in a newer version: build the front end of the app into one script and one style sheet, put them here as `app.js` and `app.css`, and change `/mark.svg` to `mark.svg`. Whoever changes the ledger in `demo.js` has to change `TOOLS` and `ALL` in `notch.js`, `YEAR` and the sums in `argus.js`, the texts and the four pictures in `images/argus/` as well. The signs of the tools in `images/meter/` come from [@lobehub/icons-static-svg](https://github.com/lobehub/lobe-icons) (MIT), like in the app.

## The store

The rooms in `huawei-store.html` are pictures from a 3D model (Blender), but the light in them is not: it changes while a figure walks through.

- **One picture per state**: for every view there is a line drawing (`-ink`), the room (`-off`, and `-on` with every lamp lit) and a small map with the light of each lamp by itself (`-map`), in `images/huawei-store/`. `store-light.js` mixes them on the graphics card, so any lamp can be bright or dark at any moment, and lets the colour spread over the drawing when a room appears. A room that is not on the screen is not painted. Without WebGL the finished picture is shown.
- **Figures in the room**: `store-views.js` holds the camera of each view, so a place in the store (in metres) becomes a place in the picture. Figures get the right size, stand behind what is nearer, and light up what they come close to. The names end in `-l` (wide) and `-u` (upright, for phones).
- **`huawei-store.js`** is the page: who walks where, which lamp answers whom, the survey, the journeys and the plan. `store-drawings.js` draws the scenes that are ink only: the street of shops, the four distances, the measurements.
- **`scenes.js` and `scenes.css`** are shared with ARchive, the guide, GM3 and QuotaWink: a scene stays in place while its picture plays, starts when it is half visible and plays to the end by itself.
- **The numbers**: the survey ran from 28 May to 10 June 2025 with 30 answers, 27 of them from people between 18 and 25. `ANSWERS` in `huawei-store.js` holds only the group each person belongs to, no names or texts. Widths and heights are measured in the model. The distances in the design principle come from Edward T. Hall, *The Hidden Dimension* (1966).

## Back office

`/admin/` is for the owner only: who came to the site, and the site's settings. It is in Chinese and works on phones.

- **What it shows**: views and visitors over time; for every page how many people get to each part, how many seconds they stay there and what they click, with the clicks drawn on the page itself; every single visit from start to end; where people come from; who is on the site right now; whether the site answers, how fast it is and which errors visitors ran into.
- **What it changes**: which works the home page shows, in which order, which are among the selected ones, and the words on their cards. It also makes links with a name (`/?from=…`) and a QR code, so a visit says which CV or post it came from.
- **What is counted** (`visits.js`, on every page): the pages opened, the seconds at each part (`data-scene`, `data-act` and the like), clicks, errors and loading times. No names, no cookies, no IP addresses: a visitor is a random number in the browser. Not counted: the owner's devices, robots, browsers that ask not to be tracked, and every address other than the real one, so nothing is counted while you work on your own computer (`localStorage.wsTest = 1` switches it on there).

How it is put together:

- **`api/`**: three functions at Vercel. `visit.mjs` takes what `visits.js` sends, `works.mjs` gives the home page its settings, `office.mjs` signs the owner in and passes on what the pages of the back office ask. The session is in cookies that scripts cannot read.
- **`backend/`**: the database at [Supabase](https://supabase.com). `schema.sql` makes the tables and the few functions that are open to the web; the tables themselves are not. `clock.sql` looks every ten minutes whether the site answers, tidies up, and so also keeps the free project awake. `owner.ts` is an Edge Function that makes the one account, once, with a code.
- **`admin/`**: the pages, one file each, plain modules without a library. `names.js` says what the short names in the data mean: when a heading on a page changes, change it there too.
- **To set it up again**: make a Supabase project, run `schema.sql` and `clock.sql`, deploy `owner.ts` as the function `owner` without JWT check, write the address and the publishable key of the project into `api/_base.mjs`, and put the SHA-256 of a code of your own (capital letters and digits) into `folio.setup`. The first visit to `/admin/` then asks for that code, an email address and a password.

If the database does not answer, visitors do not notice: the pages stay as they are written.

## Folder structure

```text
E-Portfolio/
├── index.html              Home page
├── lighting-design.html    Project page for Fly Me To The Moon (with fly-me.css and fly-me.js)
├── autofigma-appdesign.html  Project page for AutoFigma-AppDesign (with autofigma.css and autofigma.js)
├── gm3-design-skill.html   Project page for GM3 Design Skill (with gm3.css and gm3.js)
├── ar-library.html         Case study for ARchive (with ar-library.css, the opening in ar-library.js, the rest in ar-case.js)
├── huawei-store.html       Case study for the Huawei store (with huawei-store.css, .js and store-light.js, store-views.js, store-drawings.js)
├── argus-ai-usage.html     Project page for QuotaWink, formerly Argus AI Usage (with argus.css, argus.js, its notch, notch.js, and its light, light.js)
├── argus-app/              The main window of QuotaWink as it is, with sample data (a built bundle and demo.js)
├── scenes.css, scenes.js   What the case studies, GM3 and QuotaWink share: type, scenes that play by themselves, the five steps
├── elective-guide.html     Case study for Taylor's Free Elective Guide (with its own .css, .js and -data.js)
├── transition.css, .js     Every page: the way from page to page, loading, changing the language; the drawing behind the pages
├── stops.js                Project pages: where scrolling comes to rest
├── home.css, home.js       Home page: layout and covers; the photo, the drift and the copy button
├── app.js                  Every page: Chinese texts, language switch, fade-in, the ends of paragraphs
├── works.js, visits.js     Every page: the settings from the back office; what is counted for it
├── admin/, api/, backend/  The back office: its pages, its functions, its database
├── design/                 Scripts that draw the covers, the figures and the phones (not part of the site)
├── vercel.json             Where old addresses lead, and the headers of the back office
├── fonts/                  Hanken Grotesk, used by all pages, and Inter, used in the example apps of
│                           AutoFigma, QuotaWink and GM3 (both SIL OFL)
├── images/                 Pictures used by the pages
└── projects/
    ├── lighting-design/    The playable game (has its own README)
    └── choranomad-3d/      The 3D room prototype: built bundle (Vite output) plus
                            enhance.js / enhance.css (rain, wet street, extra detail)
```

Folder and file names are lowercase, with hyphens and no spaces. Windows treats `Images` and `images` as the same folder, but web servers (including Vercel) do not, so mixed case can work on your own computer and then break online.

## Changing the home page

- **Add a work**: copy an `<article>` in `index.html`, keep its text to one or two sentences, write its label (Solo or Team · what it is · year), put a real screen of it into `images/screens/` if it has a fitting one, otherwise leave the `<img class="real">` out and the cover stands alone (upright, 480 × 864; of an app for phones the whole screen, 480 × 1043, with `class="real phone"`: it stands there in the shape of a real phone. `shot-en` and `shot-zh` for one in each language; nothing in it may be cut off), choose the words of its link (`h_go_…`) and say in `data-kind` where it belongs (`best`, `products`, `tools`, `games`; several are fine). `best` is what visitors see first, so keep it to two or three. The Chinese texts are in `app.js`. To hide a work, move it or change its words, use the back office; for that a new work also needs a line in `NAMES` (`works.js`) and in `WORKS` and `PAGES` (`admin/names.js`).
- **Add a kind**: a link in `.kinds` with its name as the address (`href="#films"`), and that name in `data-kind`.
- **Figures**: the moving figures (home page, guide, AutoFigma, GM3, QuotaWink, ARchive, Huawei store) are drawn frame by frame in `design/figures.js`. `node design/figures.js [name]` writes `images/figures/` and `figures.css`; in a page they are `<i class="film look"></i>`. In a scene they are fetched when somebody gets near, and a figure fades in once it has arrived completely. Every kind of work in the row of the home page has a sign, `kind-…`: an outline first, then coloured in, then two for its small move. The three in the opening of the home page wear the signs of Codex, Claude Code and Gemini (`logo` of `man` and `seated`). The covers move too: what moves is in `moves` in `design/covers.js`, and `node design/figures.js cover-guide` writes `images/covers/guide-moving.webp`. A film with `still: true` does not play by itself: the page chooses the drawing with `--n`.
- **Icon of the site** (tabs, bookmarks, home screens): `node design/icon.js` writes `icon.svg`, `favicon.ico` and `apple-touch-icon.png`.
- **Line drawing behind the pages**: `design/backdrop.js` draws one long line with the figure, a designer's tools and the signs of DeepSeek, Gemini, Claude Code and ChatGPT on it, in outline only and see-through, once for wide screens and once for phones. A page gets it with `<body class="lined">`; how strong it is stands in `--faint` (`transition.css`). The four signs come from `@lobehub/icons-static-svg` (MIT); the marks belong to their owners.
- **Transitions**: `transition.js` and `transition.css`, on every page. A click on a link inside the site: the figure pulls a sheet across the screen, draws a line while the next page loads, and pulls the sheet away again. The first visit starts with the same sheet. The other language is pulled in the same way (`wsWipe`, called by `app.js`). With reduced motion none of this happens, and without JavaScript the links are plain links.
- **Covers**: `design/covers.js` draws all of them (800 × 600, the figure is the function `man`). Add a scene there and run `node design/covers.js name`; it writes `images/covers/name.webp`. Its ground is the colour of the small cards: change `CARD` there and `--card` in `home.css` together, then draw all covers and their moving versions again. The orange pixel is placed in `index.html`, not in the picture.
- **The photo** is `images/me/hello.webp` (transparent background).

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
