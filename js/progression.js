/**
 * progression.js - Voxel Hero Wars: Hero Progression, Gear & Evolution System
 * 
 * Features:
 * - 6-Slot Interactive Equipment Grid per Hero (Sunforge armor, enchanted rings, weapons)
 * - Hero Leveling via EXP Potions (Minor +50, Normal +250, Super +1,000)
 * - Rank Quality Promotion (Grey -> Green -> Blue -> Violet -> Orange)
 * - Star Evolution (Soul Stones 1★ -> 6★ Absolute Star)
 * - Skill Level Upgrading via Kingdom Gold
 * - Dynamic Stat Computation syncing directly into 5v5 Combat & Hero Sheets
 * 
 * Data is loaded from data/progression.json and data/heroes.json via DataLoader.
 */

class HeroProgressionSystem {
    constructor() {
        this.inventory = {
            gold: 142500,
            gems: 3450,
            energy: 120,
            maxEnergy: 120,
            expPotions: {
                minor: { id: "minor", name: "Minor EXP Potion", exp: 50, count: 35, icon: "🧪" },
                normal: { id: "normal", name: "Normal EXP Potion", exp: 250, count: 18, icon: "🍶" },
                super: { id: "super", name: "Super EXP Potion", exp: 1000, count: 6, icon: "🍷" }
            },
            gearInventory: {}
        };

        this.starRequirements = { 1: 10, 2: 20, 3: 50, 4: 100, 5: 150, 6: 0 };
        this.rankTiers = ["Grey", "Green", "Green+1", "Blue", "Blue+1", "Violet", "Violet+1", "Orange"];
        this.heroes = {};

        this.initFromData();
    }

    initFromData() {
        const progData = DataLoader.getProgression();
        if (progData) {
            if (progData.inventory) {
                this.inventory.gold = progData.inventory.gold !== undefined ? progData.inventory.gold : this.inventory.gold;
                this.inventory.gems = progData.inventory.gems !== undefined ? progData.inventory.gems : this.inventory.gems;
                this.inventory.energy = progData.inventory.energy !== undefined ? progData.inventory.energy : this.inventory.energy;
                this.inventory.maxEnergy = progData.inventory.maxEnergy !== undefined ? progData.inventory.maxEnergy : this.inventory.maxEnergy;
                if (progData.inventory.expPotions) {
                    this.inventory.expPotions = JSON.parse(JSON.stringify(progData.inventory.expPotions));
                }
                if (progData.inventory.gearInventory) {
                    this.inventory.gearInventory = JSON.parse(JSON.stringify(progData.inventory.gearInventory));
                }
            }
            if (progData.starRequirements) this.starRequirements = progData.starRequirements;
            if (progData.rankTiers) this.rankTiers = progData.rankTiers;
        }

        const heroesData = (window.GameData && window.GameData.heroes) || {};
        const keys = Object.keys(heroesData).length > 0 ? Object.keys(heroesData) : ["galahorn", "kragmor", "ignis", "lyra", "aurelia"];

        keys.forEach(key => {
            const h = heroesData[key];
            if (!h) return;

            if (!this.heroes[key]) {
                this.heroes[key] = {
                    key: h.id || key,
                    name: h.name || key,
                    level: 45,
                    exp: key === "kragmor" ? 920 : (key === "galahorn" ? 1850 : (key === "ignis" ? 2400 : (key === "lyra" ? 1580 : 2800))),
                    maxExp: 3200,
                    stars: 3,
                    soulStones: key === "kragmor" ? 50 : (key === "galahorn" ? 34 : (key === "lyra" ? 45 : (key === "ignis" ? 22 : 18))),
                    soulStonesNeeded: 50,
                    rankIndex: 3, // "Blue"
                    baseStats: h.stats ? {
                        hp: h.stats.hp,
                        atk: h.stats.atk,
                        def: h.stats.def,
                        mdef: h.stats.mdef,
                        speed: h.stats.speed || 1.05
                    } : { hp: 2000, atk: 180, def: 80, mdef: 60, speed: 1.0 },
                    growth: h.growth || { hp: 55, atk: 4.5, def: 2.2, mdef: 2.0 },
                    gearSlots: JSON.parse(JSON.stringify(h.gearSlots || [])),
                    skills: JSON.parse(JSON.stringify(h.skills || []))
                };
            } else {
                // Ensure gearSlots and skills are populated
                if (!this.heroes[key].gearSlots || this.heroes[key].gearSlots.length === 0) {
                    this.heroes[key].gearSlots = JSON.parse(JSON.stringify(h.gearSlots || []));
                }
                if (!this.heroes[key].skills || this.heroes[key].skills.length === 0) {
                    this.heroes[key].skills = JSON.parse(JSON.stringify(h.skills || []));
                }
                if (h.stats && (!this.heroes[key].baseStats || !this.heroes[key].baseStats.hp)) {
                    this.heroes[key].baseStats = {
                        hp: h.stats.hp,
                        atk: h.stats.atk,
                        def: h.stats.def,
                        mdef: h.stats.mdef,
                        speed: h.stats.speed || 1.05
                    };
                }
                if (h.growth) this.heroes[key].growth = h.growth;
                if (h.name) this.heroes[key].name = h.name;
            }
        });
    }

    getHero(key) {
        return this.heroes[key];
    }

    // =========================================================================
    // STAT COMPUTATION ENGINE
    // Base + (Level * Growth * StarMultiplier) + Gear Bonuses + Rank Boost
    // =========================================================================
    getComputedStats(key) {
        const h = this.getHero(key);
        if (!h) return null;

        const starMultipliers = { 1: 1.0, 2: 1.25, 3: 1.55, 4: 1.95, 5: 2.45, 6: 3.10 };
        const starMult = starMultipliers[h.stars] || 1.55;

        // Base + Level scaling
        let hp = Math.floor(h.baseStats.hp + (h.level - 1) * h.growth.hp * starMult);
        let atk = Math.floor(h.baseStats.atk + (h.level - 1) * h.growth.atk * starMult);
        let def = Math.floor(h.baseStats.def + (h.level - 1) * h.growth.def * starMult);
        let mdef = Math.floor(h.baseStats.mdef + (h.level - 1) * h.growth.mdef * starMult);
        let speed = h.baseStats.speed;

        // Rank Promotion Boost (+8% per rank tier)
        const rankMult = 1.0 + (h.rankIndex * 0.08);
        hp = Math.floor(hp * rankMult);
        atk = Math.floor(atk * rankMult);
        def = Math.floor(def * rankMult);
        mdef = Math.floor(mdef * rankMult);

        // Add Equipped Gear Bonuses
        if (h.gearSlots) {
            h.gearSlots.forEach(slot => {
                if (slot.equipped && slot.statBonus) {
                    if (slot.statBonus.hp) hp += slot.statBonus.hp;
                    if (slot.statBonus.atk) atk += slot.statBonus.atk;
                    if (slot.statBonus.def) def += slot.statBonus.def;
                    if (slot.statBonus.mdef) mdef += slot.statBonus.mdef;
                    if (slot.statBonus.speed) speed += slot.statBonus.speed;
                }
            });
        }

        // Compute Total Hero Power (Dominion Power Score)
        const totalPower = Math.floor((hp * 0.25) + (atk * 3.2) + (def * 2.0) + (mdef * 1.8) + (h.level * 15) + (h.stars * 250));

        return {
            hp,
            maxHp: hp,
            atk,
            def,
            mdef,
            speed,
            power: totalPower
        };
    }

    // =========================================================================
    // LEVELING & EXP POTIONS
    // =========================================================================
    useExpPotion(key, potionType) {
        const potion = this.inventory.expPotions[potionType];
        if (!potion || potion.count <= 0) return { success: false, msg: "No potions left!" };

        const h = this.getHero(key);
        if (!h) return { success: false, msg: "Hero not found" };

        if (h.level >= 80) return { success: false, msg: "Max hero level reached!" };

        potion.count--;
        h.exp += potion.exp;

        let leveledUp = false;
        while (h.exp >= h.maxExp && h.level < 80) {
            h.exp -= h.maxExp;
            h.level++;
            h.maxExp = Math.floor(h.maxExp * 1.12);
            leveledUp = true;
        }

        this.syncWithCombat(key);
        if (window.SaveManager) window.SaveManager.saveGame();
        return { success: true, leveledUp, level: h.level, exp: h.exp, maxExp: h.maxExp };
    }

    // =========================================================================
    // EQUIPMENT & GEAR SLOTS
    // =========================================================================
    equipGearSlot(key, slotIndex) {
        const h = this.getHero(key);
        if (!h || !h.gearSlots || !h.gearSlots[slotIndex]) return { success: false, msg: "Invalid slot" };

        const slot = h.gearSlots[slotIndex];
        if (slot.equipped) return { success: false, msg: "Already equipped!" };

        const itemCount = this.inventory.gearInventory[slot.id] || 0;
        if (itemCount <= 0) return { success: false, msg: `Missing item: ${slot.name}` };

        this.inventory.gearInventory[slot.id]--;
        slot.equipped = true;

        this.syncWithCombat(key);
        if (window.SaveManager) window.SaveManager.saveGame();
        return { success: true, slot };
    }

    canPromote(key) {
        const h = this.getHero(key);
        if (!h || !h.gearSlots) return false;
        return h.gearSlots.every(slot => slot.equipped);
    }

    promoteHero(key) {
        const h = this.getHero(key);
        if (!h || !this.canPromote(key)) return { success: false, msg: "Equip all 6 gear slots to promote!" };

        if (h.rankIndex >= this.rankTiers.length - 1) return { success: false, msg: "Max hero rank reached!" };

        h.rankIndex++;
        const newRankName = this.rankTiers[h.rankIndex];

        h.gearSlots.forEach(slot => {
            slot.equipped = false;
            if (slot.statBonus) {
                if (slot.statBonus.hp) slot.statBonus.hp = Math.floor(slot.statBonus.hp * 1.35);
                if (slot.statBonus.atk) slot.statBonus.atk = Math.floor(slot.statBonus.atk * 1.35);
                if (slot.statBonus.def) slot.statBonus.def = Math.floor(slot.statBonus.def * 1.35);
                if (slot.statBonus.mdef) slot.statBonus.mdef = Math.floor(slot.statBonus.mdef * 1.35);
            }
        });

        this.inventory.gearInventory[h.gearSlots[0].id] = (this.inventory.gearInventory[h.gearSlots[0].id] || 0) + 1;
        this.inventory.gearInventory[h.gearSlots[1].id] = (this.inventory.gearInventory[h.gearSlots[1].id] || 0) + 1;

        if (h.rankIndex >= 5 && h.skills[3]) {
            h.skills[3].unlocked = true;
        }

        this.syncWithCombat(key);
        if (window.SaveManager) window.SaveManager.saveGame();
        return { success: true, rank: newRankName };
    }

    // =========================================================================
    // STAR EVOLUTION (SOUL STONES)
    // =========================================================================
    canEvolveStar(key) {
        const h = this.getHero(key);
        if (!h || h.stars >= 6) return false;
        return h.soulStones >= h.soulStonesNeeded;
    }

    evolveStar(key) {
        const h = this.getHero(key);
        if (!h || !this.canEvolveStar(key)) return { success: false, msg: "Not enough Soul Stones to evolve!" };

        h.soulStones -= h.soulStonesNeeded;
        h.stars++;
        h.soulStonesNeeded = this.starRequirements[h.stars] || 100;

        this.syncWithCombat(key);
        if (window.SaveManager) window.SaveManager.saveGame();
        return { success: true, stars: h.stars };
    }

    // =========================================================================
    // SKILL UPGRADES
    // =========================================================================
    upgradeSkill(key, skillIndex) {
        const h = this.getHero(key);
        if (!h || !h.skills || !h.skills[skillIndex]) return { success: false, msg: "Invalid skill" };

        const skill = h.skills[skillIndex];
        if (!skill.unlocked) return { success: false, msg: "Skill is locked by Hero Rank!" };
        if (skill.level >= h.level) return { success: false, msg: "Skill level cannot exceed Hero Level!" };

        const cost = skill.level * 450;
        if (this.inventory.gold < cost) return { success: false, msg: `Need ${cost.toLocaleString()} Gold!` };

        this.inventory.gold -= cost;
        skill.level++;

        if (window.SaveManager) window.SaveManager.saveGame();
        return { success: true, skill, newLevel: skill.level, remainingGold: this.inventory.gold };
    }

    // =========================================================================
    // SYNC COMPUTED STATS INTO GAME & COMBAT ENGINES
    // =========================================================================
    syncWithCombat(key) {
        const computed = this.getComputedStats(key);
        if (!computed) return;

        if (window.game && window.game.heroes && window.game.heroes[key]) {
            window.game.heroes[key].stats = {
                ...window.game.heroes[key].stats,
                hp: computed.hp,
                maxHp: computed.maxHp,
                atk: computed.atk,
                def: computed.def,
                mdef: computed.mdef,
                speed: computed.speed,
                power: computed.power
            };
        }

        if (window.Battle && window.Battle.heroes) {
            const bHero = window.Battle.heroes.find(h => h.key === key);
            if (bHero) {
                bHero.atk = computed.atk;
                bHero.def = computed.def;
                bHero.speed = computed.speed;
                bHero.maxHp = computed.hp;
                bHero.hp = Math.min(bHero.hp, computed.hp);
            }
        }
    }
}

window.HeroProgression = new HeroProgressionSystem();
