# SKU WARRIORS — SKUCET Anantapur 3D Arcade Fighter

A **FightKaro-style 3D stylized arcade fighting game** built with **Three.js + React + Vite + Socket.IO** for **SKUCET (Sri Krishnadevaraya University College of Engineering and Technology), Anantapur** — featuring **3D Humanoid Warriors**, a **3D Officiating Referee**, **A-Block / B-Block / C-Block** 3D outer-corridor stages, a **Passcode-Locked Developer 3D Studio**, **Custom Audio + Telugu Text-to-Audio (TTS)**, and **Online 1v1 Room IDs (`SKU-XXXX`)**.

---

## Key Features

1. **FightKaro-Style 3D Stylized Avatars (No Pasted 2D Face Photos!)**
   - Full **Three.js 3D PBR articulated humanoid characters** with sculpted 3D heads, jawlines, noses, eyes, eyebrows, 3D hairstyles (`spiky`, `fade`, `side_part`, `curly`, `ponytail`, `bun`, `buzz`), 3D facial hair (`stubble`, `mustache`, `handlebar`, `goatee`, `full_beard`), body builds (`athletic`, `muscular`, `heavy`, `lean`), 3D outfits (`varsity`, `hoodie`, `kurta`, `armor`, `street`, `martial`, `referee_stripes`, `faculty_safari`), 3D eyewear/accessories, and 3D weapons/props.
   - Real-time 3D WebGL bust portraits across all roster cards, HUDs, tournament brackets, and online rooms.
   - Optional custom `.glb` / `.gltf` 3D character model loading support.

2. **Live 3D Referee Avatar**
   - Officiates behind the battle lane on the SKUCET 3D veranda walkway!
   - Raises arm on Round Intro, chops arm down with a whistle on **`FIGHT!`**, tracks fighters dynamically, reacts shocked during **Super Moves**, waves arms on **`K.O.!`**, points to the winning warrior, and speaks custom **Telugu TTS / audio calls**.

3. **Separate Developer-Only 3D Studio (`/#/dev-studio`)**
   - Hidden from regular players on the public game UI.
   - Open via **`/#/dev-studio`** (or press **`Ctrl + Shift + D`**) and unlock with the Developer Passcode (default: **`SKU777`**, changeable in Studio → *Publish & Security*).
   - Includes a **360° 3D Turntable Sculptor** for both **3D Fighter Avatars** and the **3D Referee Avatar**, plus **SKUCET 3D Arenas & Photo-to-Theme Converter**, **Signatures & Supers**, **3D VFX**, and **1-Click `game-data.json` Global Publish**.

4. **All Battle Modes**
   - **VS Computer (AI):** Easy / Medium / Hard
   - **Local 1v1:** 2 players on the same keyboard + mobile touch controls
   - **Story / Tournament Bracket:** Conquer **A-Block → B-Block → C-Block**
   - **Online 1v1 Room IDs:** Create & share `SKU-XXXX` room codes with friends (Socket.IO server)

---

## Run Locally

```bash
npm install
npm run dev:all
```
- **Public Game:** `http://localhost:5173/`
- **Developer-Only 3D Studio:** `http://localhost:5173/#/dev-studio` *(Default Passcode: `SKU777`)*
