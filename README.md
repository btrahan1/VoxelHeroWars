# Voxel Hero Wars

An epic 3D browser-based fantasy auto-battler and hero collector RPG powered by **Three.js** and procedural voxel character rigs with smooth cinematic magical VFX.

---

## 🌟 Key Features

1. **Strongford Citadel Town Square (3D Interactive Capital):**
   - Full 3D citadel fortress with 4 corner bastion watchtowers, glowing windows, stone curtain walls, and central royal keep.
   - Paved marble plazas, twin water fountains with particle jets, voxel fantasy trees in stone planters, and flower beds.
   - 140+ ambient drifting firefly particles and warm flickering streetlights.
   - 5 interactive 3D landmarks with floating billboard badges:
     - 🔮 **Soul Atrium:** 3-tier hexagonal marble dais with orbiting planetary rings and elemental crystals.
     - 🌌 **Campaign Portal:** Obsidian stargate with ancient glowing runes and swirling cosmic energy vortex.
     - ⚔️ **PvP Arena Gate:** Colosseum battlements, crossed golden broadswords, crimson banners, and training dummies.
     - 🛒 **Merchant Bazaar:** Striped awning stall, potion flasks, crates, and gold coin treasure chests.
     - 🎈 **Valkyrie Airship Dock:** Steampunk dirigible with spinning brass propellers moored to a launch gantry.

2. **The 5 Signature Heroes:**
   - 🛡️ **Sir Galahorn (Frontline Tank):** Sunforge Paladin with radiant golden tower shield & *Aegis of the Sun*.
   - 🪓 **Kragmor the Ironhide (Brawler DPS):** Orc Berserker wielding twin battleaxes with *Earthshaker Slam*.
   - 🔥 **Ignis the Cinder Weaver (Mage DPS):** Pyromancer Archmage casting *Cataclysmic Solar Vortex*.
   - 🏹 **Lyra Swiftwind (Ranger DPS):** Elven Scout with *Arrow Storm Barrage*.
   - ✨ **Aurelia the Star Seer (Support / Healer):** Celestial Priestess with *Starlight Benediction*.

3. **Hero Progression, Equipment & Evolution:**
   - **6-Slot Interactive Equipment Grid:** Equip weapons, armor, pauldrons, rings, and boots.
   - **Rank Quality Promotion:** Advance heroes from *Grey → Green → Blue → Violet → Orange*.
   - **Star Evolution:** Collect Soul Stones to evolve heroes from 1★ to 6★ Absolute Star.
   - **Leveling & Skill Upgrades:** Upgrade skills with kingdom gold and level up using EXP Potions.
   - **Reset to Level 1 Button:** Dedicated reset feature to test leveling from scratch.

4. **Tower of Ascension (Endless Spire Gauntlet):**
   - 25 Celestial Floors with escalating difficulty and milestone Boss Trial Chambers (Floors 5, 10, 15, 20, 25).
   - **Persistent Squad Endurance:** Hero HP and Ultimate Energy carry over between floors. Knocked-out heroes stay fallen unless revived with an *Elixir of Life*.
   - **Roguelike Divine Relic Blessings:** Choose 1 of 3 divine relics every 3 floors to empower the squad.
   - **Tower Vault Shop:** Spend Tower Coins on Soul Stones, EXP bundles, and resurrection elixirs.

5. **Campaign Mission Map:**
   - Topological chapter map with 8 winding mission nodes, 3D live mob inspector, and star milestone chests.

6. **5v5 Real-Time Auto-Battle Engine:**
   - Real-time ATB attack cycles driven by hero Speed stats.
   - 3D floating combat text (crits, damage, heals) and overhead health/energy gauges.
   - Bullet-time cinematic camera zoom during Ultimate ability activations.
   - Post-battle victory/defeat screen with squad DPS & healing breakdown meters.

7. **Data Persistence (`localStorage`):**
   - Auto-saves all hero levels, equipment, currencies, campaign stages, and tower progress.
   - Settings modal with save status, Force Save, Reset to Lv.1, and JSON save export.

---

## 🚀 Running Locally

You can run Voxel Hero Wars using the included PowerShell lightweight HTTP server or any local static server:

```powershell
# Using the built-in server script:
powershell -ExecutionPolicy Bypass -File server.ps1 -Port 5150

# Or using Python:
python -m http.server 5150

# Or using Node:
npx serve .
```

Open your browser to: **`http://localhost:5150/`**

---

## 🛠️ Tech Stack

- **Graphics:** [Three.js](https://threejs.org/) (WebGL 3D Engine + OrbitControls)
- **Audio:** Web Audio API (procedural real-time synthesized sound effects & retro fantasy chimes)
- **UI:** Modern HTML5 / CSS3 (CSS Grid, Flexbox, Glassmorphism, CSS Custom Properties)
- **Architecture:** Vanilla ECMAScript 6+ OOP
