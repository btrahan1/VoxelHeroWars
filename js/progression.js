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
 */

class HeroProgressionSystem {
    constructor() {
        // Player Inventory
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
            gearInventory: {
                tank_helm: 2,
                tank_chest: 1,
                tank_gloves: 3,
                tank_ring: 2,
                tank_shield: 2,
                tank_boots: 1,

                brawler_axe: 2,
                brawler_belt: 3,
                brawler_spikes: 1,
                brawler_skull: 2,
                brawler_boots: 2,
                brawler_talisman: 1,

                mage_staff: 2,
                mage_robe: 2,
                mage_orb: 3,
                mage_amulet: 1,
                mage_circlet: 2,
                mage_sandals: 2,

                ranger_bow: 3,
                ranger_quiver: 2,
                ranger_cloak: 2,
                ranger_boots: 3,
                ranger_bracers: 1,
                ranger_ring: 2,

                support_scepter: 2,
                support_crown: 2,
                support_vestments: 2,
                support_chalice: 3,
                support_tome: 1,
                support_ring: 2
            }
        };

        // Star Requirements (Soul Stones needed per Star Level)
        this.starRequirements = {
            1: 10,
            2: 20,
            3: 50,
            4: 100,
            5: 150,
            6: 0 // Max Star
        };

        // Rank Color Tiers
        this.rankTiers = ["Grey", "Green", "Green+1", "Blue", "Blue+1", "Violet", "Violet+1", "Orange"];

        // Hero Progression Database
        this.heroes = {
            galahorn: {
                key: "galahorn",
                name: "Sir Galahorn",
                level: 45,
                exp: 1850,
                maxExp: 3200,
                stars: 3,
                soulStones: 34,
                soulStonesNeeded: 50,
                rankIndex: 3, // "Blue"
                baseStats: { hp: 2200, atk: 140, def: 85, mdef: 60, speed: 1.05 },
                growth: { hp: 65, atk: 3.5, def: 2.8, mdef: 2.0 },
                gearSlots: [
                    { id: "tank_helm",   name: "Sunforge Visor",     icon: "🪖", equipped: true,  statBonus: { hp: 280, def: 25 } },
                    { id: "tank_chest",  name: "Knight's Cuirass",   icon: "🥋", equipped: true,  statBonus: { hp: 420, def: 35 } },
                    { id: "tank_gloves", name: "Iron Gauntlets",     icon: "🧤", equipped: true,  statBonus: { def: 20, mdef: 15 } },
                    { id: "tank_ring",   name: "Crusader's Seal",    icon: "💍", equipped: false, statBonus: { hp: 150, mdef: 25 } },
                    { id: "tank_shield", name: "Tower Buckler",      icon: "🛡️", equipped: false, statBonus: { hp: 350, def: 40 } },
                    { id: "tank_boots",  name: "Heavy Sabatons",     icon: "👢", equipped: false, statBonus: { hp: 200, def: 18 } }
                ],
                skills: [
                    { name: "Aegis of the Sun", desc: "Golden hexagonal barrier grants shield and taunts.", level: 45, maxLevel: 45, unlocked: true },
                    { name: "Radiant Smite", desc: "Empowers blade with solar fire dealing physical burst.", level: 40, maxLevel: 45, unlocked: true },
                    { name: "Bulwark Aura", desc: "Passive: Increases armor for all frontline allies.", level: 35, maxLevel: 45, unlocked: true },
                    { name: "Last Stand", desc: "Survives fatal blows and regenerates health.", level: 1, maxLevel: 45, unlocked: false }
                ]
            },

            kragmor: {
                key: "kragmor",
                name: "Kragmor the Ironhide",
                level: 45,
                exp: 920,
                maxExp: 3200,
                stars: 3,
                soulStones: 50, // Ready to evolve!
                soulStonesNeeded: 50,
                rankIndex: 3,
                baseStats: { hp: 1950, atk: 190, def: 60, mdef: 40, speed: 1.15 },
                growth: { hp: 58, atk: 5.2, def: 2.0, mdef: 1.4 },
                gearSlots: [
                    { id: "brawler_axe",      name: "Twin Greataxe Shard", icon: "🪓", equipped: true,  statBonus: { atk: 45, hp: 120 } },
                    { id: "brawler_belt",     name: "Ironhide Girdle",     icon: "🥋", equipped: true,  statBonus: { hp: 320, def: 18 } },
                    { id: "brawler_spikes",   name: "Spiked Pauldrons",    icon: "⚙️", equipped: false, statBonus: { atk: 30, def: 22 } },
                    { id: "brawler_skull",    name: "Bone Skullcap",       icon: "💀", equipped: false, statBonus: { hp: 250, atk: 25 } },
                    { id: "brawler_boots",    name: "War Striders",        icon: "👢", equipped: false, statBonus: { hp: 180, speed: 0.05 } },
                    { id: "brawler_talisman", name: "Bloodfang Charm",     icon: "守", equipped: false, statBonus: { atk: 40, hp: 160 } }
                ],
                skills: [
                    { name: "Earthshaker Slam", desc: "Leaps and crashes down with twin crimson shockwaves.", level: 45, maxLevel: 45, unlocked: true },
                    { name: "Whirlwind Cleave", desc: "Spins with both axes dealing continuous slashing damage.", level: 38, maxLevel: 45, unlocked: true },
                    { name: "Berserker Rage", desc: "Attack speed increases as Kragmor loses health.", level: 32, maxLevel: 45, unlocked: true },
                    { name: "Unstoppable Force", desc: "Becomes immune to stuns and silences.", level: 1, maxLevel: 45, unlocked: false }
                ]
            },

            ignis: {
                key: "ignis",
                name: "Ignis the Cinder Weaver",
                level: 45,
                exp: 2400,
                maxExp: 3200,
                stars: 3,
                soulStones: 22,
                soulStonesNeeded: 50,
                rankIndex: 3,
                baseStats: { hp: 1350, atk: 240, def: 35, mdef: 80, speed: 0.95 },
                growth: { hp: 38, atk: 6.8, def: 1.2, mdef: 3.5 },
                gearSlots: [
                    { id: "mage_staff",   name: "Obsidian Flame Staff", icon: "🪄", equipped: true,  statBonus: { atk: 55, mdef: 20 } },
                    { id: "mage_robe",    name: "Archmage Vestments",   icon: "🥋", equipped: true,  statBonus: { hp: 240, mdef: 30 } },
                    { id: "mage_orb",     name: "Infernal Soul Orb",    icon: "🔮", equipped: false, statBonus: { atk: 48, hp: 110 } },
                    { id: "mage_amulet",  name: "Cinder Heart Amulet",  icon: "📿", equipped: false, statBonus: { atk: 35, mdef: 25 } },
                    { id: "mage_circlet", name: "Pyromancer's Band",    icon: "👑", equipped: false, statBonus: { hp: 180, mdef: 18 } },
                    { id: "mage_sandals", name: "Emberwalkers",         icon: "👡", equipped: false, statBonus: { hp: 140, atk: 25 } }
                ],
                skills: [
                    { name: "Meteor Tempest", desc: "Rains 3 cascading molten spheres onto enemy backline.", level: 45, maxLevel: 45, unlocked: true },
                    { name: "Ignite Soul", desc: "Sets the farthest enemy ablaze with damage-over-time.", level: 42, maxLevel: 45, unlocked: true },
                    { name: "Conflagration", desc: "Fire spells explode upon impact hitting adjacent foes.", level: 30, maxLevel: 45, unlocked: true },
                    { name: "Living Torch", desc: "Increases magic power when cast continuously.", level: 1, maxLevel: 45, unlocked: false }
                ]
            },

            lyra: {
                key: "lyra",
                name: "Lyra Swiftwind",
                level: 45,
                exp: 600,
                maxExp: 3200,
                stars: 3,
                soulStones: 38,
                soulStonesNeeded: 50,
                rankIndex: 3,
                baseStats: { hp: 1550, atk: 215, def: 45, mdef: 45, speed: 1.30 },
                growth: { hp: 44, atk: 5.8, def: 1.6, mdef: 1.6 },
                gearSlots: [
                    { id: "ranger_bow",     name: "Swiftwind Recurve Bow", icon: "🏹", equipped: true,  statBonus: { atk: 50, speed: 0.05 } },
                    { id: "ranger_quiver",  name: "Elven Feather Quiver", icon: "🎯", equipped: true,  statBonus: { atk: 35, hp: 150 } },
                    { id: "ranger_cloak",   name: "Shadowstalker Cloak",  icon: "🧥", equipped: false, statBonus: { hp: 220, def: 18 } },
                    { id: "ranger_boots",   name: "Windstrider Boots",    icon: "👢", equipped: false, statBonus: { speed: 0.08, def: 12 } },
                    { id: "ranger_bracers", name: "Hawkeye Bracers",      icon: "🧤", equipped: false, statBonus: { atk: 30, hp: 120 } },
                    { id: "ranger_ring",    name: "Band of the Falcon",   icon: "💍", equipped: false, statBonus: { atk: 40, mdef: 15 } }
                ],
                skills: [
                    { name: "Shadow Dash Volley", desc: "Dashes forward and fires 5 piercing celestial arrows.", level: 45, maxLevel: 45, unlocked: true },
                    { name: "Pinning Shot", desc: "Fires an arrow that roots the target in place.", level: 40, maxLevel: 45, unlocked: true },
                    { name: "True Aim", desc: "Passive: Increases critical strike chance and armor penetration.", level: 36, maxLevel: 45, unlocked: true },
                    { name: "Elven Grace", desc: "Dodges incoming physical strikes with a phantom step.", level: 1, maxLevel: 45, unlocked: false }
                ]
            },

            aurelia: {
                key: "aurelia",
                name: "Aurelia the Star Seer",
                level: 45,
                exp: 1500,
                maxExp: 3200,
                stars: 3,
                soulStones: 42,
                soulStonesNeeded: 50,
                rankIndex: 3,
                baseStats: { hp: 1450, atk: 120, def: 42, mdef: 75, speed: 1.00 },
                growth: { hp: 48, atk: 3.0, def: 1.5, mdef: 3.0 },
                gearSlots: [
                    { id: "support_scepter",   name: "Star Seer's Scepter",   icon: "🪄", equipped: true,  statBonus: { atk: 30, mdef: 35 } },
                    { id: "support_crown",     name: "Crown of Starlight",    icon: "👑", equipped: true,  statBonus: { hp: 280, mdef: 25 } },
                    { id: "support_vestments", name: "Celestial Silk Gown",   icon: "🥋", equipped: false, statBonus: { hp: 320, def: 20 } },
                    { id: "support_chalice",   name: "Chalice of Restoration", icon: "🏆", equipped: false, statBonus: { hp: 200, mdef: 30 } },
                    { id: "support_tome",      name: "Tome of Constellations",icon: "📖", equipped: false, statBonus: { atk: 25, hp: 180 } },
                    { id: "support_ring",      name: "Ring of Luminance",     icon: "💍", equipped: false, statBonus: { mdef: 35, def: 15 } }
                ],
                skills: [
                    { name: "Supernova Restoration", desc: "Cyan star orb pulses healing rings restoring party HP.", level: 45, maxLevel: 45, unlocked: true },
                    { name: "Starlight Ward", desc: "Places a protective barrier over the weakest ally.", level: 41, maxLevel: 45, unlocked: true },
                    { name: "Cosmic Blessing", desc: "Passive: Increases energy generation for the entire squad.", level: 34, maxLevel: 45, unlocked: true },
                    { name: "Astral Guidance", desc: "Revives the first fallen ally with 40% health.", level: 1, maxLevel: 45, unlocked: false }
                ]
            }
        };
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
        h.gearSlots.forEach(slot => {
            if (slot.equipped && slot.statBonus) {
                if (slot.statBonus.hp) hp += slot.statBonus.hp;
                if (slot.statBonus.atk) atk += slot.statBonus.atk;
                if (slot.statBonus.def) def += slot.statBonus.def;
                if (slot.statBonus.mdef) mdef += slot.statBonus.mdef;
                if (slot.statBonus.speed) speed += slot.statBonus.speed;
            }
        });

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
        if (!h || !h.gearSlots[slotIndex]) return { success: false, msg: "Invalid slot" };

        const slot = h.gearSlots[slotIndex];
        if (slot.equipped) return { success: false, msg: "Already equipped!" };

        const itemCount = this.inventory.gearInventory[slot.id] || 0;
        if (itemCount <= 0) return { success: false, msg: `Missing item: ${slot.name}` };

        // Deduct from inventory & equip
        this.inventory.gearInventory[slot.id]--;
        slot.equipped = true;

        this.syncWithCombat(key);
        if (window.SaveManager) window.SaveManager.saveGame();
        return { success: true, slot };
    }

    canPromote(key) {
        const h = this.getHero(key);
        if (!h) return false;
        return h.gearSlots.every(slot => slot.equipped);
    }

    promoteHero(key) {
        const h = this.getHero(key);
        if (!h || !this.canPromote(key)) return { success: false, msg: "Equip all 6 gear slots to promote!" };

        if (h.rankIndex >= this.rankTiers.length - 1) return { success: false, msg: "Max hero rank reached!" };

        // Consume equipped gear & advance rank tier
        h.rankIndex++;
        const newRankName = this.rankTiers[h.rankIndex];

        // Reset gear slots for the next rank tier with upgraded stat tiers!
        h.gearSlots.forEach(slot => {
            slot.equipped = false;
            if (slot.statBonus) {
                if (slot.statBonus.hp) slot.statBonus.hp = Math.floor(slot.statBonus.hp * 1.35);
                if (slot.statBonus.atk) slot.statBonus.atk = Math.floor(slot.statBonus.atk * 1.35);
                if (slot.statBonus.def) slot.statBonus.def = Math.floor(slot.statBonus.def * 1.35);
                if (slot.statBonus.mdef) slot.statBonus.mdef = Math.floor(slot.statBonus.mdef * 1.35);
            }
        });

        // Give player a few free starting gear pieces for the next tier
        this.inventory.gearInventory[h.gearSlots[0].id] = (this.inventory.gearInventory[h.gearSlots[0].id] || 0) + 1;
        this.inventory.gearInventory[h.gearSlots[1].id] = (this.inventory.gearInventory[h.gearSlots[1].id] || 0) + 1;

        // Unlock violet skill if reached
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
        if (!h || !h.skills[skillIndex]) return { success: false, msg: "Invalid skill" };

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

        // Update hero instance stats in window.game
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

        // Update battle engine stats if battle is active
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
