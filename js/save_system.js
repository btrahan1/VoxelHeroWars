/**
 * save_system.js - Voxel Hero Wars: Data Persistence & Reset Manager
 * 
 * Features:
 *  - Full Game State Persistence using localStorage
 *  - Auto-Save hooks across Hero Progression, Equipment, Campaign, and Tower of Ascension
 *  - "Reset to Level 1" feature: Instantly resets heroes to Level 1, un-equips gear, resets ranks & skills,
 *    and provides fresh starter potions so players can experience true level-up progression!
 *  - Full Game Reset (New Game) & Export/Import JSON backup support
 */

class DominionSaveSystem {
    constructor() {
        this.STORAGE_KEY = "voxel_hero_wars_save_data";
        this.lastSaveTime = Date.now();
        this.isInitialized = false;
    }

    // =========================================================================
    // LEVEL 1 STARTER DATA TEMPLATE
    // =========================================================================
    getDefaultLevel1Data() {
        return {
            version: 1,
            timestamp: Date.now(),
            profile: {
                name: "Dominion Overlord",
                accountLevel: 1,
                vipLevel: 5
            },
            currencies: {
                gold: 25000,
                gems: 500,
                energy: 120,
                maxEnergy: 120,
                towerCoins: 200
            },
            inventory: {
                expPotions: {
                    minor:  { id: "minor",  name: "Minor EXP Potion",  exp: 50,   count: 35, icon: "🧪" },
                    normal: { id: "normal", name: "Normal EXP Potion", exp: 250,  count: 12, icon: "🍶" },
                    super:  { id: "super",  name: "Super EXP Potion",  exp: 1000, count: 4,  icon: "🍷" }
                },
                gearInventory: {
                    tank_helm: 2, tank_chest: 2, tank_gloves: 2, tank_ring: 2, tank_shield: 2, tank_boots: 2,
                    brawler_axe: 2, brawler_belt: 2, brawler_spikes: 2, brawler_skull: 2, brawler_boots: 2, brawler_talisman: 2,
                    mage_staff: 2, mage_robe: 2, mage_orb: 2, mage_amulet: 2, mage_circlet: 2, mage_sandals: 2,
                    ranger_bow: 2, ranger_quiver: 2, ranger_cloak: 2, ranger_boots: 2, ranger_bracers: 2, ranger_ring: 2,
                    support_scepter: 2, support_crown: 2, support_vestments: 2, support_chalice: 2, support_tome: 2, support_ring: 2
                }
            },
            heroes: {
                galahorn: {
                    level: 1, exp: 0, maxExp: 100, stars: 2, soulStones: 5, soulStonesNeeded: 20, rankIndex: 0,
                    gearEquipped: [false, false, false, false, false, false],
                    skillLevels: [1, 1, 1, 1],
                    skillUnlocked: [true, false, false, false]
                },
                kragmor: {
                    level: 1, exp: 0, maxExp: 100, stars: 1, soulStones: 2, soulStonesNeeded: 10, rankIndex: 0,
                    gearEquipped: [false, false, false, false, false, false],
                    skillLevels: [1, 1, 1, 1],
                    skillUnlocked: [true, false, false, false]
                },
                ignis: {
                    level: 1, exp: 0, maxExp: 100, stars: 1, soulStones: 0, soulStonesNeeded: 10, rankIndex: 0,
                    gearEquipped: [false, false, false, false, false, false],
                    skillLevels: [1, 1, 1, 1],
                    skillUnlocked: [true, false, false, false]
                },
                lyra: {
                    level: 1, exp: 0, maxExp: 100, stars: 1, soulStones: 0, soulStonesNeeded: 10, rankIndex: 0,
                    gearEquipped: [false, false, false, false, false, false],
                    skillLevels: [1, 1, 1, 1],
                    skillUnlocked: [true, false, false, false]
                },
                aurelia: {
                    level: 1, exp: 0, maxExp: 100, stars: 1, soulStones: 0, soulStonesNeeded: 10, rankIndex: 0,
                    gearEquipped: [false, false, false, false, false, false],
                    skillLevels: [1, 1, 1, 1],
                    skillUnlocked: [true, false, false, false]
                }
            },
            campaign: {
                selectedStageId: "1-1",
                stages: {
                    "1-1": { status: "available", stars: 0 },
                    "1-2": { status: "locked", stars: 0 },
                    "1-3": { status: "locked", stars: 0 },
                    "1-4": { status: "locked", stars: 0 },
                    "1-5": { status: "locked", stars: 0 },
                    "1-6": { status: "locked", stars: 0 },
                    "1-7": { status: "locked", stars: 0 },
                    "1-8": { status: "locked", stars: 0 }
                },
                milestones: [
                    { stars: 6, claimed: false, claimable: false },
                    { stars: 14, claimed: false, claimable: false },
                    { stars: 24, claimed: false, claimable: false }
                ]
            },
            tower: {
                currentFloor: 1,
                highestFloorCleared: 0,
                towerCoins: 200,
                heroStates: {
                    galahorn: { hpPct: 1.0, energy: 30, isFallen: false },
                    kragmor:  { hpPct: 1.0, energy: 25, isFallen: false },
                    ignis:    { hpPct: 1.0, energy: 20, isFallen: false },
                    lyra:     { hpPct: 1.0, energy: 25, isFallen: false },
                    aurelia:  { hpPct: 1.0, energy: 35, isFallen: false }
                },
                activeRelics: [
                    {
                        id: "solar_renewal",
                        name: "Solar Renewal",
                        icon: "☀️",
                        tier: "rare",
                        desc: "+15% HP recovered by all surviving heroes after each floor.",
                        effect: "heal_post_floor",
                        value: 0.15
                    }
                ]
            }
        };
    }

    // =========================================================================
    // SAVE TO LOCALSTORAGE
    // =========================================================================
    saveGame() {
        if (!window.HeroProgression) return false;

        try {
            const p = window.HeroProgression;
            const heroesData = {};

            Object.entries(p.heroes).forEach(([k, h]) => {
                heroesData[k] = {
                    level: h.level,
                    exp: h.exp,
                    maxExp: h.maxExp,
                    stars: h.stars,
                    soulStones: h.soulStones,
                    soulStonesNeeded: h.soulStonesNeeded,
                    rankIndex: h.rankIndex,
                    gearEquipped: h.gearSlots.map(s => !!s.equipped),
                    skillLevels: h.skills.map(s => s.level),
                    skillUnlocked: h.skills.map(s => !!s.unlocked)
                };
            });

            // Campaign stages & milestones
            const campaignData = {
                selectedStageId: window.Campaign ? window.Campaign.selectedStageId : "1-1",
                stages: {},
                milestones: []
            };

            if (window.Campaign && window.Campaign.chapters && window.Campaign.chapters[0]) {
                const ch = window.Campaign.chapters[0];
                ch.stages.forEach(st => {
                    campaignData.stages[st.id] = { status: st.status, stars: st.stars };
                });
                campaignData.milestones = ch.starMilestones.map(m => ({
                    stars: m.stars,
                    claimed: m.claimed,
                    claimable: m.claimable
                }));
            }

            // Tower of Ascension
            const towerData = {
                currentFloor: window.Tower ? window.Tower.currentFloor : 1,
                highestFloorCleared: window.Tower ? window.Tower.highestFloorCleared : 0,
                towerCoins: window.Tower ? window.Tower.towerCoins : 200,
                heroStates: window.Tower ? window.Tower.heroStates : {},
                activeRelics: window.Tower ? window.Tower.activeRelics : []
            };

            const payload = {
                version: 1,
                timestamp: Date.now(),
                profile: {
                    name: "Dominion Overlord",
                    accountLevel: this.getComputedAccountLevel(),
                    vipLevel: 5
                },
                currencies: {
                    gold: p.inventory.gold,
                    gems: p.inventory.gems,
                    energy: p.inventory.energy,
                    maxEnergy: p.inventory.maxEnergy,
                    towerCoins: towerData.towerCoins
                },
                inventory: {
                    expPotions: p.inventory.expPotions,
                    gearInventory: p.inventory.gearInventory
                },
                heroes: heroesData,
                campaign: campaignData,
                tower: towerData
            };

            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
            this.lastSaveTime = Date.now();
            this.updateSaveIndicator();
            return true;
        } catch (err) {
            console.error("Dominion SaveSystem: Error saving game to localStorage:", err);
            return false;
        }
    }

    // =========================================================================
    // LOAD FROM LOCALSTORAGE
    // =========================================================================
    loadGame() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (!raw) return false;

            const data = JSON.parse(raw);
            if (!data || !data.heroes) return false;

            // 1. Restore Hero Progression & Currencies
            if (window.HeroProgression) {
                const p = window.HeroProgression;
                if (data.currencies) {
                    p.inventory.gold = data.currencies.gold ?? p.inventory.gold;
                    p.inventory.gems = data.currencies.gems ?? p.inventory.gems;
                    p.inventory.energy = data.currencies.energy ?? p.inventory.energy;
                    p.inventory.maxEnergy = data.currencies.maxEnergy ?? p.inventory.maxEnergy;
                }
                if (data.inventory) {
                    if (data.inventory.expPotions) p.inventory.expPotions = data.inventory.expPotions;
                    if (data.inventory.gearInventory) p.inventory.gearInventory = data.inventory.gearInventory;
                }

                // Restore each Hero's exact stats, gear, and skills
                Object.entries(data.heroes).forEach(([k, hData]) => {
                    const hero = p.heroes[k];
                    if (hero) {
                        hero.level = hData.level ?? hero.level;
                        hero.exp = hData.exp ?? hero.exp;
                        hero.maxExp = hData.maxExp ?? hero.maxExp;
                        hero.stars = hData.stars ?? hero.stars;
                        hero.soulStones = hData.soulStones ?? hero.soulStones;
                        hero.soulStonesNeeded = hData.soulStonesNeeded ?? hero.soulStonesNeeded;
                        hero.rankIndex = hData.rankIndex ?? hero.rankIndex;

                        if (Array.isArray(hData.gearEquipped)) {
                            hData.gearEquipped.forEach((isEq, idx) => {
                                if (hero.gearSlots[idx]) hero.gearSlots[idx].equipped = isEq;
                            });
                        }

                        if (Array.isArray(hData.skillLevels)) {
                            hData.skillLevels.forEach((lvl, sIdx) => {
                                if (hero.skills[sIdx]) hero.skills[sIdx].level = lvl;
                            });
                        }

                        if (Array.isArray(hData.skillUnlocked)) {
                            hData.skillUnlocked.forEach((isUnl, sIdx) => {
                                if (hero.skills[sIdx]) hero.skills[sIdx].unlocked = isUnl;
                            });
                        }

                        p.syncWithCombat(k);
                    }
                });
            }

            // 2. Restore Campaign Progress
            if (window.Campaign && data.campaign) {
                window.Campaign.selectedStageId = data.campaign.selectedStageId || "1-1";
                if (window.Campaign.chapters && window.Campaign.chapters[0]) {
                    const ch = window.Campaign.chapters[0];
                    if (data.campaign.stages) {
                        ch.stages.forEach(st => {
                            if (data.campaign.stages[st.id]) {
                                st.status = data.campaign.stages[st.id].status;
                                st.stars = data.campaign.stages[st.id].stars;
                            }
                        });
                    }
                    if (Array.isArray(data.campaign.milestones)) {
                        data.campaign.milestones.forEach((m, idx) => {
                            if (ch.starMilestones[idx]) {
                                ch.starMilestones[idx].claimed = m.claimed;
                                ch.starMilestones[idx].claimable = m.claimable;
                            }
                        });
                    }
                }
            }

            // 3. Restore Tower of Ascension
            if (window.Tower && data.tower) {
                window.Tower.currentFloor = data.tower.currentFloor || 1;
                window.Tower.highestFloorCleared = data.tower.highestFloorCleared || 0;
                window.Tower.towerCoins = data.tower.towerCoins ?? 200;
                if (data.tower.heroStates) window.Tower.heroStates = data.tower.heroStates;
                if (data.tower.activeRelics) window.Tower.activeRelics = data.tower.activeRelics;
            }

            this.syncAllHUDs();
            return true;
        } catch (err) {
            console.error("Dominion SaveSystem: Error loading game:", err);
            return false;
        }
    }

    // =========================================================================
    // RESET TO LEVEL 1 (EXPLICIT USER REQUEST)
    // =========================================================================
    resetHeroesToLevel1() {
        const lvl1 = this.getDefaultLevel1Data();

        // 1. Reset Progression & Heroes to Level 1
        if (window.HeroProgression) {
            const p = window.HeroProgression;
            p.inventory.gold = lvl1.currencies.gold;
            p.inventory.gems = lvl1.currencies.gems;
            p.inventory.energy = lvl1.currencies.energy;
            p.inventory.expPotions = lvl1.inventory.expPotions;
            p.inventory.gearInventory = lvl1.inventory.gearInventory;

            Object.entries(lvl1.heroes).forEach(([k, hData]) => {
                const hero = p.heroes[k];
                if (hero) {
                    hero.level = hData.level;
                    hero.exp = hData.exp;
                    hero.maxExp = hData.maxExp;
                    hero.stars = hData.stars;
                    hero.soulStones = hData.soulStones;
                    hero.soulStonesNeeded = hData.soulStonesNeeded;
                    hero.rankIndex = hData.rankIndex;

                    hero.gearSlots.forEach((slot, sIdx) => {
                        slot.equipped = hData.gearEquipped[sIdx];
                    });

                    hero.skills.forEach((skill, sIdx) => {
                        skill.level = hData.skillLevels[sIdx];
                        skill.unlocked = hData.skillUnlocked[sIdx];
                    });

                    p.syncWithCombat(k);
                }
            });
        }

        // 2. Reset Campaign to Level 1 starter stages
        if (window.Campaign && window.Campaign.chapters && window.Campaign.chapters[0]) {
            const ch = window.Campaign.chapters[0];
            window.Campaign.selectedStageId = "1-1";
            ch.stages.forEach((st, idx) => {
                st.status = (idx === 0 ? "available" : "locked");
                st.stars = 0;
            });
            ch.starMilestones.forEach(m => {
                m.claimed = false;
                m.claimable = false;
            });
        }

        // 3. Reset Tower to Floor 1
        if (window.Tower) {
            window.Tower.currentFloor = 1;
            window.Tower.highestFloorCleared = 0;
            window.Tower.towerCoins = lvl1.currencies.towerCoins;
            window.Tower.heroStates = lvl1.tower.heroStates;
            window.Tower.activeRelics = lvl1.tower.activeRelics;
        }

        // 4. Save the reset state
        this.saveGame();

        // 5. Refresh all visible UI
        this.syncAllHUDs();
        if (window.game) {
            if (window.game.updateHeroProgressionUI) window.game.updateHeroProgressionUI();
            if (window.Campaign && window.Campaign.initUI) window.Campaign.initUI();
            if (window.Tower && window.Tower.initUI) window.Tower.initUI();
            if (window.game.audio) {
                window.game.audio.init();
                window.game.audio.playMagic();
            }
        }

        alert("🌟 HEROES RESET TO LEVEL 1!\n\nAll heroes have returned to Level 1 with fresh starter stats, gear, and EXP potions. Enjoy the journey of progression!");
    }

    // =========================================================================
    // HUD REFRESH & ACCOUNT LEVEL
    // =========================================================================
    getComputedAccountLevel() {
        if (!window.HeroProgression) return 1;
        const heroes = Object.values(window.HeroProgression.heroes);
        const maxHeroLvl = Math.max(...heroes.map(h => h.level || 1));
        return maxHeroLvl;
    }

    syncAllHUDs() {
        if (!window.HeroProgression) return;
        const p = window.HeroProgression;

        const goldEl = document.getElementById("goldVal");
        if (goldEl) goldEl.innerText = p.inventory.gold.toLocaleString();

        const gemsEl = document.getElementById("gemsVal");
        if (gemsEl) gemsEl.innerText = p.inventory.gems.toLocaleString();

        const energyEl = document.getElementById("energyVal");
        if (energyEl) energyEl.innerText = `${p.inventory.energy} / ${p.inventory.maxEnergy}`;

        const towerCoinsEl = document.getElementById("towerCoinVal");
        if (towerCoinsEl && window.Tower) towerCoinsEl.innerText = window.Tower.towerCoins.toLocaleString();

        const accountLvl = this.getComputedAccountLevel();
        const accLvlEl = document.getElementById("playerLevelTag");
        if (accLvlEl) accLvlEl.innerText = `LEVEL ${accountLvl}`;

        const headerAccLvl = document.querySelector(".level-tag");
        if (headerAccLvl) headerAccLvl.innerText = `LEVEL ${accountLvl}`;
    }

    updateSaveIndicator() {
        const ind = document.getElementById("saveStatusText");
        if (ind) {
            ind.innerText = `Saved at ${new Date().toLocaleTimeString()} ✓`;
            ind.style.color = "#4ade80";
        }
    }

    // =========================================================================
    // INITIALIZATION & AUTO-SAVE LOOP
    // =========================================================================
    init() {
        if (this.isInitialized) return;
        this.isInitialized = true;

        const hasSaved = this.loadGame();
        if (!hasSaved) {
            // First time launch: save current state as initial baseline
            this.saveGame();
        }

        // Auto-save every 15 seconds
        setInterval(() => {
            this.saveGame();
        }, 15000);

        // Auto-save on page unload
        window.addEventListener("beforeunload", () => {
            this.saveGame();
        });

        this.bindUI();
    }

    bindUI() {
        // "Reset to Lv.1" button in Hero Showcase Center Dock
        const btnResetHeroLvl1 = document.getElementById("btnResetLvl1");
        if (btnResetHeroLvl1) {
            btnResetHeroLvl1.onclick = () => {
                if (confirm("⚠️ RESET TO LEVEL 1?\n\nThis will reset all heroes to Level 1, unequip gear, reset rank and skill tiers, and provide starter EXP potions.\n\nProceed?")) {
                    this.resetHeroesToLevel1();
                }
            };
        }

        // Settings Modal Open/Close
        const btnOpenSettings = document.getElementById("btnOpenSettings");
        const modalSettings = document.getElementById("modalSettings");
        const btnCloseSettings = document.getElementById("btnCloseSettings");

        if (btnOpenSettings && modalSettings) {
            btnOpenSettings.onclick = () => {
                this.updateSaveIndicator();
                modalSettings.style.display = "flex";
            };
        }

        if (btnCloseSettings && modalSettings) {
            btnCloseSettings.onclick = () => {
                modalSettings.style.display = "none";
            };
        }

        // Manual Force Save
        const btnForceSave = document.getElementById("btnForceSave");
        if (btnForceSave) {
            btnForceSave.onclick = () => {
                this.saveGame();
                alert("Game data successfully saved to localStorage! ✓");
            };
        }

        // Settings Modal "Reset to Lv.1" button
        const btnSettingsResetLvl1 = document.getElementById("btnSettingsResetLvl1");
        if (btnSettingsResetLvl1) {
            btnSettingsResetLvl1.onclick = () => {
                if (confirm("⚠️ RESET ALL PROGRESS TO LEVEL 1?\n\nThis will reset all heroes to Level 1 and restart campaign and tower progress.\n\nProceed?")) {
                    modalSettings.style.display = "none";
                    this.resetHeroesToLevel1();
                }
            };
        }

        // Export Save JSON
        const btnExportSave = document.getElementById("btnExportSave");
        if (btnExportSave) {
            btnExportSave.onclick = () => {
                const raw = localStorage.getItem(this.STORAGE_KEY);
                if (!raw) return;
                const blob = new Blob([raw], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `VoxelHeroWars_Save_${Date.now()}.json`;
                a.click();
                URL.revokeObjectURL(url);
            };
        }
    }
}

// Global Singleton
window.SaveManager = new DominionSaveSystem();
