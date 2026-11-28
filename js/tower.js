/**
 * tower.js - Voxel Hero Wars: Tower of Ascension (Endless Spire Gauntlet)
 * 
 * Features:
 *  - 25 Celestial Floors of escalating difficulty & enemy formations
 *  - Persistent Squad Endurance: Hero HP and Ultimate Energy carry over between floors!
 *  - Knockout Mechanics: Fallen heroes stay dead unless revived with an Elixir of Life
 *  - Roguelike Relic Blessings: Choose 1 of 3 divine relics every 3 floors
 *  - Milestone Boss Floors (Floors 5, 10, 15, 20, 25) with colossal enemies & golden vaults
 *  - Dedicated Currency: 🗼 Tower Coins / Ascension Emblems
 *  - Tower Vault Shop: Redeem coins for Hero Soul Stones & Resurrection Elixirs
 */

class TowerOfAscension {
    constructor() {
        this.currentFloor = 1;
        this.highestFloorCleared = 0;
        this.towerCoins = 650;
        this.isRunActive = true;

        // Persistent Hero Endurance States
        this.heroStates = {
            galahorn: { hpPct: 1.0, energy: 30, isFallen: false },
            kragmor:  { hpPct: 1.0, energy: 25, isFallen: false },
            ignis:    { hpPct: 1.0, energy: 20, isFallen: false },
            lyra:     { hpPct: 1.0, energy: 25, isFallen: false },
            aurelia:  { hpPct: 1.0, energy: 35, isFallen: false }
        };

        // Active Relic Blessings for current run
        this.activeRelics = [
            {
                id: "solar_renewal",
                name: "Solar Renewal",
                icon: "☀️",
                tier: "rare",
                desc: "+15% HP recovered by all surviving heroes after each floor.",
                effect: "heal_post_floor",
                value: 0.15
            }
        ];

        // Pool of Roguelike Divine Relics
        this.relicPool = [
            { id: "titans_edge",      name: "Titan's Sharp Edge",   icon: "⚔️", tier: "rare",      desc: "+25% Squad Physical & Magic Attack.",              effect: "stat_atk",      value: 0.25 },
            { id: "aegis_grace",      name: "Celestial Bulwark",    icon: "🛡️", tier: "rare",      desc: "+30% Squad Armor and Magic Resist.",              effect: "stat_def",      value: 0.30 },
            { id: "arcane_well",      name: "Arcane Wellspring",    icon: "🔮", tier: "legendary", desc: "Heroes start every floor with +35 Energy.",       effect: "start_energy",  value: 35 },
            { id: "swift_wind",       name: "Windrunner's Zephyr",  icon: "🍃", tier: "rare",      desc: "+20% Attack Speed for all squad members.",        effect: "stat_speed",    value: 0.20 },
            { id: "vampiric_crest",   name: "Bloodfang Leech",      icon: "🩸", tier: "legendary", desc: "Basic attacks leech 18% damage dealt as HP.",     effect: "lifesteal",     value: 0.18 },
            { id: "phoenix_down",     name: "Phoenix Feather",      icon: "🪶", tier: "legendary", desc: "Once per run, revive the first fallen hero to 50% HP.", effect: "auto_revive", value: 0.50 },
            { id: "critical_eye",     name: "Celestial Eye",        icon: "👁️", tier: "rare",      desc: "+20% Critical Strike Chance across all heroes.",    effect: "crit_rate",     value: 0.20 },
            { id: "divine_protection",name: "Divine Aegis Barrier", icon: "✨", tier: "epic",       desc: "Start each floor with a 15% Max HP damage shield.", effect: "start_shield",  value: 0.15 }
        ];

        // Tower Vault Items
        this.vaultShop = [
            { id: "elixir_life",       name: "Elixir of Life",          icon: "🍷", cost: 200, desc: "Instantly revives 1 fallen hero to 100% HP." },
            { id: "stones_galahorn",   name: "10x Galahorn Soul Stones",icon: "🛡️", cost: 350, desc: "Used to evolve Sir Galahorn's Star tier." },
            { id: "stones_kragmor",    name: "10x Kragmor Soul Stones", icon: "🪓", cost: 350, desc: "Used to evolve Kragmor the Ironhide." },
            { id: "stones_ignis",      name: "10x Ignis Soul Stones",   icon: "🔥", cost: 350, desc: "Used to evolve Ignis the Cinder Weaver." },
            { id: "stones_lyra",       name: "10x Lyra Soul Stones",    icon: "🏹", cost: 350, desc: "Used to evolve Lyra Swiftwind." },
            { id: "stones_aurelia",    name: "10x Aurelia Soul Stones", icon: "✨", cost: 350, desc: "Used to evolve Aurelia the Star Seer." },
            { id: "bundle_super_exp",  name: "5x Super EXP Potions",   icon: "🧪", cost: 150, desc: "Grants +5,000 Hero Experience." }
        ];

        // Initialize 25 Spire Floors
        this.floors = this.generateFloors(25);
    }

    // =========================================================================
    // FLOOR GENERATOR (Floors 1 to 25)
    // =========================================================================
    generateFloors(count = 25) {
        const floors = [];
        const mobPool = ["goblin_slicer", "goblin_shaman", "venom_arachnid", "orc_bonecrusher"];

        for (let f = 1; f <= count; f++) {
            const isBossFloor = (f % 5 === 0);
            const isRelicFloor = (f % 3 === 0 && !isBossFloor);
            const recPower = 1100 + f * 420;
            const enemyLvl = 12 + Math.floor(f * 1.5);

            let enemies = [];
            let floorTitle = `Floor ${f}: The Skybound Stair`;
            let floorType = "normal";

            if (isBossFloor) {
                floorType = "boss";
                floorTitle = `Floor ${f}: Boss Trial Chamber`;
                enemies = [
                    { id: "gorgaroth_boss", count: 1, level: enemyLvl + 2 },
                    { id: "orc_bonecrusher", count: 1, level: enemyLvl },
                    { id: "goblin_shaman", count: 2, level: enemyLvl }
                ];
            } else if (isRelicFloor) {
                floorType = "relic";
                floorTitle = `Floor ${f}: Vault of the Ancients`;
                enemies = [
                    { id: "orc_bonecrusher", count: 1, level: enemyLvl },
                    { id: "venom_arachnid", count: 2, level: enemyLvl },
                    { id: "goblin_slicer", count: 2, level: enemyLvl }
                ];
            } else {
                // Procedural mob mix
                const m1 = mobPool[(f + 0) % mobPool.length];
                const m2 = mobPool[(f + 1) % mobPool.length];
                enemies = [
                    { id: m1, count: 2, level: enemyLvl },
                    { id: m2, count: 2, level: enemyLvl }
                ];
            }

            floors.push({
                floorNumber: f,
                title: floorTitle,
                type: floorType, // "normal" | "relic" | "boss"
                recPower: recPower,
                enemies: enemies,
                coinsReward: 40 + f * 12,
                goldReward: 800 + f * 250,
                expReward: 100 + f * 35,
                firstClear: f % 5 === 0 ? "100 💎 + Relic Chest" : "50 💎"
            });
        }

        return floors;
    }

    // =========================================================================
    // BUFFS COMPUTATION FROM ACTIVE RELICS
    // =========================================================================
    getActiveBuffs() {
        const buffs = {
            stat_atk: 0,
            stat_def: 0,
            stat_speed: 0,
            start_energy: 0,
            heal_post_floor: 0,
            lifesteal: 0,
            start_shield: 0
        };

        this.activeRelics.forEach(r => {
            if (buffs[r.effect] !== undefined) {
                buffs[r.effect] += r.value;
            }
        });

        return buffs;
    }

    // =========================================================================
    // STAGE COMPATIBILITY WITH BATTLE ENGINE
    // =========================================================================
    getFloorStage(floorNum) {
        const f = this.floors.find(fl => fl.floorNumber === floorNum) || this.floors[0];
        return {
            id: `tower-${f.floorNumber}`,
            number: f.floorNumber,
            name: `Tower: Floor ${f.floorNumber}`,
            floorNumber: f.floorNumber,
            type: f.type,
            energyCost: 0, // Tower requires no campaign energy!
            recPower: f.recPower,
            enemies: f.enemies,
            isTowerStage: true
        };
    }

    // =========================================================================
    // OUTCOME & ENDURANCE PERSISTENCE
    // =========================================================================
    onFloorCleared(isVictory, combatantHeroes, stage) {
        if (!combatantHeroes || !stage) return;

        // 1. Record persistent health & energy for all heroes
        combatantHeroes.forEach(h => {
            const state = this.heroStates[h.key];
            if (state) {
                if (h.isDead || h.hp <= 0) {
                    state.hpPct = 0;
                    state.isFallen = true;
                    state.energy = 0;
                } else {
                    state.hpPct = Math.max(0.05, Math.min(1.0, h.hp / h.maxHp));
                    state.energy = Math.min(100, Math.max(10, Math.round(h.energy)));
                    state.isFallen = false;
                }
            }
        });

        // 2. Post-floor healing from relics (e.g. Solar Renewal)
        const buffs = this.getActiveBuffs();
        if (buffs.heal_post_floor > 0) {
            Object.values(this.heroStates).forEach(st => {
                if (!st.isFallen) {
                    st.hpPct = Math.min(1.0, st.hpPct + buffs.heal_post_floor);
                }
            });
        }

        // 3. Victory Progression & Rewards
        if (isVictory) {
            const fNum = stage.floorNumber || this.currentFloor;
            const floorData = this.floors.find(fl => fl.floorNumber === fNum);

            if (fNum > this.highestFloorCleared) {
                this.highestFloorCleared = fNum;
            }
            this.currentFloor = Math.min(this.floors.length, fNum + 1);

            // Award Tower Coins & Currency
            const coinsEarned = floorData ? floorData.coinsReward : 50;
            this.towerCoins += coinsEarned;
            this.updateHeaderCurrency();

            // Check if Relic Selection or Vault is triggered
            if (floorData && (floorData.type === "relic" || floorData.type === "boss")) {
                setTimeout(() => {
                    this.openRelicChoiceModal();
                }, 1200);
            }
        }

        this.updateTowerUI();
        if (window.SaveManager) window.SaveManager.saveGame();
    }

    // =========================================================================
    // RESET RUN / NEW ASCENSION ATTEMPT
    // =========================================================================
    resetRun() {
        // Reset all heroes to 100% HP & 30 start energy
        Object.keys(this.heroStates).forEach(k => {
            this.heroStates[k] = { hpPct: 1.0, energy: 30, isFallen: false };
        });

        // Reset Relics to starter Solar Renewal
        this.activeRelics = [
            {
                id: "solar_renewal",
                name: "Solar Renewal",
                icon: "☀️",
                tier: "rare",
                desc: "+15% HP recovered by all surviving heroes after each floor.",
                effect: "heal_post_floor",
                value: 0.15
            }
        ];

        this.currentFloor = 1;
        this.updateTowerUI();
        if (window.SaveManager) window.SaveManager.saveGame();
        if (window.game && window.game.audio) {
            window.game.audio.init();
            window.game.audio.playMagic();
        }
    }

    useElixir(heroKey) {
        const state = this.heroStates[heroKey];
        if (!state) return;

        if (this.towerCoins < 200) {
            alert("Not enough Tower Coins! (Need 200 🗼 Tower Coins for Elixir of Life)");
            return;
        }

        this.towerCoins -= 200;
        state.hpPct = 1.0;
        state.isFallen = false;
        state.energy = 50;
        this.updateHeaderCurrency();
        this.updateTowerUI();
        if (window.SaveManager) window.SaveManager.saveGame();

        if (window.game && window.game.audio) {
            window.game.audio.init();
            window.game.audio.playMagic();
        }
        alert(`🍷 Elixir of Life used! ${heroKey.toUpperCase()} revived to 100% HP!`);
    }

    // =========================================================================
    // RELIC SELECTION MODAL
    // =========================================================================
    openRelicChoiceModal() {
        const modal = document.getElementById("modalRelicChoice");
        if (!modal) return;

        const container = document.getElementById("relicCardsContainer");
        if (!container) return;

        container.innerHTML = "";

        // Pick 3 random relics from pool that aren't already active
        const available = this.relicPool.filter(r => !this.activeRelics.some(ar => ar.id === r.id));
        const shuffled = [...available].sort(() => 0.5 - Math.random()).slice(0, 3);

        shuffled.forEach(r => {
            const card = document.createElement("div");
            card.className = `relic-card tier-${r.tier}`;
            card.innerHTML = `
                <div class="relic-icon-bubble">${r.icon}</div>
                <div class="relic-name">${r.name}</div>
                <div class="relic-tier-badge">${r.tier.toUpperCase()} RELIC</div>
                <p class="relic-desc">${r.desc}</p>
                <button class="btn-claim-relic">Claim Blessing</button>
            `;

            card.querySelector(".btn-claim-relic").onclick = () => {
                this.activeRelics.push(r);
                modal.style.display = "none";
                this.updateTowerUI();
                if (window.SaveManager) window.SaveManager.saveGame();
                if (window.game && window.game.audio) {
                    window.game.audio.init();
                    window.game.audio.playMagic();
                }
            };

            container.appendChild(card);
        });

        modal.style.display = "flex";
    }

    // =========================================================================
    // TOWER VAULT SHOP MODAL
    // =========================================================================
    openVaultShop() {
        const modal = document.getElementById("modalTowerVault");
        if (!modal) return;

        const grid = document.getElementById("towerVaultGrid");
        if (!grid) return;

        grid.innerHTML = "";

        this.vaultShop.forEach(item => {
            const canAfford = this.towerCoins >= item.cost;
            const itemBox = document.createElement("div");
            itemBox.className = "shop-item-card";
            itemBox.innerHTML = `
                <span class="shop-item-icon">${item.icon}</span>
                <div style="flex: 1;">
                    <div class="shop-item-name">${item.name}</div>
                    <small style="font-size: 11px; color: var(--text-muted);">${item.desc}</small>
                    <div style="font-weight: 800; color: #38bdf8; margin-top: 4px;">🗼 ${item.cost} Coins</div>
                </div>
                <button class="btn-equip-slot ${canAfford ? '' : 'disabled'}" style="padding: 6px 12px; font-size: 11px;">
                    ${canAfford ? 'Buy' : 'Need Coins'}
                </button>
            `;

            const btn = itemBox.querySelector("button");
            if (canAfford) {
                btn.onclick = () => {
                    this.towerCoins -= item.cost;
                    this.updateHeaderCurrency();
                    if (window.SaveManager) window.SaveManager.saveGame();
                    this.openVaultShop(); // Refresh shop buttons

                    if (window.game && window.game.audio) {
                        window.game.audio.init();
                        window.game.audio.playSlash();
                    }
                    alert(`Purchased ${item.name}! Added to Dominion inventory.`);
                };
            }

            grid.appendChild(itemBox);
        });

        modal.style.display = "flex";
    }

    // =========================================================================
    // UI RENDERING & SPIRE LADDER
    // =========================================================================
    initUI() {
        this.updateHeaderCurrency();
        this.renderSpireLadder();
        this.updateTowerUI();
        this.bindEvents();
    }

    updateHeaderCurrency() {
        const el = document.getElementById("towerCoinVal");
        if (el) el.innerText = this.towerCoins.toLocaleString();
    }

    renderSpireLadder() {
        const container = document.getElementById("towerSpireLadder");
        if (!container) return;

        container.innerHTML = "";

        // Render floors from top (Floor 25) to bottom (Floor 1)
        for (let i = this.floors.length - 1; i >= 0; i--) {
            const f = this.floors[i];
            const isCleared = f.floorNumber <= this.highestFloorCleared;
            const isCurrent = f.floorNumber === this.currentFloor;
            const isLocked = f.floorNumber > this.currentFloor;

            const node = document.createElement("div");
            node.className = `spire-floor-row ${isCurrent ? 'active' : ''} ${isCleared ? 'cleared' : ''} ${isLocked ? 'locked' : ''} type-${f.type}`;
            node.setAttribute("data-floor", f.floorNumber);

            let icon = "🚪";
            if (f.type === "boss") icon = "👑";
            else if (f.type === "relic") icon = "💎";
            if (isCleared) icon = "✓";

            node.innerHTML = `
                <div class="floor-num-badge">FL ${f.floorNumber}</div>
                <div class="floor-icon-box">${icon}</div>
                <div class="floor-info-box">
                    <span class="floor-name">${f.title}</span>
                    <small class="floor-rec-power">⚔️ ${f.recPower.toLocaleString()} PWR</small>
                </div>
                <div class="floor-status-badge">
                    ${isCurrent ? 'CURRENT' : (isCleared ? 'CLEARED' : 'LOCKED')}
                </div>
            `;

            node.onclick = () => {
                if (!isLocked) {
                    this.currentFloor = f.floorNumber;
                    this.updateTowerUI();
                }
            };

            container.appendChild(node);
        }

        // Auto-scroll active floor into view
        setTimeout(() => {
            const activeNode = container.querySelector(".spire-floor-row.active");
            if (activeNode) {
                activeNode.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }, 100);
    }

    updateTowerUI() {
        const currentData = this.floors.find(f => f.floorNumber === this.currentFloor) || this.floors[0];

        // 1. Spire Ladder active highlight
        document.querySelectorAll(".spire-floor-row").forEach(row => {
            const fn = parseInt(row.getAttribute("data-floor"), 10);
            row.classList.toggle("active", fn === this.currentFloor);
            row.classList.toggle("cleared", fn <= this.highestFloorCleared);
            row.classList.toggle("locked", fn > this.currentFloor);
        });

        // 2. Right Briefing Details
        document.getElementById("towerFloorTitle").innerText = currentData.title;
        document.getElementById("towerFloorBadge").innerText = `FLOOR ${currentData.floorNumber} / 25`;
        document.getElementById("towerFloorRecPower").innerText = `⚔️ ${currentData.recPower.toLocaleString()} PWR`;
        document.getElementById("towerFloorCoins").innerText = `+${currentData.coinsReward} 🗼`;
        document.getElementById("towerFloorGold").innerText = `+${currentData.goldReward.toLocaleString()} 🪙`;

        // Enemy Preview List
        const enemyContainer = document.getElementById("towerFloorEnemies");
        if (enemyContainer) {
            enemyContainer.innerHTML = "";
            currentData.enemies.forEach(eg => {
                const def = window.VoxelMobs ? window.VoxelMobs.getAllMobDefs().find(m => m.id === eg.id) : null;
                const mobPill = document.createElement("div");
                mobPill.className = "tower-enemy-pill";
                mobPill.innerHTML = `
                    <span style="font-size: 16px;">👾</span>
                    <div>
                        <strong>${def ? def.name : eg.id}</strong> <small>(Lv.${eg.level})</small>
                        <div style="font-size: 10px; color: var(--text-muted);">${def ? def.role : 'Minion'} x${eg.count}</div>
                    </div>
                `;
                enemyContainer.appendChild(mobPill);
            });
        }

        // 3. Squad Endurance Health & Energy Gauges
        const squadContainer = document.getElementById("towerSquadEndurance");
        if (squadContainer) {
            squadContainer.innerHTML = "";
            const heroMeta = {
                galahorn: { name: "Sir Galahorn", icon: "🛡️" },
                kragmor:  { name: "Kragmor",      icon: "🪓" },
                ignis:    { name: "Ignis",        icon: "🔥" },
                lyra:     { name: "Lyra",         icon: "🏹" },
                aurelia:  { name: "Aurelia",      icon: "✨" }
            };

            Object.entries(this.heroStates).forEach(([hKey, st]) => {
                const meta = heroMeta[hKey];
                const card = document.createElement("div");
                card.className = `tower-hero-gauge-box ${st.isFallen ? 'fallen' : ''}`;

                const hpPercent = Math.round(st.hpPct * 100);
                const energyVal = st.energy;

                card.innerHTML = `
                    <div class="tower-gauge-header">
                        <span class="tower-hero-icon">${meta.icon}</span>
                        <div style="flex: 1;">
                            <div class="tower-hero-name">${meta.name}</div>
                            <span class="tower-hp-text ${st.isFallen ? 'fallen-tag' : ''}">
                                ${st.isFallen ? 'FALLEN (KNOCKED OUT)' : `${hpPercent}% HP`}
                            </span>
                        </div>
                        ${st.isFallen ? `<button class="btn-revive-hero" data-hero="${hKey}">🍷 Revive (200 🗼)</button>` : ''}
                    </div>
                    <div class="gauge-bar-track">
                        <div class="gauge-bar-fill hp-fill" style="width: ${hpPercent}%;"></div>
                    </div>
                    <div class="gauge-bar-track energy-track">
                        <div class="gauge-bar-fill energy-fill" style="width: ${energyVal}%;"></div>
                    </div>
                `;

                const reviveBtn = card.querySelector(".btn-revive-hero");
                if (reviveBtn) {
                    reviveBtn.onclick = () => this.useElixir(hKey);
                }

                squadContainer.appendChild(card);
            });
        }

        // 4. Active Relic Blessings Row
        const relicContainer = document.getElementById("towerActiveRelicsDeck");
        if (relicContainer) {
            relicContainer.innerHTML = "";
            if (this.activeRelics.length === 0) {
                relicContainer.innerHTML = `<span style="font-size: 11px; color: var(--text-muted); font-style: italic;">No blessings claimed yet. Reach Floor 3 to unlock your first divine relic!</span>`;
            } else {
                this.activeRelics.forEach(r => {
                    const badge = document.createElement("div");
                    badge.className = `active-relic-badge tier-${r.tier}`;
                    badge.setAttribute("title", `${r.name}: ${r.desc}`);
                    badge.innerHTML = `
                        <span class="relic-mini-icon">${r.icon}</span>
                        <span class="relic-mini-name">${r.name}</span>
                    `;
                    relicContainer.appendChild(badge);
                });
            }
        }

        // 5. Battle Launch Button State
        const btnAscend = document.getElementById("btnTowerAscend");
        if (btnAscend) {
            const aliveHeroes = Object.values(this.heroStates).filter(s => !s.isFallen).length;
            if (aliveHeroes === 0) {
                btnAscend.disabled = true;
                btnAscend.innerText = "☠️ ALL HEROES FALLEN (RESET RUN)";
            } else {
                btnAscend.disabled = false;
                btnAscend.innerText = `⚔️ ASCEND TO FLOOR ${this.currentFloor}!`;
            }
        }
    }

    bindEvents() {
        const btnAscend = document.getElementById("btnTowerAscend");
        if (btnAscend) {
            btnAscend.onclick = () => {
                const stage = this.getFloorStage(this.currentFloor);
                if (window.game) {
                    window.game.setMode("battle", stage, true); // true = Tower Mode!
                }
            };
        }

        const btnReset = document.getElementById("btnTowerResetRun");
        if (btnReset) {
            btnReset.onclick = () => {
                if (confirm("Reset current Ascension Spire run? All heroes will be revitalized to 100% HP and start back at Floor 1.")) {
                    this.resetRun();
                }
            };
        }

        const btnVault = document.getElementById("btnTowerVault");
        if (btnVault) {
            btnVault.onclick = () => this.openVaultShop();
        }

        const btnCloseVault = document.getElementById("btnCloseVault");
        if (btnCloseVault) {
            btnCloseVault.onclick = () => {
                const modal = document.getElementById("modalTowerVault");
                if (modal) modal.style.display = "none";
            };
        }
    }
}

// Global Singleton
window.Tower = new TowerOfAscension();
