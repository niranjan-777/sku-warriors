# SKU WARRIORS — Anantapur School & SKUCET 3D Arcade Fighter

A **FightKaro-style 3D stylized arcade fighting game** built with **Three.js + React + Vite + Socket.IO** — inspired by **Anantapur / Rayalaseema Telugu culture, Raw Indian School courtyards, EEE Electrical Engineering labs, and SKUCET A/B/C Blocks**.

---

## What's Inside

1. **Smart Photo-Reference → 3D Caricature Builder (`/dev-admin.html`)**
   - Upload any face photo of yourself, friends, or teachers in the Private Developer Studio:
     - Auto-detects skin tone, hair color, and facial hair.
     - Wraps a **cel-shaded stylized 3D spherical-UV caricature texture (~20 KB)** seamlessly onto the sculpted 3D head mesh (with crop zoom, alignment & blend sliders!).

2. **3D Electrical Instruments in Hands + High-Voltage Skills & VFX**
   - **Weapons:** ⚡ **440V Line Tester / Screwdriver** (glowing neon bulb), ⚡ **Insulated Pliers ("Piller" / Wire Cutter)**, ⚡ **Digital Multimeter & Probes**, ⚡ **450°C Hot Soldering Iron**, and ⚡ **High-Tension Copper Wire Coil**.
   - **3D Electric VFX:** Jagged 3D branching lightning arcs (`electric_arc`), electromagnetic overload spheres (`overload_dome`), molten soldering spark showers (`spark_shower`), and 11kV substation beams.

3. **Male & Female 3D Warriors in Raw Indian Cultural & School Attire**
   - **Female 3D Outfits & Ornaments:** **Chudidar / Salwar Kameez + Flowing Dupatta**, **Indian ZP High School Uniform + Pinned V-Dupatta & ID Card**, **Rayalaseema Langa Voni (Half-Saree / Pattu Pavadai)** with golden zari border, and **Traditional Silk Saree** — plus **twin oiled braids with school ribbons**, **long jada with Jasmine *Mallepuvvu* Gajra**, **Forehead Bindi (Bottu)**, **Golden Jhumkas**, and **Glass Bangles**!
   - **Authentic Anantapur / Rayalaseema Telugu Slang Voices & Live In-Match Taunts (`1`–`4`)**!

4. **Raw Indian School, 11kV EEE Transformer Yard & SKUCET Arenas**
   - **Anantapur ZP High School Courtyard** (whitewashed ochre veranda, brass school bell, outdoor Telugu chalkboard, Neem tree & stone *rachabanda*, student cycles, fluttering tricolor, dusty ground + interactive center **Brass School Bell Stun** hazard!).
   - **EEE 11kV Transformer Yard** (oil-cooled 11kV transformer, sparking HV bushings, R-Y-B 3-phase switchgear panels + interactive center **440V Panel Zap** hazard!).
   - **SKUCET A-Block, B-Block & C-Block Outer Corridors** + **Photo-to-3D-Animated-Theme Converter**.

5. **FightKaro Web Experience Upgrades**
   - **Cinematic Split-Screen VS Intro** & **Slow-Motion K.O. Close-Up Camera Replay**
   - **"నేటి సవాల్ • Today's Campus Mudda"** Daily Special-Rules Challenges
   - **SKU Coins, Campus Rank Progression** (*ZP School Kid → Campus Fresher → EEE Lab Topper → Rayalaseema Legend*) & **Unlockable Super Styles** (*440V High-Tension Arc, Anantapur Solar Agni, Substation Overload*)
   - **Separate Private Developer Web App (`/dev-admin.html`)** — completely separated from the public player app (`index.html`), protected by Developer Passcode (default: `SKU777`).

---

## Run & Open

```bash
npm install
npm run dev:all
```

- **Public Player Game:** `http://localhost:5173/` *(or `https://niranjan-777.github.io/sku-warriors/`)*
- **Separate Private Developer Web App:** `http://localhost:5173/dev-admin.html` *(or `https://niranjan-777.github.io/sku-warriors/dev-admin.html` — Passcode: `SKU777`)*
