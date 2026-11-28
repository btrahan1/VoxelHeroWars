/**
 * heroes.js - Voxel Hero Wars: Signature 5-Hero Roster
 * 
 * 1. Sir Galahorn (The Sunforge Paladin - Frontline Tank)
 * 2. Kragmor the Ironhide (The Orc Berserker - Brawler)
 * 3. Ignis the Cinder Weaver (The Pyromancer Archmage - Mage DPS)
 * 4. Lyra Swiftwind (The Elven Ranger - Backline Physical DPS)
 * 5. Aurelia the Star Seer (The Celestial Healer - Support)
 * 
 * Aesthetic: Crisp Voxel Character Rigs + Smooth Luminous Magical FX (Option A)
 */

class VoxelHeroBase {
    constructor(id, name, title, role, colorTheme) {
        this.id = id;
        this.name = name;
        this.title = title;
        this.role = role; // "Tank" | "Brawler" | "Mage" | "Ranger" | "Support"
        this.colorTheme = colorTheme;

        this.mesh = new THREE.Group();
        this.animTime = 0;
        this.currentAnim = "idle"; // "idle" | "walk" | "attack" | "ultimate"
        this.animProgress = 0;
        this.animDuration = 1.0;
        this.vfxGroup = new THREE.Group();
        this.mesh.add(this.vfxGroup);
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
        super("galahorn", "Sir Galahorn", "The Sunforge Paladin", "Tank", "#3b82f6");
        this.stats = {
            hp: 3450,
            atk: 180,
            def: 320,
            mdef: 210,
            energy: 100,
            attackType: "Physical",
            position: "Frontline 1"
        };
        this.ultimateDesc = "Aegis of the Sun: Slams his tower shield down, erecting a radiant golden hexagonal barrier that shields all allies and taunts enemies.";
        this.buildModel();
    }

    buildModel() {
        // Materials
        const matSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
        const matGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
        const matBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 });
        const matCape = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7, side: THREE.DoubleSide });
        const matSkin = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.8 });

        // Torso & Armor
        this.baseTorsoY = 0.95;
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.set(0, this.baseTorsoY, 0);

        // Cuirass
        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.75, 0.45), matSteel);
        chest.castShadow = true;
        this.torsoGroup.add(chest);

        // Golden Sun Cross on Chest
        const crestV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.04), matGold);
        crestV.position.set(0, 0.05, 0.23);
        this.torsoGroup.add(crestV);
        const crestH = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.04), matGold);
        crestH.position.set(0, 0.08, 0.23);
        this.torsoGroup.add(crestH);

        // Blue Belt & Gold Buckle
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 0.47), matBlue);
        belt.position.set(0, -0.32, 0);
        this.torsoGroup.add(belt);
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.05), matGold);
        buckle.position.set(0, -0.32, 0.24);
        this.torsoGroup.add(buckle);

        // Flowing Paladin Cape
        const cape = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 0.04), matCape);
        cape.position.set(0, -0.15, -0.25);
        this.capeMesh = cape;
        this.torsoGroup.add(cape);

        // Head & Winged Helmet
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.60, 0);
        const helm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), matSteel);
        helm.castShadow = true;
        this.headGroup.add(helm);

        // Gold Wings on Helmet sides
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.22), matGold);
        wingL.position.set(-0.28, 0.16, -0.05);
        wingL.rotation.z = -0.3;
        this.headGroup.add(wingL);
        const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.22), matGold);
        wingR.position.set(0.28, 0.16, -0.05);
        wingR.rotation.z = 0.3;
        this.headGroup.add(wingR);

        // Visor Eye Slit
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
        visor.position.set(0, 0.04, 0.25);
        this.headGroup.add(visor);
        this.torsoGroup.add(this.headGroup);

        // Shoulders / Pauldrons
        const pauldronGeo = new THREE.BoxGeometry(0.32, 0.22, 0.36);
        const pLeft = new THREE.Mesh(pauldronGeo, matGold);
        pLeft.position.set(-0.48, 0.32, 0);
        this.torsoGroup.add(pLeft);
        const pRight = new THREE.Mesh(pauldronGeo, matGold);
        pRight.position.set(0.48, 0.32, 0);
        this.torsoGroup.add(pRight);

        // Left Arm & Tower Shield
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.48, 0.22, 0);
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.22), matSteel);
        armL.position.set(0, -0.22, 0);
        this.leftArm.add(armL);

        // Tower Kite Shield
        const shieldGroup = new THREE.Group();
        shieldGroup.position.set(-0.16, -0.20, 0.22);
        const shieldBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.08), matBlue);
        shieldGroup.add(shieldBody);
        const shieldBorder = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.98, 0.06), matGold);
        shieldBorder.position.z = -0.01;
        shieldGroup.add(shieldBorder);
        const shieldBoss = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.06), matGold);
        shieldBoss.position.set(0, 0.12, 0.05);
        shieldGroup.add(shieldBoss);
        this.leftArm.add(shieldGroup);
        this.torsoGroup.add(this.leftArm);

        // Right Arm & Sunforge Broadsword
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.48, 0.22, 0);
        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.22), matSteel);
        armR.position.set(0, -0.22, 0);
        this.rightArm.add(armR);

        // Sunforge Broadsword
        const sword = new THREE.Group();
        sword.position.set(0, -0.42, 0.18);
        sword.rotation.x = Math.PI / 3;
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.08), matGold);
        sword.add(hilt);
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.12), matGold);
        guard.position.set(0, 0.14, 0);
        sword.add(guard);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.05), matSteel);
        blade.position.set(0, 0.64, 0);
        sword.add(blade);
        // Glowing sun fuller
        const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), new THREE.MeshStandardMaterial({
            color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.2
        }));
        fuller.position.set(0, 0.64, 0);
        sword.add(fuller);
        this.rightArm.add(sword);
        this.torsoGroup.add(this.rightArm);

        this.mesh.add(this.torsoGroup);

        // Legs & Boots
        const legGeo = new THREE.BoxGeometry(0.26, 0.65, 0.28);
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.18, 0.65, 0);
        const ll = new THREE.Mesh(legGeo, matSteel);
        ll.position.set(0, -0.32, 0);
        this.leftLeg.add(ll);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.18, 0.65, 0);
        const rl = new THREE.Mesh(legGeo, matSteel);
        rl.position.set(0, -0.32, 0);
        this.rightLeg.add(rl);
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        if (this.currentAnim === "idle") {
            const breath = Math.sin(this.animTime * 2.2) * 0.03;
            this.torsoGroup.position.y = this.baseTorsoY + breath;
            this.rightArm.rotation.x = Math.sin(this.animTime * 2.2) * 0.06;
            this.leftArm.rotation.x = -Math.sin(this.animTime * 2.2) * 0.06;
            this.capeMesh.rotation.x = 0.08 + Math.sin(this.animTime * 3.0) * 0.04;
        } else if (this.currentAnim === "walk") {
            const swing = Math.sin(this.animTime * 7.0) * 0.55;
            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;
            this.leftArm.rotation.x = -swing * 0.6;
            this.rightArm.rotation.x = swing * 0.6;
            this.torsoGroup.position.y = this.baseTorsoY + Math.abs(Math.sin(this.animTime * 7.0)) * 0.06;
            this.capeMesh.rotation.x = 0.25 + Math.sin(this.animTime * 7.0) * 0.15;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                // Wind up sword & shield
                this.rightArm.rotation.x = -2.2 * (p / 0.4);
                this.leftArm.rotation.x = 0.8 * (p / 0.4);
            } else if (p < 0.7) {
                // Downward slash & shield bash
                const sp = (p - 0.4) / 0.3;
                this.rightArm.rotation.x = -2.2 + 3.4 * sp;
                this.leftArm.rotation.x = 0.8 - 1.6 * sp;
            } else {
                // Return to guard
                const sp = (p - 0.7) / 0.3;
                this.rightArm.rotation.x = 1.2 * (1 - sp);
                this.leftArm.rotation.x = -0.8 * (1 - sp);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.3) {
                // Raise sword and slam shield down
                this.rightArm.rotation.x = -2.8 * (p / 0.3);
                this.leftArm.rotation.x = 1.2 * (p / 0.3);
            } else if (p >= 0.3 && this.vfxGroup.children.length === 0) {
                // Spawn Aegis of the Sun Hexagonal Energy Barrier!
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

                // Ground Sun Ring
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
            // Rotate barrier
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
        super("kragmor", "Kragmor the Ironhide", "The Orc Berserker", "Brawler", "#ef4444");
        this.stats = {
            hp: 2980,
            atk: 340,
            def: 210,
            mdef: 130,
            energy: 100,
            attackType: "Physical Cleave",
            position: "Frontline 2"
        };
        this.ultimateDesc = "Earthshaker Slam: Leaps high into the air and crashes down with twin battleaxes, blasting explosive shockwave rings that stun the frontline.";
        this.buildModel();
    }

    buildModel() {
        const matOrcSkin = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
        const matIron = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
        const matDarkIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.2 });
        const matLeather = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
        const matRedEyes = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const matBone = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6 });

        this.baseTorsoY = 1.0;
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.set(0, this.baseTorsoY, 0);

        // Broad muscular chest
        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.80, 0.52), matOrcSkin);
        chest.castShadow = true;
        this.torsoGroup.add(chest);

        // Leather harness across chest
        const harness = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.16, 0.54), matLeather);
        harness.position.set(0, 0.12, 0);
        harness.rotation.z = -0.4;
        this.torsoGroup.add(harness);

        // Spiked Iron Pauldrons
        [-0.56, 0.56].forEach((x, idx) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.42), matIron);
            p.position.set(x, 0.35, 0);
            this.torsoGroup.add(p);
            const spike = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.08), matDarkIron);
            spike.position.set(x, 0.52, 0);
            this.torsoGroup.add(spike);
        });

        // Fierce Orc Head with Tusks & Topknot
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.62, 0.06);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.52), matOrcSkin);
        this.headGroup.add(head);

        // Fierce glowing red eyes
        const eyeGeo = new THREE.BoxGeometry(0.10, 0.06, 0.02);
        const eL = new THREE.Mesh(eyeGeo, matRedEyes);
        eL.position.set(-0.16, 0.08, 0.262);
        this.headGroup.add(eL);
        const eR = new THREE.Mesh(eyeGeo, matRedEyes);
        eR.position.set(0.16, 0.08, 0.262);
        this.headGroup.add(eR);

        // Underbite Jaw & Twin Tusks
        const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.20), matOrcSkin);
        jaw.position.set(0, -0.16, 0.20);
        this.headGroup.add(jaw);
        const tuskGeo = new THREE.BoxGeometry(0.08, 0.22, 0.08);
        const tL = new THREE.Mesh(tuskGeo, matBone);
        tL.position.set(-0.18, -0.04, 0.28);
        tL.rotation.z = -0.15;
        this.headGroup.add(tL);
        const tR = new THREE.Mesh(tuskGeo, matBone);
        tR.position.set(0.18, -0.04, 0.28);
        tR.rotation.z = 0.15;
        this.headGroup.add(tR);

        // Warrior Topknot hair
        const hair = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.16), matDarkIron);
        hair.position.set(0, 0.38, -0.08);
        this.headGroup.add(hair);
        this.torsoGroup.add(this.headGroup);

        // Dual Battleaxes Helper
        const makeBattleaxe = () => {
            const axe = new THREE.Group();
            const haft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.10, 0.08), matLeather);
            axe.add(haft);
            const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.04), matIron);
            b1.position.set(0.20, 0.32, 0);
            axe.add(b1);
            const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.04), matDarkIron);
            b2.position.set(-0.16, 0.32, 0);
            axe.add(b2);
            return axe;
        };

        // Left Arm & Axe
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.56, 0.25, 0);
        const aL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.28), matOrcSkin);
        aL.position.set(0, -0.25, 0);
        this.leftArm.add(aL);
        const axeL = makeBattleaxe();
        axeL.position.set(0, -0.38, 0.20);
        axeL.rotation.x = Math.PI / 3;
        this.leftArm.add(axeL);
        this.torsoGroup.add(this.leftArm);

        // Right Arm & Axe
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.56, 0.25, 0);
        const aR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.28), matOrcSkin);
        aR.position.set(0, -0.25, 0);
        this.rightArm.add(aR);
        const axeR = makeBattleaxe();
        axeR.position.set(0, -0.38, 0.20);
        axeR.rotation.x = Math.PI / 3;
        this.rightArm.add(axeR);
        this.torsoGroup.add(this.rightArm);

        this.mesh.add(this.torsoGroup);

        // Heavy Legs
        const legGeo = new THREE.BoxGeometry(0.32, 0.65, 0.34);
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.22, 0.65, 0);
        const ll = new THREE.Mesh(legGeo, matLeather);
        ll.position.set(0, -0.32, 0);
        this.leftLeg.add(ll);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.22, 0.65, 0);
        const rl = new THREE.Mesh(legGeo, matLeather);
        rl.position.set(0, -0.32, 0);
        this.rightLeg.add(rl);
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        if (this.currentAnim === "idle") {
            const heave = Math.sin(this.animTime * 2.8) * 0.04;
            this.torsoGroup.position.y = this.baseTorsoY + heave;
            this.leftArm.rotation.x = 0.2 + Math.sin(this.animTime * 2.8) * 0.08;
            this.rightArm.rotation.x = 0.2 - Math.sin(this.animTime * 2.8) * 0.08;
        } else if (this.currentAnim === "walk") {
            const swing = Math.sin(this.animTime * 8.0) * 0.6;
            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;
            this.leftArm.rotation.x = -swing * 0.7;
            this.rightArm.rotation.x = swing * 0.7;
            this.torsoGroup.position.y = this.baseTorsoY + Math.abs(Math.sin(this.animTime * 8.0)) * 0.08;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                // Raise both axes wide
                this.leftArm.rotation.x = -2.0 * (p / 0.4);
                this.rightArm.rotation.x = -2.0 * (p / 0.4);
            } else if (p < 0.7) {
                // Criss-cross dual-axe cleave
                const sp = (p - 0.4) / 0.3;
                this.leftArm.rotation.x = -2.0 + 3.2 * sp;
                this.rightArm.rotation.x = -2.0 + 3.2 * sp;
            } else {
                const sp = (p - 0.7) / 0.3;
                this.leftArm.rotation.x = 1.2 * (1 - sp);
                this.rightArm.rotation.x = 1.2 * (1 - sp);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.45) {
                // Leap 2.0 blocks into the air!
                const leap = Math.sin((p / 0.45) * Math.PI) * 2.2;
                this.mesh.position.y = leap;
                this.leftArm.rotation.x = -2.6;
                this.rightArm.rotation.x = -2.6;
            } else if (p < 0.6) {
                // Slam down to floor
                this.mesh.position.y = 0;
                this.leftArm.rotation.x = 1.4;
                this.rightArm.rotation.x = 1.4;

                if (this.vfxGroup.children.length === 0) {
                    // Twin crimson shockwave rings!
                    [2.5, 3.8].forEach((r, idx) => {
                        const ring = new THREE.Mesh(
                            new THREE.RingGeometry(0.2, r, 32),
                            new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
                        );
                        ring.rotation.x = -Math.PI / 2;
                        ring.position.y = 0.05 + idx * 0.02;
                        this.vfxGroup.add(ring);
                    });
                }
            } else {
                // Fade rings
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
        super("ignis", "Ignis the Cinder Weaver", "The Pyromancer Archmage", "Mage", "#f97316");
        this.stats = {
            hp: 2150,
            atk: 480,
            def: 120,
            mdef: 380,
            energy: 100,
            attackType: "Magic Splash",
            position: "Midline 1"
        };
        this.ultimateDesc = "Meteor Tempest: Channels arcane flame and rains 3 massive molten fireballs from the sky, detonating across the entire enemy squad.";
        this.buildModel();
    }

    buildModel() {
        const matRobeDark = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.8 });
        const matRobeRed = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
        const matGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });
        const matWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
        const matEyes = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

        this.baseTorsoY = 1.05;
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.set(0, this.baseTorsoY, 0);

        // Robes Body
        const robe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.44), matRobeDark);
        robe.castShadow = true;
        this.torsoGroup.add(robe);

        // Red Flame Cloak Stole
        const stoleL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 0.04), matRobeRed);
        stoleL.position.set(-0.18, 0, 0.23);
        this.torsoGroup.add(stoleL);
        const stoleR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 0.04), matRobeRed);
        stoleR.position.set(0.18, 0, 0.23);
        this.torsoGroup.add(stoleR);

        // Deep Shadow Cowl / Hood
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.65, 0);
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), matRobeDark);
        this.headGroup.add(cowl);
        const cowlInner = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), new THREE.MeshBasicMaterial({ color: 0x050409 }));
        cowlInner.position.set(0, 0, 0.24);
        this.headGroup.add(cowlInner);

        // Glowing Golden Eyes in darkness
        const eL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.02), matEyes);
        eL.position.set(-0.12, 0.04, 0.26);
        this.headGroup.add(eL);
        const eR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.02), matEyes);
        eR.position.set(0.12, 0.04, 0.26);
        this.headGroup.add(eR);
        this.torsoGroup.add(this.headGroup);

        // Right Hand: The Archmage Fire Staff
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.44, 0.25, 0);
        const aR = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.55, 0.20), matRobeDark);
        aR.position.set(0, -0.22, 0);
        this.rightArm.add(aR);

        const staff = new THREE.Group();
        staff.position.set(0, -0.25, 0.25);
        staff.rotation.x = Math.PI / 4;
        const woodShaft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.08), matWood);
        staff.add(woodShaft);
        const goldPinnacle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.24), matGold);
        goldPinnacle.position.set(0, 0.72, 0);
        staff.add(goldPinnacle);

        // Hovering Molten Flame Sphere on staff!
        const flameSphereMat = new THREE.MeshStandardMaterial({
            color: 0xf97316,
            emissive: 0xea580c,
            emissiveIntensity: 1.6,
            roughness: 0.1
        });
        this.staffOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), flameSphereMat);
        this.staffOrb.position.set(0, 0.95, 0);
        staff.add(this.staffOrb);
        this.rightArm.add(staff);
        this.torsoGroup.add(this.rightArm);

        // Left Hand: Floating Spellcaster Hand with 3 Orbiting Mini Sparks
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.44, 0.25, 0);
        const aL = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.55, 0.20), matRobeDark);
        aL.position.set(0, -0.22, 0);
        this.leftArm.add(aL);

        this.orbitSparks = [];
        const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        for (let i = 0; i < 3; i++) {
            const sm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), sparkMat);
            this.leftArm.add(sm);
            this.orbitSparks.push(sm);
        }
        this.torsoGroup.add(this.leftArm);

        this.mesh.add(this.torsoGroup);

        // Robe Skirt (replaces distinct legs for wizard silhouette)
        const skirtGeo = new THREE.BoxGeometry(0.68, 0.75, 0.48);
        this.skirt = new THREE.Mesh(skirtGeo, matRobeDark);
        this.skirt.position.set(0, 0.42, 0);
        this.mesh.add(this.skirt);
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        // Floating levitation bobbing
        const hover = Math.sin(this.animTime * 2.4) * 0.10;
        this.mesh.position.y = hover;

        // Orbiting flame sparks on left hand
        this.orbitSparks.forEach((s, idx) => {
            const angle = this.animTime * 4.0 + (idx * Math.PI * 2 / 3);
            s.position.set(Math.cos(angle) * 0.25, -0.45 + Math.sin(this.animTime * 3.0 + idx) * 0.08, Math.sin(angle) * 0.25);
        });

        // Pulsing staff orb
        const pulse = 1.0 + Math.sin(this.animTime * 4.5) * 0.12;
        this.staffOrb.scale.set(pulse, pulse, pulse);

        if (this.currentAnim === "idle") {
            this.rightArm.rotation.x = Math.sin(this.animTime * 2.0) * 0.08;
            this.leftArm.rotation.x = -Math.sin(this.animTime * 2.0) * 0.08;
        } else if (this.currentAnim === "walk") {
            this.torsoGroup.rotation.y = Math.sin(this.animTime * 5.0) * 0.12;
            this.skirt.rotation.x = 0.15 + Math.sin(this.animTime * 5.0) * 0.05;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.4) {
                this.rightArm.rotation.x = -1.8 * (p / 0.4);
            } else if (p < 0.7) {
                // Staff thrust cast
                this.rightArm.rotation.x = -1.8;
                if (this.vfxGroup.children.length === 0) {
                    const bolt = new THREE.Mesh(
                        new THREE.SphereGeometry(0.22, 16, 16),
                        new THREE.MeshBasicMaterial({ color: 0xf97316 })
                    );
                    bolt.position.set(0.6, 1.2, 0.8);
                    this.vfxGroup.add(bolt);
                }
            } else {
                this.rightArm.rotation.x = -1.8 * (1.0 - (p - 0.7) / 0.3);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            this.mesh.position.y = 0.8; // Hover higher
            this.rightArm.rotation.x = -2.6;
            this.leftArm.rotation.x = -2.6;

            if (p > 0.25 && this.vfxGroup.children.length === 0) {
                // Summon 3 Meteors from the sky!
                [-1.2, 0, 1.2].forEach((ox, idx) => {
                    const meteor = new THREE.Mesh(
                        new THREE.SphereGeometry(0.42, 20, 20),
                        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.0 })
                    );
                    meteor.position.set(ox, 4.0 + idx * 0.8, 1.5);
                    this.vfxGroup.add(meteor);
                });
            }

            // Animate meteors dropping down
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
        super("lyra", "Lyra Swiftwind", "The Elven Ranger", "Ranger", "#10b981");
        this.stats = {
            hp: 2280,
            atk: 420,
            def: 160,
            mdef: 180,
            energy: 100,
            attackType: "Physical Piercing",
            position: "Backline 1"
        };
        this.ultimateDesc = "Shadow Dash Volley: Teleports behind the furthest enemy hero with a critical slash, followed by a 5-arrow fan barrage.";
        this.buildModel();
    }

    buildModel() {
        const matGreen = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.7 });
        const matLeather = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
        const matGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 });
        const matSilver = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 });
        const matSkin = new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.8 });
        const matHair = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });

        this.baseTorsoY = 0.95;
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.set(0, this.baseTorsoY, 0);

        // Leather Hunter Tunic
        const tunic = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.38), matGreen);
        tunic.castShadow = true;
        this.torsoGroup.add(tunic);

        // Gold Clasps & Leather Belt
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.10, 0.40), matLeather);
        belt.position.set(0, -0.28, 0);
        this.torsoGroup.add(belt);

        // Quiver on Back with feathered arrows
        const quiver = new THREE.Group();
        quiver.position.set(0, 0.05, -0.24);
        quiver.rotation.z = 0.25;
        const qBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.65, 0.18), matLeather);
        quiver.add(qBox);
        for (let i = 0; i < 3; i++) {
            const arrow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.04), matSilver);
            arrow.position.set(-0.06 + i * 0.06, 0.38, 0);
            quiver.add(arrow);
        }
        this.torsoGroup.add(quiver);

        // Elven Head with Pointed Ears
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.58, 0);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), matSkin);
        this.headGroup.add(head);

        // Long Braided Hair
        const hair = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.20, 0.48), matHair);
        hair.position.set(0, 0.20, 0);
        this.headGroup.add(hair);

        // Pointed Elven Ears
        const earL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.06), matSkin);
        earL.position.set(-0.28, 0.06, 0);
        earL.rotation.z = -0.35;
        this.headGroup.add(earL);
        const earR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.06), matSkin);
        earR.position.set(0.28, 0.06, 0);
        earR.rotation.z = 0.35;
        this.headGroup.add(earR);
        this.torsoGroup.add(this.headGroup);

        // Left Arm: Holding the Silver Recurve Bow
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.38, 0.22, 0);
        const aL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.18), matGreen);
        aL.position.set(0, -0.22, 0);
        this.leftArm.add(aL);

        // Recurve Bow Rig
        const bow = new THREE.Group();
        bow.position.set(0, -0.28, 0.25);
        const bMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), matGold);
        bow.add(bMid);
        const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.06), matSilver);
        bTop.position.set(0, 0.32, -0.06);
        bTop.rotation.x = -0.3;
        bow.add(bTop);
        const bBot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.06), matSilver);
        bBot.position.set(0, -0.32, -0.06);
        bBot.rotation.x = 0.3;
        bow.add(bBot);
        // Bowstring
        const bString = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.05, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        bString.position.set(0, 0, -0.14);
        bow.add(bString);
        this.leftArm.add(bow);
        this.torsoGroup.add(this.leftArm);

        // Right Arm: Drawing Arm
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.38, 0.22, 0);
        const aR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.18), matGreen);
        aR.position.set(0, -0.22, 0);
        this.rightArm.add(aR);
        this.torsoGroup.add(this.rightArm);

        this.mesh.add(this.torsoGroup);

        // Slender Legs & Boots
        const legGeo = new THREE.BoxGeometry(0.20, 0.65, 0.22);
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.14, 0.65, 0);
        const ll = new THREE.Mesh(legGeo, matLeather);
        ll.position.set(0, -0.32, 0);
        this.leftLeg.add(ll);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.14, 0.65, 0);
        const rl = new THREE.Mesh(legGeo, matLeather);
        rl.position.set(0, -0.32, 0);
        this.rightLeg.add(rl);
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        if (this.currentAnim === "idle") {
            const ready = Math.sin(this.animTime * 3.0) * 0.02;
            this.torsoGroup.position.y = this.baseTorsoY + ready;
            this.leftArm.rotation.x = 0.4 + Math.sin(this.animTime * 3.0) * 0.04;
        } else if (this.currentAnim === "walk") {
            const swing = Math.sin(this.animTime * 9.0) * 0.65;
            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;
            this.leftArm.rotation.x = -swing * 0.6;
            this.rightArm.rotation.x = swing * 0.6;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.5) {
                // Raise bow and pull arrow
                this.leftArm.rotation.x = -1.4;
                this.rightArm.rotation.x = -1.3;
                this.rightArm.position.z = -0.15 * (p / 0.5);
            } else if (p < 0.7) {
                // Release arrow
                this.rightArm.position.z = 0;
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
                this.leftArm.rotation.x = -1.4 * (1.0 - (p - 0.7) / 0.3);
                this.rightArm.rotation.x = -1.3 * (1.0 - (p - 0.7) / 0.3);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.3) {
                // Shadow blur / dissolve forward
                this.mesh.position.x = 2.0 * (p / 0.3);
            } else if (p < 0.7 && this.vfxGroup.children.length === 0) {
                // Fan of 5 piercing arrows!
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
        super("aurelia", "Aurelia the Star Seer", "The Celestial Healer", "Support", "#a855f7");
        this.stats = {
            hp: 2050,
            atk: 190,
            def: 140,
            mdef: 410,
            energy: 100,
            attackType: "Magic Healer",
            position: "Backline 2"
        };
        this.ultimateDesc = "Supernova Restoration: Conjures a celestial star sphere that pulses 3 radiant shockwaves, providing massive team healing and cleansing all debuffs.";
        this.buildModel();
    }

    buildModel() {
        const matSilkWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
        const matAmethyst = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.5 });
        const matGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.15 });
        const matCyanGlow = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 1.2,
            roughness: 0.1
        });
        const matSkin = new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.8 });
        const matHair = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.6 });

        this.baseTorsoY = 1.0;
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.set(0, this.baseTorsoY, 0);

        // Priestess Gown Body
        const gown = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.75, 0.38), matSilkWhite);
        gown.castShadow = true;
        this.torsoGroup.add(gown);

        // Amethyst Sash & Gold Star Brooch
        const sash = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.40), matAmethyst);
        sash.position.set(0, -0.18, 0);
        this.torsoGroup.add(sash);
        const brooch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), matGold);
        brooch.position.set(0, -0.18, 0.22);
        this.torsoGroup.add(brooch);

        // Head with Celestial Crown & Flowing Hair
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.58, 0);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), matSkin);
        this.headGroup.add(head);

        // Indigo Star Hair
        const hair = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.48), matHair);
        hair.position.set(0, 0.02, -0.06);
        this.headGroup.add(hair);

        // Celestial 5-Point Crown
        const crown = new THREE.Group();
        crown.position.set(0, 0.28, 0);
        const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), matGold);
        crown.add(cBase);
        [-0.18, -0.09, 0, 0.09, 0.18].forEach((x, i) => {
            const h = (i === 2 ? 0.22 : 0.14);
            const pt = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.06), matGold);
            pt.position.set(x, h / 2 + 0.04, 0.22);
            crown.add(pt);
        });
        this.headGroup.add(crown);
        this.torsoGroup.add(this.headGroup);

        // Right Hand: The Celestial Star Scepter
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.38, 0.22, 0);
        const aR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.18), matSilkWhite);
        aR.position.set(0, -0.20, 0);
        this.rightArm.add(aR);

        const wand = new THREE.Group();
        wand.position.set(0, -0.22, 0.24);
        wand.rotation.x = Math.PI / 4;
        const wandRod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.20, 12), matGold);
        wand.add(wandRod);

        // Smooth Glowing Star Gem on top of wand!
        this.wandStar = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), matCyanGlow);
        this.wandStar.position.set(0, 0.68, 0);
        wand.add(this.wandStar);

        // Torus Ring Orbiting the Star Gem
        this.wandRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.26, 0.025, 8, 24),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        this.wandRing.position.set(0, 0.68, 0);
        wand.add(this.wandRing);
        this.rightArm.add(wand);
        this.torsoGroup.add(this.rightArm);

        // Left Hand: Levitating Star Gem
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.38, 0.22, 0);
        const aL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.18), matSilkWhite);
        aL.position.set(0, -0.20, 0);
        this.leftArm.add(aL);

        this.floatingOrb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), matCyanGlow);
        this.floatingOrb.position.set(0, -0.42, 0.20);
        this.leftArm.add(this.floatingOrb);
        this.torsoGroup.add(this.leftArm);

        this.mesh.add(this.torsoGroup);

        // Long Pleated Silk Gown
        const dressGeo = new THREE.BoxGeometry(0.62, 0.72, 0.44);
        this.dress = new THREE.Mesh(dressGeo, matSilkWhite);
        this.dress.position.set(0, 0.38, 0);
        this.mesh.add(this.dress);
    }

    update(dt) {
        this.animTime += dt;
        this.animProgress += dt;

        // Floating meditation
        const floatY = Math.sin(this.animTime * 2.0) * 0.12;
        this.mesh.position.y = floatY;

        // Wand star ring spin & orb pulse
        this.wandRing.rotation.x += dt * 3.0;
        this.wandRing.rotation.y += dt * 2.0;

        const pulse = 1.0 + Math.sin(this.animTime * 3.5) * 0.10;
        this.wandStar.scale.set(pulse, pulse, pulse);
        this.floatingOrb.position.y = -0.42 + Math.sin(this.animTime * 4.0) * 0.06;

        if (this.currentAnim === "idle") {
            this.rightArm.rotation.x = Math.sin(this.animTime * 1.8) * 0.08;
            this.leftArm.rotation.x = -Math.sin(this.animTime * 1.8) * 0.08;
        } else if (this.currentAnim === "walk") {
            this.dress.rotation.x = 0.10 + Math.sin(this.animTime * 4.5) * 0.04;
        } else if (this.currentAnim === "attack") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            if (p < 0.5) {
                this.rightArm.rotation.x = -1.6 * (p / 0.5);
            } else if (p < 0.7) {
                if (this.vfxGroup.children.length === 0) {
                    const healBolt = new THREE.Mesh(
                        new THREE.SphereGeometry(0.20, 16, 16),
                        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
                    );
                    healBolt.position.set(0.6, 1.2, 0.8);
                    this.vfxGroup.add(healBolt);
                }
            } else {
                this.rightArm.rotation.x = -1.6 * (1.0 - (p - 0.7) / 0.3);
            }
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "ultimate") {
            const p = Math.min(1.0, this.animProgress / this.animDuration);
            this.mesh.position.y = 0.6;
            this.rightArm.rotation.x = -2.4;
            this.leftArm.rotation.x = -2.4;

            if (p > 0.25 && this.vfxGroup.children.length === 0) {
                // Supernova Orb above head!
                const supernova = new THREE.Mesh(
                    new THREE.SphereGeometry(0.55, 24, 24),
                    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 2.2 })
                );
                supernova.position.set(0, 2.6, 0);
                this.vfxGroup.add(supernova);

                // 2 Concentric Healing Shockwave Rings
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
