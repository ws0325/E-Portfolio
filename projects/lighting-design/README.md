# Fly Me To The Moon

A game you play with your bare hands. The webcam follows them, and a rocket follows you: collect two energy orbs, fly once round the moon, and bring the energy home. A UFO tries to stop you.

It began as a team project for ISD 60504 at Taylor's University, made with p5.js and ml5.js. The team's repository is [Ko0808/p5Projection](https://github.com/Ko0808/p5Projection); it also holds the projection-mapping version. This folder is the version for the portfolio: the same rules and characters, redrawn, and playable by one person without a camera.

## How to play

| | Rocket | UFO |
|---|---|---|
| Camera | The wrist steers, open fingers fly, a pinch drifts | A second hand: up and down, pinch to fire |
| Mouse | The rocket follows the mouse (or the arrow keys) | <kbd>W</kbd> <kbd>S</kbd> move, <kbd>Space</kbd> fires |
| Touch | Put a finger down and drag | The computer |

If nobody flies the UFO, the computer does. <kbd>M</kbd> is sound on/off, <kbd>Esc</kbd> goes back to the menu, <kbd>B</kbd> swaps the sky (see `tools/BACKGROUND_TEXTURE_GUIDE.md`).

## Rules

| What happens | What it does |
|---|---|
| Meteorite | −15 health |
| Laser | −10 health |
| An orb explodes near the rocket | −30 health |
| Energy orb | +50% energy |
| One lap round the moon | Health back to 100, then the way home begins |
| No health left | Back to Earth with an empty tank |
| Home with 100% energy | Mission success; with less it is a failure |

Top speed is as high as the health, but never below half. The UFO can fire every four seconds. If the tank is not full after the moon, three more orbs come by on the way home.

## Files

| File | What is in it |
|---|---|
| `index.html`, `game.css` | The page and all text on it |
| `text.js` | Every word, in English and Chinese |
| `sketch_260227b.js` | The game: rules, phases, controls, the frame loop |
| `Player2.js` | UFO, laser, meteorite, orb, spark |
| `look.js` | How things are drawn, and the turned world for upright phones |
| `hands.js` | Camera and hand tracking; ml5 is only loaded when the camera is chosen |
| `sound.js` | Music and sounds |
| `tools/` | Generator for a sky of your own |

The world is always 1600 units long, so the flight takes the same time on every screen. On an upright phone the whole world is turned and the rocket flies up.
