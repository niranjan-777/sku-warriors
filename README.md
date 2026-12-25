# SKU WARRIORS — SKUCET Anantapur Arcade Fighter

A **FightKaro-style 2D arcade fighting game** built for **SKUCET (Sri Krishnadevaraya University College of Engineering and Technology), Anantapur** — featuring **A-Block**, **B-Block**, and **C-Block** outer-corridor arenas, a full **Developer CMS Studio**, **Photo-to-Animated-Theme Converter**, **Custom Audio + Telugu Text-to-Audio (TTS)**, and **Online 1v1 Multiplayer via Room IDs (`SKU-XXXX`)**.

---

## Features Built

1. **Game Modes**
   - **VS Computer (AI):** Easy, Medium, and Hard difficulty
   - **Local 1v1:** 2 players on the same keyboard + toggleable mobile touch controls
   - **Story / Tournament Bracket:** Conquer **A-Block → B-Block → C-Block**
   - **Online 1v1 Room IDs:** Create a live room (`SKU-4821`), share the ID or `?room=SKU-4821` link with your friend, pick custom fighters & arenas, chat with quick Telugu taunts, and fight in real time (Socket.IO)

2. **Developer / Custom CMS Studio (`CMS Studio` button or `/#/cms`)**
   - **Characters & Audio:** Add/clone/edit/delete fighters, upload face photos, customize outfits, accessories, campus props (chappal, laptop, record book, cricket bat, wrench, mic), colors, aura, stats, and moves.
   - **SKUCET Themes & Photo Converter:** Pre-built **A-Block**, **B-Block**, **C-Block**, and **Night Fest** outer corridors. Upload *any* real corridor photo and transform it into an **animated, stylized theme** (`Anime / Cel-Shaded`, `Cyberpunk Neon`, `Anantapur Sunset`, `Desi Retro Poster`, `Comic Halftone`, `Dramatic Dusk`, `Enhanced Photo`) with live sunbeams, sparks, leaves, rain, cyber rain, confetti, parallax, and cheering student crowd silhouettes!
   - **Signatures & Super Moves Library:** Create custom moves with damage, range, knockback, cooldown, callout banner text, and linked VFX.
   - **VFX Effects Library:** Create projectile, laser/lightning beam, shockwave, and tornado effects with custom colors, screen shake, and particle counts.
   - **Export / Import JSON:** Back up your entire custom roster, photos, themes, audio, and moves as a JSON file, or reset to defaults anytime.

3. **Dual Audio System + Telugu Text-to-Speech (TTS)**
   - Every fighter has **7 voice/sound events**: `intro`, `attack`, `hit`, `signature`, `super`, `win`, `loss`.
   - For each slot, choose **Telugu TTS** (Web Speech API `te-IN` with rate/pitch + live Telugu voice tester), **Custom Audio Clip Upload** (`.mp3`/`.wav`/`.ogg`), or **Both**!
   - Built-in procedural Web Audio arcade SFX (punches, kicks, blocks, jumps, specials, KO) and optional battle beat music.

---

## How to Run Locally

1. Install **Node.js (LTS v20+)** if not already installed: https://nodejs.org
2. Open a terminal inside this folder and install packages:
   ```bash
   npm install
   ```
3. Run **both** the frontend and the Online Multiplayer Room server together:
   ```bash
   npm run dev:all
   ```
   - Game website: `http://localhost:5173`
   - Multiplayer Room server: `http://localhost:3001`

### Production Build
```bash
npm run build
npm start
```
In production, `server/index.js` serves both the built React app (`dist/`) and the live Socket.IO room server from a single port (`PORT`, default `3001`), so deploying to **Render**, **Railway**, or **Fly.io** lets you and your friends play online from anywhere with Room IDs!

---

## Controls

| Action | Player 1 (and Online / vs AI) | Player 2 (Local 1v1) |
|---|---|---|
| Move / Jump / Crouch | `W` `A` `S` `D` *(or Arrow keys in 1P/Online)* | Arrow Keys |
| Block | `E` | `Right Shift` |
| Light Attack (Punch) | `F` | `K` |
| Heavy Attack (Kick) | `G` | `L` |
| Signature Move | `H` | `;` |
| Super Move (at 100% Meter) | `J` | `'` |

*(Mobile / touch screens also have an on-screen **Touch Controls** toggle right above the arena.)*
