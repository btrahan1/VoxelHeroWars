/**
 * mobs.js - Voxel Hero Wars: Enemy Roster & Bestiary Engine (Data-Driven Architecture)
 * 
 * Aesthetic: Option A (Crisp Voxel Character Rigs + Smooth Luminous Magical FX)
 * 
 * 1. Goblin Slicer (Minion Melee - Green Skinner)
 * 2. Goblin Shaman (Minion Caster - Purple Robed Witch Doctor)
 * 3. Venom Arachnid (Minion Beast - Obsidian Carapace with Glowing Emerald Fangs)
 * 4. Orc Bonecrusher (Elite Vanguard - Heavily Spiked Iron Orc Brute)
 * 5. Gorgaroth the Corrupted Treant (Chapter 1 Supreme Boss - Towering Ancient Wood)
 * 
 * Procedural models are loaded declaratively from /data/mobs.json via VoxelModelBuilder.
 */

class VoxelMobBase {
    constructor(id, name, title, role, tier, colorTheme) {
        this.id = id;
        this.name = name;
        this.title = title;
        this.role = role; // "Melee", "Caster", "Beast", "Vanguard", "Boss"
        this.tier = tier; // "minion", "elite", "boss"
        this.colorTheme = colorTheme;
        this.baseTorsoY = 0.8;

        this.mesh = new THREE.Group();
        this.animTime = Math.random() * 5.0;
        this.currentAnim = "idle"; // "idle" | "walk" | "attack" | "skill" | "hit"
        this.animProgress = 0;
        this.animDuration = 0.8;
        this.vfxGroup = new THREE.Group();
        this.mesh.add(this.vfxGroup);
    }

    buildModel() {
        const data = DataLoader.getMob(this.id);
        if (data) {
            if (data.baseTorsoY !== undefined) this.baseTorsoY = data.baseTorsoY;
            if (data.model) {
                VoxelModelBuilder.build(data.model, this);
            }
        }
    }

    setAnimation(animName, duration = 0.8) {
        this.currentAnim = animName;
        this.animProgress = 0;
        this.animDuration = duration;
    }

    resetPose() {
        if (this.leftArm) this.leftArm.rotation.set(0, 0, 0);
        if (this.rightArm) this.rightArm.rotation.set(0, 0, 0);
        if (this.leftLeg) this.leftLeg.rotation.set(0, 0, 0);
        if (this.rightLeg) this.rightLeg.rotation.set(0, 0, 0);
        if (this.head) this.head.rotation.set(0, 0, 0);
        if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY || 0.8;
    }
}

// =========================================================================
// 1. GOBLIN SLICER (Minion Melee)
// =========================================================================
class GoblinSlicer extends VoxelMobBase {
    constructor() {
        const d = DataLoader.getMob("goblin_slicer") || {};
        super("goblin_slicer", d.name || "Goblin Slicer", d.title || "Forest Skirmisher", d.role || "Melee", d.tier || "minion", d.colorTheme || "#22c55e");
        this.stats = d.stats || { hp: 680, maxHp: 680, atk: 95, def: 35, speed: 1.25, power: 180 };
        this.baseTorsoY = d.baseTorsoY || 0.75;
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        if (this.currentAnim === "idle") {
            const bounce = Math.sin(this.animTime * 5.0) * 0.05;
            if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + bounce;
            if (this.head) this.head.rotation.y = Math.sin(this.animTime * 2.5) * 0.15;
            if (this.leftArm) this.leftArm.rotation.x = Math.sin(this.animTime * 5.0) * 0.2 + 0.3;
            if (this.rightArm) this.rightArm.rotation.x = -Math.sin(this.animTime * 5.0) * 0.2 + 0.3;
        } else if (this.currentAnim === "attack") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            const stab = Math.sin(p * Math.PI) * 1.2;
            if (this.rightArm) this.rightArm.rotation.x = 0.3 + stab;
            if (this.leftArm) this.leftArm.rotation.x = 0.3 - stab * 0.5;
            if (this.torsoGroup) this.torsoGroup.position.z = Math.sin(p * Math.PI) * 0.3;
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "skill") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (this.rightArm) this.rightArm.rotation.x = 0.4 + Math.sin(p * Math.PI * 8) * 0.9;
            if (this.leftArm) this.leftArm.rotation.x = 0.4 + Math.cos(p * Math.PI * 8) * 0.9;
            if (this.torsoGroup) this.torsoGroup.rotation.y = Math.sin(p * Math.PI * 6) * 0.4;
            if (p >= 1.0) {
                if (this.torsoGroup) this.torsoGroup.rotation.y = 0;
                this.setAnimation("idle");
            }
        }
    }
}

// =========================================================================
// 2. GOBLIN SHAMAN (Minion Caster)
// =========================================================================
class GoblinShaman extends VoxelMobBase {
    constructor() {
        const d = DataLoader.getMob("goblin_shaman") || {};
        super("goblin_shaman", d.name || "Goblin Shaman", d.title || "Witch Doctor", d.role || "Caster", d.tier || "minion", d.colorTheme || "#a855f7");
        this.stats = d.stats || { hp: 540, maxHp: 540, atk: 130, def: 25, speed: 0.95, power: 195 };
        this.baseTorsoY = d.baseTorsoY || 0.78;
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        if (this.staffOrb) {
            const scale = 1.0 + Math.sin(this.animTime * 6.0) * 0.12;
            this.staffOrb.scale.set(scale, scale, scale);
        }

        if (this.currentAnim === "idle") {
            if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 3.0) * 0.04;
            if (this.leftArm) this.leftArm.rotation.x = Math.sin(this.animTime * 2.0) * 0.2;
            if (this.rightArm) this.rightArm.rotation.x = 0.1 + Math.sin(this.animTime * 2.0) * 0.1;
        } else if (this.currentAnim === "attack" || this.currentAnim === "skill") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (this.rightArm) this.rightArm.rotation.x = -Math.sin(p * Math.PI) * 1.2;
            if (this.leftArm) this.leftArm.rotation.x = -Math.sin(p * Math.PI) * 0.8;
            if (p >= 1.0) this.setAnimation("idle");
        }
    }
}

// =========================================================================
// 3. VENOM ARACHNID (Minion Beast)
// =========================================================================
class VenomArachnid extends VoxelMobBase {
    constructor() {
        const d = DataLoader.getMob("venom_arachnid") || {};
        super("venom_arachnid", d.name || "Venom Arachnid", d.title || "Brood Stalker", d.role || "Beast", d.tier || "minion", d.colorTheme || "#10b981");
        this.stats = d.stats || { hp: 880, maxHp: 880, atk: 110, def: 50, speed: 1.05, power: 220 };
        this.baseTorsoY = d.baseTorsoY || 0.45;
        this.legs = [];
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        if (this.legs && Array.isArray(this.legs)) {
            this.legs.forEach(leg => {
                const rotY = Math.sin(this.animTime * 6.0 + (leg.phase || 0)) * 0.25;
                if (leg.group) leg.group.rotation.y = rotY;
            });
        }

        if (this.currentAnim === "idle") {
            if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 4.0) * 0.03;
        } else if (this.currentAnim === "attack" || this.currentAnim === "skill") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (this.torsoGroup) {
                this.torsoGroup.position.z = Math.sin(p * Math.PI) * 0.4;
                this.torsoGroup.rotation.x = Math.sin(p * Math.PI) * 0.3;
            }
            if (p >= 1.0) {
                if (this.torsoGroup) this.torsoGroup.rotation.x = 0;
                this.setAnimation("idle");
            }
        }
    }
}

// =========================================================================
// 4. ORC BONECRUSHER (Elite Vanguard)
// =========================================================================
class OrcBonecrusher extends VoxelMobBase {
    constructor() {
        const d = DataLoader.getMob("orc_bonecrusher") || {};
        super("orc_bonecrusher", d.name || "Orc Bonecrusher", d.title || "Warlord Vanguard", d.role || "Vanguard", d.tier || "elite", d.colorTheme || "#ef4444");
        this.stats = d.stats || { hp: 2100, maxHp: 2100, atk: 180, def: 90, speed: 0.85, power: 420 };
        this.baseTorsoY = d.baseTorsoY || 1.05;
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        if (this.currentAnim === "idle") {
            if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 3.5) * 0.04;
            if (this.rightArm) this.rightArm.rotation.x = 0.2 + Math.sin(this.animTime * 3.5) * 0.1;
            if (this.leftArm) this.leftArm.rotation.x = -0.1 + Math.sin(this.animTime * 3.5) * 0.1;
        } else if (this.currentAnim === "attack") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (this.rightArm) this.rightArm.rotation.x = -Math.sin(p * Math.PI) * 1.6;
            if (this.torsoGroup) this.torsoGroup.rotation.y = Math.sin(p * Math.PI) * 0.4;
            if (p >= 1.0) {
                if (this.torsoGroup) this.torsoGroup.rotation.y = 0;
                this.setAnimation("idle");
            }
        } else if (this.currentAnim === "skill") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (p < 0.5) {
                if (this.rightArm) this.rightArm.rotation.x = -Math.PI * 0.8;
                if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + 0.3;
            } else {
                if (this.rightArm) this.rightArm.rotation.x = 0.5;
                if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY;
            }
            if (p >= 1.0) this.setAnimation("idle");
        }
    }
}

// =========================================================================
// 5. GORGAROTH THE CORRUPTED TREANT (Chapter 1 Supreme Boss)
// =========================================================================
class GorgarothBoss extends VoxelMobBase {
    constructor() {
        const d = DataLoader.getMob("gorgaroth_boss") || {};
        super("gorgaroth_boss", d.name || "Gorgaroth", d.title || "The Corrupted Ancient", d.role || "Boss", d.tier || "boss", d.colorTheme || "#dc2626");
        this.stats = d.stats || { hp: 7500, maxHp: 7500, atk: 320, def: 140, speed: 0.7, power: 850 };
        this.baseTorsoY = d.baseTorsoY || 1.9;
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        if (this.heartOrb) {
            const pulse = 1.0 + Math.sin(this.animTime * 4.0) * 0.15;
            this.heartOrb.scale.set(pulse, pulse, pulse);
        }

        if (this.currentAnim === "idle") {
            if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 2.0) * 0.06;
            if (this.head) this.head.rotation.y = Math.sin(this.animTime * 1.2) * 0.1;
            if (this.leftArm) this.leftArm.rotation.x = Math.sin(this.animTime * 2.0) * 0.15;
            if (this.rightArm) this.rightArm.rotation.x = -Math.sin(this.animTime * 2.0) * 0.15;
        } else if (this.currentAnim === "attack") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (this.rightArm) this.rightArm.rotation.x = -Math.sin(p * Math.PI) * 1.8;
            if (this.torsoGroup) this.torsoGroup.rotation.x = Math.sin(p * Math.PI) * 0.2;
            if (p >= 1.0) {
                if (this.torsoGroup) this.torsoGroup.rotation.x = 0;
                this.setAnimation("idle");
            }
        } else if (this.currentAnim === "skill") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (p < 0.45) {
                if (this.leftArm) this.leftArm.rotation.x = -Math.PI * 0.85;
                if (this.rightArm) this.rightArm.rotation.x = -Math.PI * 0.85;
                if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY + 0.4;
            } else {
                if (this.leftArm) this.leftArm.rotation.x = 0.6;
                if (this.rightArm) this.rightArm.rotation.x = 0.6;
                if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY - 0.2;
            }
            if (p >= 1.0) this.setAnimation("idle");
        }
    }
}

// Export Mob Factory & Roster Registry
window.VoxelMobs = {
    classes: {
        goblin_slicer: GoblinSlicer,
        goblin_shaman: GoblinShaman,
        venom_arachnid: VenomArachnid,
        orc_bonecrusher: OrcBonecrusher,
        gorgaroth_boss: GorgarothBoss
    },

    create(id) {
        const Cls = this.classes[id];
        if (!Cls) {
            console.error(`Unknown mob id: ${id}`);
            return new GoblinSlicer();
        }
        return new Cls();
    },

    getAllMobDefs() {
        const mobs = (window.GameData && window.GameData.mobs) ? Object.values(window.GameData.mobs) : [];
        if (mobs.length > 0) {
            return mobs.map(m => ({
                id: m.id,
                name: m.name,
                title: m.title,
                role: m.role,
                tier: m.tier,
                hp: m.stats.hp,
                atk: m.stats.atk,
                def: m.stats.def,
                speed: m.stats.speed,
                power: m.stats.power,
                lore: m.lore,
                skills: m.skills || []
            }));
        }

        // Fallback
        return [
            { id: "goblin_slicer", name: "Goblin Slicer", title: "Forest Skirmisher", role: "Melee", tier: "minion", hp: 680, atk: 95, def: 35, speed: 1.25, power: 180, lore: "Nimble raiders armed with jagged bone blades." },
            { id: "goblin_shaman", name: "Goblin Shaman", title: "Witch Doctor", role: "Caster", tier: "minion", hp: 540, atk: 130, def: 25, speed: 0.95, power: 195, lore: "Masked practitioners of corrupted elemental sorcery." },
            { id: "venom_arachnid", name: "Venom Arachnid", title: "Brood Stalker", role: "Beast", tier: "minion", hp: 880, atk: 110, def: 50, speed: 1.05, power: 220, lore: "Carapace-plated predators nesting in ancient roots." },
            { id: "orc_bonecrusher", name: "Orc Bonecrusher", title: "Warlord Vanguard", role: "Vanguard", tier: "elite", hp: 2100, atk: 180, def: 90, speed: 0.85, power: 420, lore: "Armored orc bruisers clad in spiked iron." },
            { id: "gorgaroth_boss", name: "Gorgaroth", title: "The Corrupted Ancient", role: "Boss", tier: "boss", hp: 7500, atk: 320, def: 140, speed: 0.70, power: 850, lore: "A colossal millennium-old forest treant infected by abyssal blood." }
        ];
    }
};

window.VoxelMobBase = VoxelMobBase;
window.GoblinSlicer = GoblinSlicer;
window.GoblinShaman = GoblinShaman;
window.VenomArachnid = VenomArachnid;
window.OrcBonecrusher = OrcBonecrusher;
window.GorgarothBoss = GorgarothBoss;
