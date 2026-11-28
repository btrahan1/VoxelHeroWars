/**
 * heroes.js - Voxel Hero Wars: Signature 5-Hero Roster (Data-Driven Architecture)
 * 
 * 1. Sir Galahorn (The Sunforge Paladin - Frontline Tank)
 * 2. Kragmor the Ironhide (The Orc Berserker - Brawler)
 * 3. Ignis the Cinder Weaver (The Pyromancer Archmage - Mage DPS)
 * 4. Lyra Swiftwind (The Elven Ranger - Backline Physical DPS)
 * 5. Aurelia the Star Seer (The Celestial Healer - Support)
 * 
 * Aesthetic: Crisp Voxel Character Rigs + Smooth Luminous Magical FX (Option A)
 * Procedural models are loaded declaratively from /data/heroes.json via VoxelModelBuilder.
 */

class VoxelHeroBase {
    constructor(id, name, title, role, colorTheme) {
        this.id = id;
        this.name = name;
        this.title = title;
        this.role = role; // "Tank" | "Brawler" | "Mage" | "Ranger" | "Support"
        this.colorTheme = colorTheme;
        this.baseTorsoY = 0.95;

        this.mesh = new THREE.Group();
        this.animTime = 0;
        this.currentAnim = "idle"; // "idle" | "walk" | "attack" | "ultimate"
        this.animProgress = 0;
        this.animDuration = 1.0;
        this.vfxGroup = new THREE.Group();
        this.mesh.add(this.vfxGroup);
    }

    buildModel() {
        const data = DataLoader.getHero(this.id);
        if (data) {
            if (data.baseTorsoY !== undefined) this.baseTorsoY = data.baseTorsoY;
            if (data.model) {
                VoxelModelBuilder.build(data.model, this);
            }
        }
    }

    setAnimation(animName, duration = 1.0) {
        this.currentAnim = animName;
        this.animProgress = 0;
        this.animDuration = duration;
        this.clearVfx();
    }

    clearVfx() {
        while (this.vfxGroup.children.length > 0) {
            const child = this.vfxGroup.children[0];
            this.vfxGroup.remove(child);
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                else child.material.dispose();
            }
        }
    }

    resetPose() {
        if (this.leftArm) this.leftArm.rotation.set(0, 0, 0);
        if (this.rightArm) this.rightArm.rotation.set(0, 0, 0);
        if (this.leftLeg) this.leftLeg.rotation.set(0, 0, 0);
        if (this.rightLeg) this.rightLeg.rotation.set(0, 0, 0);
        if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY || 0.95;
    }
}

// =========================================================================
// 1. SIR GALAHORN — THE SUNFORGE PALADIN (Frontline Tank)
// =========================================================================
class HeroGalahorn extends VoxelHeroBase {
    constructor() {
        const d = DataLoader.getHero("galahorn") || {};
        super("galahorn", d.name || "Sir Galahorn", d.title || "The Sunforge Paladin", d.role || "Tank", d.colorTheme || "#3b82f6");
        this.stats = d.stats || {
            hp: 3450, atk: 180, def: 320, mdef: 210, energy: 100, attackType: "Physical", position: "Frontline 1"
        };
        this.baseTorsoY = (d && d.baseTorsoY) || 0.95;
        this.ultimateDesc = d.ultimateDesc || "Aegis of the Sun: Erects a radiant golden hexagonal barrier that shields all allies.";
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        if (this.capeMesh) {
            this.capeMesh.rotation.x = Math.sin(this.animTime * 3) * 0.12 - 0.1;
        }

        const baseY = this.baseTorsoY || 0.95;

        if (this.currentAnim === "idle") {
            const breathe = Math.sin(this.animTime * 2.5) * 0.02;
            if (this.torsoGroup) this.torsoGroup.position.y = baseY + breathe;
            if (this.rightArm) this.rightArm.rotation.x = 0.2 + Math.sin(this.animTime * 2.5) * 0.05;
            if (this.leftArm) this.leftArm.rotation.x = -0.1 + Math.sin(this.animTime * 2.5) * 0.05;
        } else if (this.currentAnim === "walk") {
            const swing = Math.sin(this.animTime * 8.0) * 0.6;
            if (this.leftLeg) this.leftLeg.rotation.x = swing;
            if (this.rightLeg) this.rightLeg.rotation.x = -swing;
            if (this.leftArm) this.leftArm.rotation.x = -swing * 0.5;
            if (this.rightArm) this.rightArm.rotation.x = swing * 0.5;
            if (this.torsoGroup) this.torsoGroup.position.y = baseY + Math.abs(Math.sin(this.animTime * 8.0)) * 0.06;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                if (this.rightArm) this.rightArm.rotation.x = -1.6 * (p / 0.4);
                if (this.leftArm) this.leftArm.rotation.x = 0.4 * (p / 0.4);
            } else if (p < 0.7) {
                if (this.rightArm) this.rightArm.rotation.x = -1.6 + 2.2 * ((p - 0.4) / 0.3);
                if (this.rightArm) this.rightArm.rotation.z = -0.5 * ((p - 0.4) / 0.3);
            } else {
                if (this.rightArm) {
                    this.rightArm.rotation.x = 0.6 * (1.0 - (p - 0.7) / 0.3);
                    this.rightArm.rotation.z = 0;
                }
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.3) {
                if (this.leftArm) this.leftArm.rotation.x = -2.0 * (p / 0.3);
                if (this.rightArm) this.rightArm.rotation.x = -1.8 * (p / 0.3);
                this.mesh.position.y = 0.3 * (p / 0.3);
            } else if (p < 0.5) {
                if (this.leftArm) this.leftArm.rotation.x = 0.6;
                if (this.rightArm) this.rightArm.rotation.x = 0.6;
                this.mesh.position.y = 0;
            } else if (p < 0.9 && this.vfxGroup.children.length === 0) {
                const barrierGeo = new THREE.CylinderGeometry(1.6, 1.6, 2.2, 6, 1, true);
                const barrierMat = new THREE.MeshBasicMaterial({
                    color: 0xfbbf24,
                    transparent: true,
                    opacity: 0.45,
                    side: THREE.DoubleSide
                });
                const barrierMesh = new THREE.Mesh(barrierGeo, barrierMat);
                barrierMesh.position.set(0, 1.1, 0);
                this.vfxGroup.add(barrierMesh);

                const ringGeo = new THREE.RingGeometry(0.2, 1.8, 32);
                const ringMat = new THREE.MeshBasicMaterial({
                    color: 0xf59e0b,
                    transparent: true,
                    opacity: 0.8,
                    side: THREE.DoubleSide
                });
                const ringMesh = new THREE.Mesh(ringGeo, ringMat);
                ringMesh.rotation.x = -Math.PI / 2;
                ringMesh.position.y = 0.05;
                this.vfxGroup.add(ringMesh);
            }

            if (this.vfxGroup.children[0]) {
                this.vfxGroup.children[0].rotation.y += dt * 2.0;
            }
            if (p >= 1.0) this.setAnimation("idle");
        }
    }
}

// =========================================================================
// 2. KRAGMOR THE IRONHIDE — THE ORC BERSERKER (Frontline / Midline Brawler)
// =========================================================================
class HeroKragmor extends VoxelHeroBase {
    constructor() {
        const d = DataLoader.getHero("kragmor") || {};
        super("kragmor", d.name || "Kragmor the Ironhide", d.title || "The Orc Berserker", d.role || "Brawler", d.colorTheme || "#ef4444");
        this.stats = d.stats || {
            hp: 2980, atk: 340, def: 210, mdef: 130, energy: 100, attackType: "Physical Cleave", position: "Frontline 2"
        };
        this.baseTorsoY = (d && d.baseTorsoY) || 1.0;
        this.ultimateDesc = d.ultimateDesc || "Earthshaker Slam: Leaps into the air and crashes down with twin battleaxes.";
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        const baseY = this.baseTorsoY || 1.0;

        if (this.currentAnim === "idle") {
            const heave = Math.sin(this.animTime * 2.8) * 0.04;
            if (this.torsoGroup) this.torsoGroup.position.y = baseY + heave;
            if (this.leftArm) this.leftArm.rotation.x = 0.2 + Math.sin(this.animTime * 2.8) * 0.08;
            if (this.rightArm) this.rightArm.rotation.x = 0.2 - Math.sin(this.animTime * 2.8) * 0.08;
        } else if (this.currentAnim === "walk") {
            const swing = Math.sin(this.animTime * 8.0) * 0.6;
            if (this.leftLeg) this.leftLeg.rotation.x = swing;
            if (this.rightLeg) this.rightLeg.rotation.x = -swing;
            if (this.leftArm) this.leftArm.rotation.x = -swing * 0.7;
            if (this.rightArm) this.rightArm.rotation.x = swing * 0.7;
            if (this.torsoGroup) this.torsoGroup.position.y = baseY + Math.abs(Math.sin(this.animTime * 8.0)) * 0.08;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.35) {
                if (this.rightArm) this.rightArm.rotation.x = -2.2 * (p / 0.35);
                if (this.leftArm) this.leftArm.rotation.x = -2.2 * (p / 0.35);
            } else if (p < 0.65) {
                if (this.rightArm) this.rightArm.rotation.x = 0.8;
                if (this.leftArm) this.leftArm.rotation.x = 0.8;
            } else {
                if (this.rightArm) this.rightArm.rotation.x = 0.8 * (1.0 - (p - 0.65) / 0.35);
                if (this.leftArm) this.leftArm.rotation.x = 0.8 * (1.0 - (p - 0.65) / 0.35);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                const jumpH = Math.sin((p / 0.4) * (Math.PI / 2)) * 1.8;
                this.mesh.position.y = jumpH;
                if (this.rightArm) this.rightArm.rotation.x = -2.4;
                if (this.leftArm) this.leftArm.rotation.x = -2.4;
            } else if (p < 0.6) {
                this.mesh.position.y = 0;
                if (this.rightArm) this.rightArm.rotation.x = 0.9;
                if (this.leftArm) this.leftArm.rotation.x = 0.9;

                if (this.vfxGroup.children.length === 0) {
                    [1.2, 2.2, 3.2].forEach((radius, idx) => {
                        const ring = new THREE.Mesh(
                            new THREE.RingGeometry(radius - 0.3, radius, 32),
                            new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
                        );
                        ring.rotation.x = -Math.PI / 2;
                        ring.position.y = 0.05 + idx * 0.02;
                        this.vfxGroup.add(ring);
                    });
                }
            } else {
                this.vfxGroup.children.forEach(c => {
                    if (c.material) c.material.opacity = Math.max(0, c.material.opacity - dt * 2.5);
                });
            }
            if (p >= 1.0) {
                this.mesh.position.y = 0;
                this.setAnimation("idle");
            }
        }
    }
}

// =========================================================================
// 3. IGNIS THE CINDER WEAVER — THE PYROMANCER (Midline Magic DPS)
// =========================================================================
class HeroIgnis extends VoxelHeroBase {
    constructor() {
        const d = DataLoader.getHero("ignis") || {};
        super("ignis", d.name || "Ignis the Cinder Weaver", d.title || "The Pyromancer Archmage", d.role || "Mage", d.colorTheme || "#f97316");
        this.stats = d.stats || {
            hp: 2150, atk: 480, def: 120, mdef: 380, energy: 100, attackType: "Magic Splash", position: "Midline 1"
        };
        this.baseTorsoY = (d && d.baseTorsoY) || 1.05;
        this.ultimateDesc = d.ultimateDesc || "Meteor Tempest: Channels arcane flame and rains 3 massive molten fireballs.";
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        const hover = Math.sin(this.animTime * 2.4) * 0.10;
        this.mesh.position.y = hover;

        if (this.orbitSparks && Array.isArray(this.orbitSparks)) {
            this.orbitSparks.forEach((s, idx) => {
                const angle = this.animTime * 4.0 + (idx * Math.PI * 2 / 3);
                s.position.set(Math.cos(angle) * 0.25, -0.45 + Math.sin(this.animTime * 3.0 + idx) * 0.08, Math.sin(angle) * 0.25);
            });
        }

        if (this.staffOrb) {
            const pulse = 1.0 + Math.sin(this.animTime * 4.5) * 0.12;
            this.staffOrb.scale.set(pulse, pulse, pulse);
        }

        if (this.currentAnim === "idle") {
            if (this.rightArm) this.rightArm.rotation.x = Math.sin(this.animTime * 2.0) * 0.08;
            if (this.leftArm) this.leftArm.rotation.x = -Math.sin(this.animTime * 2.0) * 0.08;
        } else if (this.currentAnim === "walk") {
            if (this.torsoGroup) this.torsoGroup.rotation.y = Math.sin(this.animTime * 5.0) * 0.12;
            if (this.skirt) this.skirt.rotation.x = 0.15 + Math.sin(this.animTime * 5.0) * 0.05;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                if (this.rightArm) this.rightArm.rotation.x = -1.8 * (p / 0.4);
            } else if (p < 0.7) {
                if (this.rightArm) this.rightArm.rotation.x = -1.8;
                if (this.vfxGroup.children.length === 0) {
                    const bolt = new THREE.Mesh(
                        new THREE.SphereGeometry(0.22, 16, 16),
                        new THREE.MeshBasicMaterial({ color: 0xf97316 })
                    );
                    bolt.position.set(0.6, 1.2, 0.8);
                    this.vfxGroup.add(bolt);
                }
            } else {
                if (this.rightArm) this.rightArm.rotation.x = -1.8 * (1.0 - (p - 0.7) / 0.3);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            this.mesh.position.y = 0.8;
            if (this.rightArm) this.rightArm.rotation.x = -2.6;
            if (this.leftArm) this.leftArm.rotation.x = -2.6;

            if (p > 0.25 && this.vfxGroup.children.length === 0) {
                [-1.2, 0, 1.2].forEach((ox, idx) => {
                    const meteor = new THREE.Mesh(
                        new THREE.SphereGeometry(0.42, 20, 20),
                        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.0 })
                    );
                    meteor.position.set(ox, 4.0 + idx * 0.8, 1.5);
                    this.vfxGroup.add(meteor);
                });
            }

            this.vfxGroup.children.forEach(m => {
                if (m.position.y > 0.2) m.position.y -= dt * 6.5;
            });

            if (p >= 1.0) {
                this.mesh.position.y = 0;
                this.setAnimation("idle");
            }
        }
    }
}

// =========================================================================
// 4. LYRA SWIFTWIND — THE ELVEN RANGER (Backline Physical DPS)
// =========================================================================
class HeroLyra extends VoxelHeroBase {
    constructor() {
        const d = DataLoader.getHero("lyra") || {};
        super("lyra", d.name || "Lyra Swiftwind", d.title || "The Elven Ranger", d.role || "Ranger", d.colorTheme || "#10b981");
        this.stats = d.stats || {
            hp: 2280, atk: 420, def: 160, mdef: 180, energy: 100, attackType: "Physical Piercing", position: "Backline 1"
        };
        this.baseTorsoY = (d && d.baseTorsoY) || 0.95;
        this.ultimateDesc = d.ultimateDesc || "Shadow Dash Volley: Teleports behind the enemy with a critical slash, followed by a 5-arrow fan barrage.";
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        const baseY = this.baseTorsoY || 0.95;

        if (this.currentAnim === "idle") {
            const ready = Math.sin(this.animTime * 3.0) * 0.02;
            if (this.torsoGroup) this.torsoGroup.position.y = baseY + ready;
            if (this.leftArm) this.leftArm.rotation.x = 0.4 + Math.sin(this.animTime * 3.0) * 0.04;
        } else if (this.currentAnim === "walk") {
            const swing = Math.sin(this.animTime * 9.0) * 0.65;
            if (this.leftLeg) this.leftLeg.rotation.x = swing;
            if (this.rightLeg) this.rightLeg.rotation.x = -swing;
            if (this.leftArm) this.leftArm.rotation.x = -swing * 0.6;
            if (this.rightArm) this.rightArm.rotation.x = swing * 0.6;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.5) {
                if (this.leftArm) this.leftArm.rotation.x = -1.4;
                if (this.rightArm) {
                    this.rightArm.rotation.x = -1.3;
                    this.rightArm.position.z = -0.15 * (p / 0.5);
                }
            } else if (p < 0.7) {
                if (this.rightArm) this.rightArm.position.z = 0;
                if (this.vfxGroup.children.length === 0) {
                    const arrow = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8),
                        new THREE.MeshBasicMaterial({ color: 0x34d399 })
                    );
                    arrow.rotation.x = Math.PI / 2;
                    arrow.position.set(-0.2, 1.1, 0.6);
                    this.vfxGroup.add(arrow);
                }
            } else {
                if (this.leftArm) this.leftArm.rotation.x = -1.4 * (1.0 - (p - 0.7) / 0.3);
                if (this.rightArm) this.rightArm.rotation.x = -1.3 * (1.0 - (p - 0.7) / 0.3);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.3) {
                this.mesh.position.x = 2.0 * (p / 0.3);
            } else if (p < 0.7 && this.vfxGroup.children.length === 0) {
                [-0.4, -0.2, 0, 0.2, 0.4].forEach(angle => {
                    const arrow = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8),
                        new THREE.MeshBasicMaterial({ color: 0x10b981 })
                    );
                    arrow.rotation.x = Math.PI / 2;
                    arrow.rotation.y = angle;
                    arrow.position.set(0, 1.1, 0.8);
                    this.vfxGroup.add(arrow);
                });
            }
            if (p >= 1.0) {
                this.mesh.position.x = 0;
                this.setAnimation("idle");
            }
        }
    }
}

// =========================================================================
// 5. AURELIA THE STAR SEER — THE CELESTIAL HEALER (Backline Support)
// =========================================================================
class HeroAurelia extends VoxelHeroBase {
    constructor() {
        const d = DataLoader.getHero("aurelia") || {};
        super("aurelia", d.name || "Aurelia the Star Seer", d.title || "The Celestial Healer", d.role || "Support", d.colorTheme || "#a855f7");
        this.stats = d.stats || {
            hp: 2050, atk: 190, def: 140, mdef: 410, energy: 100, attackType: "Magic Healer", position: "Backline 2"
        };
        this.baseTorsoY = (d && d.baseTorsoY) || 1.0;
        this.ultimateDesc = d.ultimateDesc || "Supernova Restoration: Conjures a celestial star sphere that pulses 3 radiant shockwaves.";
        this.buildModel();
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        const levitate = Math.sin(this.animTime * 2.2) * 0.08;
        this.mesh.position.y = levitate;

        if (this.wandStar) {
            const p = 1.0 + Math.sin(this.animTime * 5.0) * 0.15;
            this.wandStar.scale.set(p, p, p);
        }
        if (this.wandRing) {
            this.wandRing.rotation.x += dt * 3.0;
            this.wandRing.rotation.y += dt * 2.0;
        }
        if (this.floatingOrb) {
            this.floatingOrb.position.y = -0.42 + Math.sin(this.animTime * 3.5) * 0.06;
        }

        if (this.currentAnim === "idle") {
            if (this.rightArm) this.rightArm.rotation.x = 0.2 + Math.sin(this.animTime * 2.0) * 0.06;
            if (this.leftArm) this.leftArm.rotation.x = -0.2 + Math.sin(this.animTime * 2.0) * 0.06;
        } else if (this.currentAnim === "walk") {
            if (this.dress) this.dress.rotation.z = Math.sin(this.animTime * 6.0) * 0.08;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                if (this.rightArm) this.rightArm.rotation.x = -1.8 * (p / 0.4);
            } else if (p < 0.7) {
                if (this.rightArm) this.rightArm.rotation.x = -1.8;
                if (this.vfxGroup.children.length === 0) {
                    const beam = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.08, 0.08, 1.8, 12),
                        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
                    );
                    beam.rotation.x = Math.PI / 2;
                    beam.position.set(0.4, 1.2, 1.2);
                    this.vfxGroup.add(beam);
                }
            } else {
                if (this.rightArm) this.rightArm.rotation.x = -1.8 * (1.0 - (p - 0.7) / 0.3);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            this.mesh.position.y = 1.0;
            if (this.rightArm) this.rightArm.rotation.x = -2.4;
            if (this.leftArm) this.leftArm.rotation.x = -2.4;

            if (p > 0.25 && this.vfxGroup.children.length === 0) {
                const supernova = new THREE.Mesh(
                    new THREE.SphereGeometry(0.55, 24, 24),
                    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 2.2 })
                );
                supernova.position.set(0, 2.6, 0);
                this.vfxGroup.add(supernova);

                [2.2, 4.0].forEach((r, idx) => {
                    const ring = new THREE.Mesh(
                        new THREE.RingGeometry(0.2, r, 32),
                        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
                    );
                    ring.rotation.x = -Math.PI / 2;
                    ring.position.y = 0.05 + idx * 0.03;
                    this.vfxGroup.add(ring);
                });
            }

            if (p >= 1.0) {
                this.mesh.position.y = 0;
                this.setAnimation("idle");
            }
        }
    }
}

// Export roster factory
const VoxelHeroRoster = {
    galahorn: () => new HeroGalahorn(),
    kragmor: () => new HeroKragmor(),
    ignis: () => new HeroIgnis(),
    lyra: () => new HeroLyra(),
    aurelia: () => new HeroAurelia()
};

window.VoxelHeroBase = VoxelHeroBase;
window.HeroGalahorn = HeroGalahorn;
window.HeroKragmor = HeroKragmor;
window.HeroIgnis = HeroIgnis;
window.HeroLyra = HeroLyra;
window.HeroAurelia = HeroAurelia;
window.VoxelHeroRoster = VoxelHeroRoster;
