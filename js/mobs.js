/**
 * mobs.js - Voxel Hero Wars: Campaign Enemies & Bosses
 * 
 * Chapter 1 ("The Whispering Woods") Enemy Roster:
 * 1. Goblin Slicer (Minion Melee - Fast dual-bone-dagger assassin)
 * 2. Goblin Shaman (Minion Caster - Feathered horned mask, fire orb caster)
 * 3. Venom Arachnid (Minion Beast - 6-legged articulated toxic spider)
 * 4. Orc Bonecrusher (Elite Vanguard - Spiked iron skullcap, stone battle-club)
 * 5. Gorgaroth the Corrupted Treant (Chapter 1 Supreme Boss - Massive ancient titan)
 * 
 * Design: Articulated Voxel Geometry + Option A Smooth Magical/Kinetic VFX
 */

class VoxelMobBase {
    constructor(id, name, title, role, tier, colorTheme) {
        this.id = id;
        this.name = name;
        this.title = title;
        this.role = role; // "Melee", "Caster", "Beast", "Vanguard", "Boss"
        this.tier = tier; // "minion", "elite", "boss"
        this.colorTheme = colorTheme;

        this.mesh = new THREE.Group();
        this.animTime = 0;
        this.currentAnim = "idle"; // "idle" | "attack" | "skill" | "hit"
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
        if (this.head) this.head.rotation.set(0, 0, 0);
        if (this.torsoGroup) this.torsoGroup.position.y = this.baseTorsoY || 0.8;
    }
}

// =========================================================================
// 1. GOBLIN SLICER (Minion Melee)
// =========================================================================
class GoblinSlicer extends VoxelMobBase {
    constructor() {
        super("goblin_slicer", "Goblin Slicer", "Forest Skirmisher", "Melee", "minion", "#22c55e");
        this.stats = { hp: 680, maxHp: 680, atk: 95, def: 35, speed: 1.25, power: 180 };
        this.baseTorsoY = 0.75;
        this.buildModel();
    }

    buildModel() {
        const matSkin = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8 }); // Goblin green
        const matCloth = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }); // Ragged buckskin
        const matLeather = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
        const matBone = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 }); // Bone daggers
        const matEye = new THREE.MeshBasicMaterial({ color: 0xfacc15 }); // Glowing yellow eyes
        const matPupil = new THREE.MeshBasicMaterial({ color: 0x1e293b });

        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.y = this.baseTorsoY;

        // Torso - Hunched goblin body
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.35), matSkin);
        torso.castShadow = true;
        this.torsoGroup.add(torso);

        // Ragged Tunic / Loincloth
        const tunic = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.35, 0.38), matCloth);
        tunic.position.y = -0.15;
        tunic.castShadow = true;
        this.torsoGroup.add(tunic);

        // Leather Belt with copper buckle
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.4), matLeather);
        belt.position.y = -0.05;
        this.torsoGroup.add(belt);

        // Head Group (hunched forward slightly)
        this.head = new THREE.Group();
        this.head.position.set(0, 0.42, 0.12);

        const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 0.4), matSkin);
        headMesh.castShadow = true;
        this.head.add(headMesh);

        // Pointy Goblin Ears (Left & Right)
        const earGeo = new THREE.BoxGeometry(0.26, 0.12, 0.08);
        const leftEar = new THREE.Mesh(earGeo, matSkin);
        leftEar.position.set(-0.32, 0.05, -0.04);
        leftEar.rotation.z = 0.35;
        this.head.add(leftEar);

        const rightEar = new THREE.Mesh(earGeo, matSkin);
        rightEar.position.set(0.32, 0.05, -0.04);
        rightEar.rotation.z = -0.35;
        this.head.add(rightEar);

        // Eyes
        const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), matEye);
        leftEye.position.set(-0.12, 0.04, 0.21);
        this.head.add(leftEye);

        const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), matEye);
        rightEye.position.set(0.12, 0.04, 0.21);
        this.head.add(rightEye);

        // Sharp Fang
        const fang = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.04), matBone);
        fang.position.set(0.08, -0.14, 0.21);
        this.head.add(fang);

        this.torsoGroup.add(this.head);

        // Left Arm with Bone Dagger
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.36, 0.18, 0);
        const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.18), matSkin);
        leftArmMesh.position.y = -0.22;
        leftArmMesh.castShadow = true;
        this.leftArm.add(leftArmMesh);

        // Left Dagger
        const daggerLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.12), matBone);
        daggerLeft.position.set(0, -0.42, 0.15);
        daggerLeft.rotation.x = Math.PI / 4;
        this.leftArm.add(daggerLeft);
        this.torsoGroup.add(this.leftArm);

        // Right Arm with Bone Dagger
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.36, 0.18, 0);
        const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.18), matSkin);
        rightArmMesh.position.y = -0.22;
        rightArmMesh.castShadow = true;
        this.rightArm.add(rightArmMesh);

        // Right Dagger
        const daggerRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.12), matBone);
        daggerRight.position.set(0, -0.42, 0.15);
        daggerRight.rotation.x = Math.PI / 4;
        this.rightArm.add(daggerRight);
        this.torsoGroup.add(this.rightArm);

        this.mesh.add(this.torsoGroup);

        // Legs
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.16, 0.45, 0);
        const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.22), matCloth);
        leftLegMesh.position.y = -0.22;
        leftLegMesh.castShadow = true;
        this.leftLeg.add(leftLegMesh);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.16, 0.45, 0);
        const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.22), matCloth);
        rightLegMesh.position.y = -0.22;
        rightLegMesh.castShadow = true;
        this.rightLeg.add(rightLegMesh);
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        if (this.currentAnim === "idle") {
            const bounce = Math.sin(this.animTime * 5.0) * 0.05;
            this.torsoGroup.position.y = this.baseTorsoY + bounce;
            this.head.rotation.y = Math.sin(this.animTime * 2.5) * 0.15;
            this.leftArm.rotation.x = Math.sin(this.animTime * 5.0) * 0.2 + 0.3;
            this.rightArm.rotation.x = -Math.sin(this.animTime * 5.0) * 0.2 + 0.3;
        } else if (this.currentAnim === "attack") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            const stab = Math.sin(p * Math.PI) * 1.2;
            this.rightArm.rotation.x = 0.3 + stab;
            this.leftArm.rotation.x = 0.3 - stab * 0.5;
            this.torsoGroup.position.z = Math.sin(p * Math.PI) * 0.3;
            if (p >= 1.0) this.setAnimation("idle");
        } else if (this.currentAnim === "skill") {
            // Frenzied Flurry
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            this.rightArm.rotation.x = 0.4 + Math.sin(p * Math.PI * 8) * 0.9;
            this.leftArm.rotation.x = 0.4 + Math.cos(p * Math.PI * 8) * 0.9;
            this.torsoGroup.rotation.y = Math.sin(p * Math.PI * 6) * 0.4;
            if (p >= 1.0) {
                this.torsoGroup.rotation.y = 0;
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
        super("goblin_shaman", "Goblin Shaman", "Witch Doctor", "Caster", "minion", "#a855f7");
        this.stats = { hp: 540, maxHp: 540, atk: 130, def: 25, speed: 0.95, power: 195 };
        this.baseTorsoY = 0.78;
        this.buildModel();
    }

    buildModel() {
        const matSkin = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
        const matRobe = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.85 }); // Mystic purple
        const matWood = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
        const matSkull = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 }); // Ritual skull
        const matFeather = new THREE.MeshBasicMaterial({ color: 0x06b6d4 }); // Cyan ritual feathers

        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.y = this.baseTorsoY;

        // Robed Body
        const robe = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.65, 0.38), matRobe);
        robe.castShadow = true;
        this.torsoGroup.add(robe);

        // Head Group
        this.head = new THREE.Group();
        this.head.position.set(0, 0.48, 0.05);

        // Ritual Horned Skull Mask
        const skullMask = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.44), matSkull);
        skullMask.castShadow = true;
        this.head.add(skullMask);

        // Glowing Eye Cavities
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
        const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.04), eyeMat);
        leftEye.position.set(-0.13, 0.05, 0.23);
        this.head.add(leftEye);

        const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.04), eyeMat);
        rightEye.position.set(0.13, 0.05, 0.23);
        this.head.add(rightEye);

        // Feathers on Top
        const feather = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.04), matFeather);
        feather.position.set(0, 0.35, 0);
        this.head.add(feather);

        this.torsoGroup.add(this.head);

        // Left Arm (Casting hand)
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.35, 0.18, 0);
        const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.18), matRobe);
        leftArmMesh.position.y = -0.2;
        this.leftArm.add(leftArmMesh);
        this.torsoGroup.add(this.leftArm);

        // Right Arm holding Gnarled Staff
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.35, 0.18, 0);
        const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.18), matRobe);
        rightArmMesh.position.y = -0.2;
        this.rightArm.add(rightArmMesh);

        // Gnarled Staff
        const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.4, 8), matWood);
        staff.position.set(0.08, 0.1, 0.2);
        this.rightArm.add(staff);

        // Option A: Smooth Glowing Amber Crystal Orb atop staff
        const orbMat = new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xf59e0b,
            emissiveIntensity: 2.5,
            roughness: 0.1
        });
        this.staffOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), orbMat);
        this.staffOrb.position.set(0.08, 0.85, 0.2);
        this.rightArm.add(this.staffOrb);

        this.torsoGroup.add(this.rightArm);
        this.mesh.add(this.torsoGroup);

        // Legs (concealed under robe)
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.15, 0.4, 0);
        this.leftLeg.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.2), matWood));
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.15, 0.4, 0);
        this.rightLeg.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.2), matWood));
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        // Staff orb pulsation
        if (this.staffOrb) {
            const scale = 1.0 + Math.sin(this.animTime * 6.0) * 0.12;
            this.staffOrb.scale.set(scale, scale, scale);
        }

        if (this.currentAnim === "idle") {
            this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 3.0) * 0.04;
            this.leftArm.rotation.x = Math.sin(this.animTime * 2.0) * 0.2;
            this.rightArm.rotation.x = 0.1 + Math.sin(this.animTime * 2.0) * 0.1;
        } else if (this.currentAnim === "attack" || this.currentAnim === "skill") {
            // Ritual Spellcast
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            this.rightArm.rotation.x = -Math.sin(p * Math.PI) * 1.2;
            this.leftArm.rotation.x = -Math.sin(p * Math.PI) * 0.8;
            if (p >= 1.0) this.setAnimation("idle");
        }
    }
}

// =========================================================================
// 3. VENOM ARACHNID (Minion Beast)
// =========================================================================
class VenomArachnid extends VoxelMobBase {
    constructor() {
        super("venom_arachnid", "Venom Arachnid", "Brood Stalker", "Beast", "minion", "#10b981");
        this.stats = { hp: 880, maxHp: 880, atk: 110, def: 50, speed: 1.05, power: 220 };
        this.baseTorsoY = 0.45;
        this.buildModel();
    }

    buildModel() {
        const matShell = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 }); // Obsidian carapace
        const matToxin = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x059669,
            emissiveIntensity: 1.5,
            roughness: 0.2
        });
        const matEyes = new THREE.MeshBasicMaterial({ color: 0x34d399 });

        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.y = this.baseTorsoY;

        // Cephalothorax (Front head/chest)
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.5), matShell);
        head.position.z = 0.2;
        head.castShadow = true;
        this.torsoGroup.add(head);

        // Multiple Glowing Spider Eyes (4 eyes)
        const eyePositions = [[-0.12, 0.08], [0.12, 0.08], [-0.05, 0.14], [0.05, 0.14]];
        eyePositions.forEach(([ex, ey]) => {
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), matEyes);
            eye.position.set(ex, ey, 0.46);
            this.torsoGroup.add(eye);
        });

        // Glowing Fangs / Chelicerae
        const fangLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.1), matToxin);
        fangLeft.position.set(-0.14, -0.15, 0.45);
        this.torsoGroup.add(fangLeft);

        const fangRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.1), matToxin);
        fangRight.position.set(0.14, -0.15, 0.45);
        this.torsoGroup.add(fangRight);

        // Bulbous Abdomen (Rear with toxic glowing markings)
        const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.8), matShell);
        abdomen.position.set(0, 0.1, -0.45);
        abdomen.castShadow = true;
        this.torsoGroup.add(abdomen);

        // Toxic Stripes on Abdomen
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.57, 0.15), matToxin);
        stripe.position.set(0, 0.1, -0.45);
        this.torsoGroup.add(stripe);

        // 6 Articulated Spider Legs (3 on left, 3 on right)
        this.legs = [];
        const legMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });
        const zOffsets = [0.2, 0.0, -0.2];

        zOffsets.forEach((zOff, i) => {
            // Left Leg
            const leftLegGroup = new THREE.Group();
            leftLegGroup.position.set(-0.35, 0, zOff);
            const lUpper = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.1), legMat);
            lUpper.position.set(-0.25, 0.15, 0);
            lUpper.rotation.z = 0.4;
            const lLower = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), legMat);
            lLower.position.set(-0.5, -0.1, 0);
            leftLegGroup.add(lUpper, lLower);
            this.torsoGroup.add(leftLegGroup);
            this.legs.push({ group: leftLegGroup, side: -1, phase: i * 0.8 });

            // Right Leg
            const rightLegGroup = new THREE.Group();
            rightLegGroup.position.set(0.35, 0, zOff);
            const rUpper = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.1), legMat);
            rUpper.position.set(0.25, 0.15, 0);
            rUpper.rotation.z = -0.4;
            const rLower = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), legMat);
            rLower.position.set(0.5, -0.1, 0);
            rightLegGroup.add(rUpper, rLower);
            this.torsoGroup.add(rightLegGroup);
            this.legs.push({ group: rightLegGroup, side: 1, phase: i * 0.8 + Math.PI });
        });

        this.mesh.add(this.torsoGroup);
    }

    update(dt) {
        this.animTime += dt;
        // Arachnid leg scuttle & abdomen breathing
        this.legs.forEach(leg => {
            const rotY = Math.sin(this.animTime * 6.0 + leg.phase) * 0.25;
            leg.group.rotation.y = rotY;
        });

        if (this.currentAnim === "idle") {
            this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 4.0) * 0.03;
        } else if (this.currentAnim === "attack" || this.currentAnim === "skill") {
            // Lunge bite
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            this.torsoGroup.position.z = Math.sin(p * Math.PI) * 0.4;
            this.torsoGroup.rotation.x = Math.sin(p * Math.PI) * 0.3;
            if (p >= 1.0) {
                this.torsoGroup.rotation.x = 0;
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
        super("orc_bonecrusher", "Orc Bonecrusher", "Warlord Vanguard", "Vanguard", "elite", "#ef4444");
        this.stats = { hp: 2100, maxHp: 2100, atk: 180, def: 90, speed: 0.85, power: 420 };
        this.baseTorsoY = 1.05;
        this.buildModel();
    }

    buildModel() {
        const matSkin = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 }); // Dark olive orc skin
        const matIron = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
        const matSpikes = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
        const matLeather = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
        const matBone = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });
        const matEyes = new THREE.MeshBasicMaterial({ color: 0xef4444 }); // Blood red eyes

        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.y = this.baseTorsoY;

        // Massive muscular torso
        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.55), matSkin);
        chest.castShadow = true;
        this.torsoGroup.add(chest);

        // Iron Breastplate Straps
        const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.15, 0.57), matIron);
        strap1.position.y = 0.15;
        this.torsoGroup.add(strap1);

        // Spiked Iron Pauldron on Right Shoulder
        const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.4), matIron);
        pauldron.position.set(0.55, 0.45, 0);
        const spike = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.25, 0.1), matSpikes);
        spike.position.set(0.55, 0.7, 0);
        this.torsoGroup.add(pauldron, spike);

        // Head Group
        this.head = new THREE.Group();
        this.head.position.set(0, 0.65, 0.08);

        const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), matSkin);
        headMesh.castShadow = true;
        this.head.add(headMesh);

        // Horned Iron Skullcap
        const helm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.54), matIron);
        helm.position.y = 0.2;
        this.head.add(helm);

        // Iron Horns
        const hornL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.12), matSpikes);
        hornL.position.set(-0.35, 0.32, 0);
        hornL.rotation.z = -0.5;
        const hornR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.12), matSpikes);
        hornR.position.set(0.35, 0.32, 0);
        hornR.rotation.z = 0.5;
        this.head.add(hornL, hornR);

        // Glowing Crimson Eyes
        const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.04), matEyes);
        eyeL.position.set(-0.16, 0.05, 0.26);
        const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.04), matEyes);
        eyeR.position.set(0.16, 0.05, 0.26);
        this.head.add(eyeL, eyeR);

        // Prominent Lower Tusks
        const tuskL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.06), matBone);
        tuskL.position.set(-0.16, -0.16, 0.26);
        const tuskR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.06), matBone);
        tuskR.position.set(0.16, -0.16, 0.26);
        this.head.add(tuskL, tuskR);

        this.torsoGroup.add(this.head);

        // Heavy Left Arm
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.55, 0.3, 0);
        const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), matSkin);
        lArmMesh.position.y = -0.3;
        lArmMesh.castShadow = true;
        this.leftArm.add(lArmMesh);
        this.torsoGroup.add(this.leftArm);

        // Heavy Right Arm wielding Spiked Battleclub
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.55, 0.3, 0);
        const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), matSkin);
        rArmMesh.position.y = -0.3;
        rArmMesh.castShadow = true;
        this.rightArm.add(rArmMesh);

        // Colossal Spiked Stone Club
        const clubHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.2, 8), matLeather);
        clubHandle.position.set(0, -0.2, 0.3);
        clubHandle.rotation.x = Math.PI / 3;

        const clubHead = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.35), matIron);
        clubHead.position.set(0, 0.4, 0);
        clubHandle.add(clubHead);

        // Club Spikes
        for (let i = 0; i < 4; i++) {
            const spk = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.25), matSpikes);
            spk.position.set(0, 0.4, 0);
            spk.rotation.y = (i * Math.PI) / 2;
            clubHandle.add(spk);
        }

        this.rightArm.add(clubHandle);
        this.torsoGroup.add(this.rightArm);

        this.mesh.add(this.torsoGroup);

        // Massive Pillars for Legs
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.25, 0.65, 0);
        const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.34), matSkin);
        lLegMesh.position.y = -0.32;
        lLegMesh.castShadow = true;
        this.leftLeg.add(lLegMesh);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.25, 0.65, 0);
        const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.34), matSkin);
        rLegMesh.position.y = -0.32;
        rLegMesh.castShadow = true;
        this.rightLeg.add(rLegMesh);
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        if (this.currentAnim === "idle") {
            this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 3.5) * 0.04;
            this.rightArm.rotation.x = 0.2 + Math.sin(this.animTime * 3.5) * 0.1;
            this.leftArm.rotation.x = -0.1 + Math.sin(this.animTime * 3.5) * 0.1;
        } else if (this.currentAnim === "attack") {
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            this.rightArm.rotation.x = -Math.sin(p * Math.PI) * 1.6;
            this.torsoGroup.rotation.y = Math.sin(p * Math.PI) * 0.4;
            if (p >= 1.0) {
                this.torsoGroup.rotation.y = 0;
                this.setAnimation("idle");
            }
        } else if (this.currentAnim === "skill") {
            // Ground Slam Tremor
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (p < 0.5) {
                this.rightArm.rotation.x = -Math.PI * 0.8;
                this.torsoGroup.position.y = this.baseTorsoY + 0.3;
            } else {
                this.rightArm.rotation.x = 0.5;
                this.torsoGroup.position.y = this.baseTorsoY;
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
        super("gorgaroth_boss", "Gorgaroth", "The Corrupted Ancient", "Boss", "boss", "#dc2626");
        this.stats = { hp: 7500, maxHp: 7500, atk: 320, def: 140, speed: 0.7, power: 850 };
        this.baseTorsoY = 1.9;
        this.buildModel();
    }

    buildModel() {
        // Ancient Dark Wood & Corrupted Runes
        const matBark = new THREE.MeshStandardMaterial({ color: 0x271910, roughness: 0.95 }); // Charcoal bark
        const matMoss = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 }); // Mossy foliage
        const matLava = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xdc2626,
            emissiveIntensity: 2.4,
            roughness: 0.1
        });
        const matStone = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });

        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.y = this.baseTorsoY;

        // Massive Ancient Tree Trunk Torso (2.2x scale feel)
        const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 1.1), matBark);
        trunk.castShadow = true;
        this.torsoGroup.add(trunk);

        // Hollow Chest Core containing a Levitating Corrupted Molten Heart Orb (Option A)
        this.heartOrb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), matLava);
        this.heartOrb.position.set(0, 0.15, 0.35);
        this.torsoGroup.add(this.heartOrb);

        // Dedicated Heart PointLight
        const heartLight = new THREE.PointLight(0xef4444, 2.5, 6.0);
        heartLight.position.set(0, 0.15, 0.5);
        this.torsoGroup.add(heartLight);

        // Mossy Overgrown Shoulders
        const mossLeft = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 0.8), matMoss);
        mossLeft.position.set(-0.9, 0.9, 0);
        const mossRight = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 0.8), matMoss);
        mossRight.position.set(0.9, 0.9, 0);
        this.torsoGroup.add(mossLeft, mossRight);

        // Head / Ancient Bark Mask
        this.head = new THREE.Group();
        this.head.position.set(0, 1.25, 0.2);

        const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.85), matBark);
        headMesh.castShadow = true;
        this.head.add(headMesh);

        // Twisted Wood Antlers / Horns
        const antlerL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.2), matBark);
        antlerL.position.set(-0.55, 0.7, 0);
        antlerL.rotation.z = -0.4;
        const antlerR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.2), matBark);
        antlerR.position.set(0.55, 0.7, 0);
        antlerR.rotation.z = 0.4;
        this.head.add(antlerL, antlerR);

        // Fiery Glowing Eye Slits
        const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.05), matLava);
        eyeL.position.set(-0.25, 0.08, 0.44);
        const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.05), matLava);
        eyeR.position.set(0.25, 0.08, 0.44);
        this.head.add(eyeL, eyeR);

        this.torsoGroup.add(this.head);

        // Colossal Club Arms (Left & Right)
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-1.05, 0.65, 0);
        const lBicep = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), matBark);
        lBicep.position.y = -0.45;
        this.leftArm.add(lBicep);
        const lFist = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), matStone);
        lFist.position.y = -1.1;
        this.leftArm.add(lFist);
        this.torsoGroup.add(this.leftArm);

        this.rightArm = new THREE.Group();
        this.rightArm.position.set(1.05, 0.65, 0);
        const rBicep = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), matBark);
        rBicep.position.y = -0.45;
        this.rightArm.add(rBicep);
        const rFist = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), matStone);
        rFist.position.y = -1.1;
        this.rightArm.add(rFist);
        this.torsoGroup.add(this.rightArm);

        this.mesh.add(this.torsoGroup);

        // Towering Root Legs
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.48, 1.1, 0);
        const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.6), matBark);
        lLegMesh.position.y = -0.55;
        lLegMesh.castShadow = true;
        this.leftLeg.add(lLegMesh);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.48, 1.1, 0);
        const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.6), matBark);
        rLegMesh.position.y = -0.55;
        rLegMesh.castShadow = true;
        this.rightLeg.add(rLegMesh);
        this.mesh.add(this.rightLeg);
    }

    update(dt) {
        this.animTime += dt;
        // Heart orb breathing glow
        if (this.heartOrb) {
            const pulse = 1.0 + Math.sin(this.animTime * 4.0) * 0.15;
            this.heartOrb.scale.set(pulse, pulse, pulse);
        }

        if (this.currentAnim === "idle") {
            this.torsoGroup.position.y = this.baseTorsoY + Math.sin(this.animTime * 2.0) * 0.06;
            this.head.rotation.y = Math.sin(this.animTime * 1.2) * 0.1;
            this.leftArm.rotation.x = Math.sin(this.animTime * 2.0) * 0.15;
            this.rightArm.rotation.x = -Math.sin(this.animTime * 2.0) * 0.15;
        } else if (this.currentAnim === "attack") {
            // Earth Breaker Fist Slam
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            this.rightArm.rotation.x = -Math.sin(p * Math.PI) * 1.8;
            this.torsoGroup.rotation.x = Math.sin(p * Math.PI) * 0.2;
            if (p >= 1.0) {
                this.torsoGroup.rotation.x = 0;
                this.setAnimation("idle");
            }
        } else if (this.currentAnim === "skill") {
            // Verdant Cataclysm - Double fist overhead ground shockwave
            this.animProgress += dt / this.animDuration;
            const p = Math.min(this.animProgress, 1.0);
            if (p < 0.45) {
                this.leftArm.rotation.x = -Math.PI * 0.85;
                this.rightArm.rotation.x = -Math.PI * 0.85;
                this.torsoGroup.position.y = this.baseTorsoY + 0.4;
            } else {
                this.leftArm.rotation.x = 0.6;
                this.rightArm.rotation.x = 0.6;
                this.torsoGroup.position.y = this.baseTorsoY - 0.2;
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
        return [
            {
                id: "goblin_slicer",
                name: "Goblin Slicer",
                title: "Forest Skirmisher",
                role: "Melee",
                tier: "minion",
                hp: 680,
                atk: 95,
                def: 35,
                speed: 1.25,
                power: 180,
                lore: "Nimble raiders armed with jagged bone blades, attacking in quick packs from the bushes.",
                skills: ["Twin Bone Dagger Slash", "Frenzied Flurry"]
            },
            {
                id: "goblin_shaman",
                name: "Goblin Shaman",
                title: "Witch Doctor",
                role: "Caster",
                tier: "minion",
                hp: 540,
                atk: 130,
                def: 25,
                speed: 0.95,
                power: 195,
                lore: "Masked practitioners of corrupted elemental sorcery, hurling molten cinder bolts.",
                skills: ["Molten Cinder Bolt", "Ancestral Hex"]
            },
            {
                id: "venom_arachnid",
                name: "Venom Arachnid",
                title: "Brood Stalker",
                role: "Beast",
                tier: "minion",
                hp: 880,
                atk: 110,
                def: 50,
                speed: 1.05,
                power: 220,
                lore: "Carapace-plated predators that nest in the ancient roots of Whispering Woods.",
                skills: ["Venomous Mandible Bite", "Toxic Web Snare"]
            },
            {
                id: "orc_bonecrusher",
                name: "Orc Bonecrusher",
                title: "Warlord Vanguard",
                role: "Vanguard",
                tier: "elite",
                hp: 2100,
                atk: 180,
                def: 90,
                speed: 0.85,
                power: 420,
                lore: "Armored orc bruisers clad in spiked iron that pulverize shields with massive stone maces.",
                skills: ["Spiked Club Strike", "Earthquake Tremor"]
            },
            {
                id: "gorgaroth_boss",
                name: "Gorgaroth",
                title: "The Corrupted Ancient",
                role: "Boss",
                tier: "boss",
                hp: 7500,
                atk: 320,
                def: 140,
                speed: 0.70,
                power: 850,
                lore: "A colossal millennium-old forest treant infected by abyssal blood, guarding the gateway.",
                skills: ["Earth Breaker Slam", "Verdant Cataclysm", "Corrupted Heart Nova"]
            }
        ];
    }
};
