# 🎮 Background Texture Guide

## Features

### 1. **Earth & Moon Edge Textures** 🌍🌕
- **Left edge**: Earth texture (`image/earth.png`), where Player 1 starts
- **Right edge**: Moon texture (`image/moon.png`), the mission target
- After the orbit animation the game flips direction, and the rocket flies back to the Earth side

### 2. **Background Image Texture Support** 🖼️
- By default the game draws `image/background.jpeg` behind everything
- Press **B** to use `image/bg-texture.png` instead, if you made one. Press it again to go back

## How to Use

> Paths in this guide are relative to the game folder (`projects/lighting-design/`). This guide and the generator live in its `tools/` subfolder.

### Set up a custom background texture:

1. **Generate a texture**:
   - Open `tools/generate-bg-texture.html` in your browser
   - Click one of the texture generation buttons:
     - Grid Texture (classic cyberpunk grid)
     - Starfield Texture (cosmic space effect)
     - Glitch Texture (digital error aesthetic)
     - Neon Texture (neon glow effect)
   - The PNG file downloads as `bg-texture.png`

2. **Move the file**:
   - Move the downloaded `bg-texture.png` into the game's `image/` folder, so it ends up at `image/bg-texture.png` (one level above `tools/`)

3. **Use it in the game**:
   - Open the game (`index.html`) and press **B**

### Keyboard Shortcuts:
- **B** - Switch between the default sky and `image/bg-texture.png`

## File Structure

```
lighting-design/
├── index.html                      (Main game)
├── look.js                         (Drawing code, including the sky)
├── image/
│   ├── background.jpeg             (Default background)
│   ├── earth.png, moon.png         (Edge textures)
│   └── bg-texture.png (optional)   (Your custom background)
└── tools/
    ├── generate-bg-texture.html    (Texture generator)
    ├── CREATE_BG_TEXTURE.js        (Alternative generation script, run from the browser console)
    ├── BACKGROUND_TEXTURE_GUIDE.md (This guide)
    └── libraries/p5.min.js         (p5.js copy used by the generator page)
```

## Customization

### Use Your Own Image:
1. Create a PNG image (512x512 or 1024x1024 recommended; it is stretched to fill the screen)
2. Save it as `bg-texture.png` in the `image/` folder
3. Reload the game and press **B**

## Technical Details

The sky is drawn in `look.js`. The default sky is made from `image/background.jpeg`; `image/bg-texture.png` is only loaded the first time you press **B**.

## Troubleshooting

**Custom texture not showing?**
- Check that the file is at `image/bg-texture.png` and the filename is exactly `bg-texture.png`
- Make sure the texture is switched on (press **B**)
- Check the browser console (press F12) for errors

## Credits
Generated with custom p5.js texture generation tools.
