/**
 * city.js - Voxel Hero Wars: Strongford Royal Citadel & Town Square
 * 
 * Features:
 *  - Grand Citadel Fortress: 4 Corner Bastion Watchtowers, stone curtain walls,
 *    crenellated parapets, glowing leaded windows, and royal banner pennants.
 *  - Multi-tier Plaza Grounds: Lush emerald park lawn, raised granite citadel deck,
 *    concentric golden marble inlays, and radial stone avenue pavements.
 *  - Lush Greenery & Water Features: 6 stylized voxel fantasy trees in stone planters,
 *    flower garden beds with blooming roses & sunflowers, twin glistening marble fountains.
 *  - 5 High-Detail Interactive Landmarks:
 *     1. Soul Atrium: 3-tier hexagonal marble dais, runic pillars, floating celestial orb
 *        with orbiting planetary rings & 4 elemental soul gems (Ruby, Sapphire, Emerald, Topaz).
 *     2. Campaign Portal: Towering obsidian stargate, glowing ancient runes, ceremonial steps,
 *        roaring torch braziers, and animated swirling cosmic energy vortex.
 *     3. PvP Arena: Grand Colosseum gate, iron spiked portcullis, crossed golden broadswords,
 *        lion crest, imperial crimson banners, training combat dummies & weapon racks.
 *     4. Merchant Bazaar: Striped canvas canopy, glowing potion flasks, wooden crates,
 *        barrel stacks, fruit baskets, and an open chest filled with gleaming gold coins.
 *     5. Valkyrie Airship Dock: Elevated timber launch gantry, boarding stairs, cargo crane,
 *        mooring mast with tether, and steampunk dirigible with spinning brass propellers.
 *  - Lively Ambient World: 140+ drifting magical firefly motes, animated torch flickers,
 *    fountain splashes, and floating interactive 3D landmark billboard badges!
 */

class VoxelCitySquare {
    constructor(scene) {
        this.scene = scene;
        this.landmarks = {};
        this.blimpPropellers = [];
        this.portalVortex = null;
        this.soulOrb = null;
        this.soulRings = [];
        this.soulGems = [];
        this.fountainJets = [];
        this.fireflyParticles = null;
        this.floatingBadges = [];
        this.torches = [];
        this.time = 0;

        this.root = new THREE.Group();
        this.scene.add(this.root);

        this.buildPlazaGround();
        this.buildCitadelFortress();
        this.buildSoulAtrium();
        this.buildCampaignPortal();
        this.buildPvPArena();
        this.buildMerchantBazaar();
        this.buildAirshipDock();
        this.buildStreetlightsAndTrees();
        this.buildTwinFountains();
        this.buildFlowerBeds();
        this.buildAmbientLifeAndFireflies();
        this.buildInteractiveBadges();
    }

    // =========================================================================
    // 1. PLAZA GROUND & DECORATIVE PAVEMENTS
    // =========================================================================
    buildPlazaGround() {
        // Outer Lush Green Park Apron
        const lawnMat = new THREE.MeshStandardMaterial({ color: 0x1e3a1e, roughness: 0.9 });
        const lawn = new THREE.Mesh(new THREE.BoxGeometry(72, 0.4, 72), lawnMat);
        lawn.position.y = -0.4;
        lawn.receiveShadow = true;
        this.root.add(lawn);

        // Raised Granite Citadel Deck
        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x243044, roughness: 0.8 });
        const deck = new THREE.Mesh(new THREE.BoxGeometry(46, 0.5, 46), stoneMat);
        deck.position.y = -0.15;
        deck.receiveShadow = true;
        this.root.add(deck);

        // Raised Outer Stone Curb Trim
        const curbMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
        const curb = new THREE.Mesh(new THREE.BoxGeometry(46.8, 0.25, 46.8), curbMat);
        curb.position.y = -0.05;
        curb.receiveShadow = true;
        this.root.add(curb);

        // Central Circular Flagstone Inlay
        const inlayMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
        const inlay = new THREE.Mesh(new THREE.CylinderGeometry(15.2, 15.2, 0.06, 36), inlayMat);
        inlay.position.y = 0.05;
        inlay.receiveShadow = true;
        this.root.add(inlay);

        // Inner Polished Marble Ring
        const innerMarbleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
        const innerRing = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.08, 36), innerMarbleMat);
        innerRing.position.y = 0.07;
        innerRing.receiveShadow = true;
        this.root.add(innerRing);

        // Concentric Gilded Royal Rings
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });
        const ring1 = new THREE.Mesh(new THREE.RingGeometry(14.8, 15.3, 48), goldMat);
        ring1.rotation.x = -Math.PI / 2;
        ring1.position.y = 0.09;
        this.root.add(ring1);

        const ring2 = new THREE.Mesh(new THREE.RingGeometry(8.3, 8.7, 48), goldMat);
        ring2.rotation.x = -Math.PI / 2;
        ring2.position.y = 0.095;
        this.root.add(ring2);

        // Paved Stone Avenues (Cross connecting the 4 quadrants)
        const pathMat = new THREE.MeshStandardMaterial({ color: 0x3b4a63, roughness: 0.75 });
        const pathN = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.04, 10), pathMat);
        pathN.position.set(0, 0.08, -10.5);
        this.root.add(pathN);

        const pathS = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.04, 10), pathMat);
        pathS.position.set(0, 0.08, 10.5);
        this.root.add(pathS);

        const pathE = new THREE.Mesh(new THREE.BoxGeometry(10, 0.04, 4.2), pathMat);
        pathE.position.set(10.5, 0.08, 0);
        this.root.add(pathE);

        const pathW = new THREE.Mesh(new THREE.BoxGeometry(10, 0.04, 4.2), pathMat);
        pathW.position.set(-10.5, 0.08, 0);
        this.root.add(pathW);
    }

    // =========================================================================
    // 2. CITADEL FORTRESS, TOWERS & BATTLEWALLS
    // =========================================================================
    buildCitadelFortress() {
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
        const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
        const windowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

        // 4 Corner Bastion Watchtowers
        const towerPositions = [
            [-22.5, -22.5],
            [22.5, -22.5],
            [-22.5, 22.5],
            [22.5, 22.5]
        ];

        towerPositions.forEach(([tx, tz]) => {
            const tower = new THREE.Group();
            tower.position.set(tx, 0, tz);

            // Tower Base
            const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 9.5, 4.4), wallMat);
            base.position.y = 4.75;
            base.castShadow = true;
            tower.add(base);

            // Stone Trim Cornice
            const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.4, 4.8), trimMat);
            cornice.position.y = 9.4;
            tower.add(cornice);

            // Crenellated Parapets
            [[-1.8, -1.8], [0, -1.8], [1.8, -1.8], [-1.8, 1.8], [0, 1.8], [1.8, 1.8], [-1.8, 0], [1.8, 0]].forEach(([cx, cz]) => {
                const cren = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), trimMat);
                cren.position.set(cx, 10.0, cz);
                tower.add(cren);
            });

            // High Slate Spire Roof (Conical Pyramidal)
            const spire = new THREE.Mesh(new THREE.ConeGeometry(2.8, 4.5, 4), roofMat);
            spire.position.y = 12.0;
            spire.rotation.y = Math.PI / 4;
            tower.add(spire);

            // Golden Spire Pin & Finial
            const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.6, 8), goldMat);
            finial.position.y = 14.8;
            tower.add(finial);

            // Fluttering Royal Pennant
            const pennant = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 0.4, 0.04),
                new THREE.MeshStandardMaterial({ color: 0x3b82f6 })
            );
            pennant.position.set(0.4, 15.2, 0);
            tower.add(pennant);

            // Glowing Leaded Glass Windows
            [-1.0, 1.0].forEach(wy => {
                const win = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 4.45), windowMat);
                win.position.set(0, 6.0 + wy * 1.5, 0);
                tower.add(win);
            });

            this.root.add(tower);
        });

        // Defensive Curtain Walls Connecting the Towers
        const wallSpecs = [
            [-22.5, 0, 1.4, 40], // West
            [22.5, 0, 1.4, 40],  // East
            [0, -22.5, 40, 1.4], // North
            [0, 22.5, 40, 1.4]   // South
        ];

        wallSpecs.forEach(([wx, wz, ww, wd]) => {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 3.2, wd), wallMat);
            wall.position.set(wx, 1.6, wz);
            wall.castShadow = true;
            this.root.add(wall);

            // Parapet Cap
            const cap = new THREE.Mesh(new THREE.BoxGeometry(ww > 2 ? ww + 0.4 : 1.8, 0.3, wd > 2 ? wd + 0.4 : 1.8), trimMat);
            cap.position.set(wx, 3.35, wz);
            this.root.add(cap);
        });

        // North Royal Citadel Keep Silhouette (Background Skyline behind portal)
        const keep = new THREE.Group();
        keep.position.set(0, 0, -26);

        const keepCenter = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 4), wallMat);
        keepCenter.position.y = 7;
        keep.add(keepCenter);

        // Keep Twin Spires
        [-6.5, 6.5].forEach(kx => {
            const kTower = new THREE.Mesh(new THREE.BoxGeometry(3.6, 17, 3.6), wallMat);
            kTower.position.set(kx, 8.5, 0);
            keep.add(kTower);

            const kSpire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.0, 4), roofMat);
            kSpire.position.set(kx, 19.5, 0);
            kSpire.rotation.y = Math.PI / 4;
            keep.add(kSpire);

            const kFin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.4, 8), goldMat);
            kFin.position.set(kx, 22.5, 0);
            keep.add(kFin);
        });

        // Keep Glowing Arched Windows
        for (let row = 0; row < 3; row++) {
            for (let col = -2; col <= 2; col++) {
                const kw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 0.1), windowMat);
                kw.position.set(col * 2.2, 6.0 + row * 2.5, 2.05);
                keep.add(kw);
            }
        }

        this.root.add(keep);
    }

    // =========================================================================
    // 3. THE SOUL ATRIUM (Center: 0, 0)
    // =========================================================================
    buildSoulAtrium() {
        const atrium = new THREE.Group();
        atrium.position.set(0, 0, 0);

        const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.15 });
        const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
        const runeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

        // 3-Tier Hexagonal Marble Dais with Golden Edging
        const d1 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 0.25, 6), marbleMat);
        d1.position.y = 0.125;
        d1.receiveShadow = true;
        atrium.add(d1);

        const d2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.25, 6), marbleMat);
        d2.position.y = 0.375;
        d2.receiveShadow = true;
        atrium.add(d2);

        const d3 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.25, 6), marbleMat);
        d3.position.y = 0.625;
        d3.receiveShadow = true;
        atrium.add(d3);

        // 4 Carved Runic Columns with Gilded Pedestals
        const colRadius = 2.9;
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI / 2) + Math.PI / 4;
            const cx = Math.cos(angle) * colRadius;
            const cz = Math.sin(angle) * colRadius;

            const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.0, 0.55), colMat);
            col.position.set(cx, 1.5, cz);
            col.castShadow = true;
            atrium.add(col);

            const cap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.75), goldMat);
            cap.position.set(cx, 3.05, cz);
            atrium.add(cap);

            const rune = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.58), runeMat);
            rune.position.set(cx, 1.5, cz);
            atrium.add(rune);
        }

        // Central Bronze Brazier
        const brazier = new THREE.Mesh(
            new THREE.CylinderGeometry(0.9, 0.55, 0.75, 8),
            new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.8, roughness: 0.3 })
        );
        brazier.position.y = 1.1;
        atrium.add(brazier);

        // Levitating Soul Summoning Orb (Smooth Cyan Sphere + Outer Aura)
        const orbMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 1.8,
            roughness: 0.1,
            metalness: 0.2
        });
        this.soulOrb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 28), orbMat);
        this.soulOrb.position.y = 2.45;
        atrium.add(this.soulOrb);

        // Orbiting Celestial Rings
        const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.045, 8, 36), ringMat1);
        ring1.position.y = 2.45;
        ring1.rotation.x = Math.PI / 4;
        atrium.add(ring1);
        this.soulRings.push(ring1);

        const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.04, 8, 36), ringMat2);
        ring2.position.y = 2.45;
        ring2.rotation.y = Math.PI / 4;
        atrium.add(ring2);
        this.soulRings.push(ring2);

        // 4 Orbiting Elemental Soul Crystals (Ruby, Sapphire, Emerald, Amethyst)
        const gemColors = [0xef4444, 0x3b82f6, 0x10b981, 0xd946ef];
        gemColors.forEach((gc, idx) => {
            const gem = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.16, 0),
                new THREE.MeshStandardMaterial({ color: gc, emissive: gc, emissiveIntensity: 1.2, roughness: 0.2 })
            );
            atrium.add(gem);
            this.soulGems.push({ mesh: gem, speed: 1.2 + idx * 0.4, radius: 1.55 + idx * 0.22, offset: (idx * Math.PI) / 2 });
        });

        // Dedicated Cyan Point Light
        const pLight = new THREE.PointLight(0x38bdf8, 2.4, 12.0);
        pLight.position.set(0, 2.9, 0);
        atrium.add(pLight);

        this.root.add(atrium);
        this.landmarks.atrium = { name: "Soul Atrium", object: atrium, camPos: { x: 0, y: 3.8, z: 6.8 }, target: { x: 0, y: 2.0, z: 0 } };
    }

    // =========================================================================
    // 4. THE CAMPAIGN DIMENSIONAL PORTAL (North: 0, -14)
    // =========================================================================
    buildCampaignPortal() {
        const portal = new THREE.Group();
        portal.position.set(0, 0, -14);

        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
        const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.7 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

        // Raised Stone Dais with Steps
        const dais = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.5, 4.8), stoneMat);
        dais.position.y = 0.25;
        portal.add(dais);

        // Twin Giant Pillars
        [-3.4, 3.4].forEach(px => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, 7.2, 1.5), obsidianMat);
            p.position.set(px, 3.6, 0);
            p.castShadow = true;
            portal.add(p);

            const pTrim = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.38, 1.65), goldMat);
            pTrim.position.set(px, 7.1, 0);
            portal.add(pTrim);

            const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 1.7), goldMat);
            pBase.position.set(px, 0.6, 0);
            portal.add(pBase);

            // Glowing Ancient Runes
            const pRune = new THREE.Mesh(
                new THREE.BoxGeometry(0.12, 3.4, 0.8),
                new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
            );
            pRune.position.set(px + (px > 0 ? -0.7 : 0.7), 3.8, 0);
            portal.add(pRune);
        });

        // Top Grand Arch Keystone & Banner
        const arch = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.5, 1.5), obsidianMat);
        arch.position.set(0, 7.2, 0);
        portal.add(arch);

        const crest = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 1.7), goldMat);
        crest.position.set(0, 8.0, 0);
        portal.add(crest);

        // Swirling Dimensional Vortex Portal
        const vortexGeo = new THREE.CircleGeometry(2.5, 32);
        const vortexMat = new THREE.MeshBasicMaterial({
            color: 0x0284c7,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.88
        });
        this.portalVortex = new THREE.Mesh(vortexGeo, vortexMat);
        this.portalVortex.position.set(0, 3.8, 0.05);
        portal.add(this.portalVortex);

        // Concentric swirling energy ring
        const vortexRing = new THREE.Mesh(
            new THREE.RingGeometry(2.45, 2.75, 36),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
        );
        vortexRing.position.set(0, 3.8, 0.06);
        portal.add(vortexRing);

        // Twin Ceremonial Stone Torch Braziers
        [-4.8, 4.8].forEach(bx => {
            this.buildBrazier(portal, bx, 0, 1.5);
        });

        // Portal Light
        const pLight = new THREE.PointLight(0x0284c7, 2.6, 14.0);
        pLight.position.set(0, 3.8, 1.4);
        portal.add(pLight);

        this.root.add(portal);
        this.landmarks.campaign = { name: "Campaign Portal", object: portal, camPos: { x: 0, y: 4.5, z: -7.5 }, target: { x: 0, y: 3.8, z: -14 } };
    }

    // =========================================================================
    // 5. THE PVP ARENA (East: 14, 0)
    // =========================================================================
    buildPvPArena() {
        const arena = new THREE.Group();
        arena.position.set(14, 0, 0);
        arena.rotation.y = -Math.PI / 2;

        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
        const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

        // Colosseum Wall Segment
        const wall = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.8, 2.0), stoneMat);
        wall.position.y = 2.9;
        wall.castShadow = true;
        arena.add(wall);

        // Arena Archway Entrance
        const archCut = new THREE.Mesh(
            new THREE.BoxGeometry(3.4, 4.0, 2.2),
            new THREE.MeshBasicMaterial({ color: 0x050409 })
        );
        archCut.position.set(0, 2.0, 0.1);
        arena.add(archCut);

        // Battlements Crenellations
        [-3.8, -1.9, 0, 1.9, 3.8].forEach(bx => {
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 2.2), stoneMat);
            b.position.set(bx, 6.25, 0);
            arena.add(b);
        });

        // Grand Crossed Swords & Golden Shield Crest
        const crestShield = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.7, 0.16), redMat);
        crestShield.position.set(0, 4.6, 1.1);
        arena.add(crestShield);

        const crestTrim = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.85, 0.08), goldMat);
        crestTrim.position.set(0, 4.6, 1.08);
        arena.add(crestTrim);

        // Crossed Broadswords
        [-0.785, 0.785].forEach(rotZ => {
            const sword = new THREE.Mesh(
                new THREE.BoxGeometry(0.14, 2.6, 0.08),
                new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
            );
            sword.position.set(0, 4.6, 1.2);
            sword.rotation.z = rotZ;
            arena.add(sword);
        });

        // Imperial Red Banners hanging on sides
        [-2.8, 2.8].forEach(bx => {
            const banner = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.4, 0.05), redMat);
            banner.position.set(bx, 3.0, 1.05);
            arena.add(banner);

            // Gold banner trim
            const bTrim = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.07), goldMat);
            bTrim.position.set(bx, 4.7, 1.06);
            arena.add(bTrim);
        });

        // Blazing Arena Wall Torches
        [-1.9, 1.9].forEach(tx => {
            this.buildTorchSconce(arena, tx, 3.2, 1.15);
        });

        // Arena Training Ground Props (Combat dummy & Weapon Rack)
        this.buildTrainingDummy(arena, -2.8, 0, 2.6);
        this.buildWeaponRack(arena, 2.8, 0, 2.6);

        this.root.add(arena);
        this.landmarks.arena = { name: "PvP Arena", object: arena, camPos: { x: 8.5, y: 4.2, z: 0 }, target: { x: 14, y: 3.0, z: 0 } };
    }

    // =========================================================================
    // 6. THE MERCHANT'S BAZAAR (South-West: -11, 9)
    // =========================================================================
    buildMerchantBazaar() {
        const shop = new THREE.Group();
        shop.position.set(-11, 0, 9);
        shop.rotation.y = Math.PI / 4;

        const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
        const plankMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
        const redClothMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 });
        const whiteClothMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

        // Wooden Shop Deck
        const plat = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 4.0), woodMat);
        plat.position.y = 0.125;
        shop.add(plat);

        // Countertop
        const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 1.0), plankMat);
        counter.position.set(0, 0.60, 0.5);
        shop.add(counter);

        // 4 Corner Canopy Posts
        [[-2.0, -1.4], [2.0, -1.4], [-2.0, 1.4], [2.0, 1.4]].forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.9, 0.16), woodMat);
            post.position.set(px, 1.45, pz);
            shop.add(post);
        });

        // Striped Canvas Awning (alternating red and white slats)
        for (let i = 0; i < 8; i++) {
            const sx = -2.1 + i * 0.6;
            const mat = (i % 2 === 0 ? redClothMat : whiteClothMat);
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 3.0), mat);
            slat.position.set(sx, 2.85, 0.1);
            slat.rotation.x = -0.15;
            shop.add(slat);
        }

        // Glowing Potion Flasks on Counter
        const flaskColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6];
        flaskColors.forEach((col, idx) => {
            const flask = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 16, 16),
                new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.1, roughness: 0.1 })
            );
            flask.position.set(-1.4 + idx * 0.7, 1.22, 0.5);
            shop.add(flask);
        });

        // Wooden Crates, Barrels & Gold Treasure Chest
        const crateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), crateMat);
        c1.position.set(2.5, 0.45, 0.6);
        shop.add(c1);

        const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), crateMat);
        c2.position.set(2.5, 1.25, 0.6);
        shop.add(c2);

        // Open Wooden Treasure Chest with Sparkling Gold Coins
        const chest = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 0.65), woodMat);
        chest.position.set(-2.5, 0.35, 0.6);
        shop.add(chest);

        const coins = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.15, 0.5), goldMat);
        coins.position.set(-2.5, 0.65, 0.6);
        shop.add(coins);

        // Hanging Brass Shop Lantern
        const lanternMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.5 });
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), lanternMat);
        lantern.position.set(0, 2.5, 1.4);
        shop.add(lantern);

        const sLight = new THREE.PointLight(0xf59e0b, 1.8, 8.0);
        sLight.position.set(0, 2.3, 1.4);
        shop.add(sLight);

        this.root.add(shop);
        this.landmarks.merchant = { name: "Merchant Bazaar", object: shop, camPos: { x: -6.5, y: 3.5, z: 6.8 }, target: { x: -11, y: 1.6, z: 9 } };
    }

    // =========================================================================
    // 7. THE VALKYRIE AIRSHIP / BLIMP DOCK (North-West: -12, -9)
    // =========================================================================
    buildAirshipDock() {
        const dock = new THREE.Group();
        dock.position.set(-12, 0, -9);

        const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
        const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.3 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

        // Elevated Timber Launch Gantry Platform
        const platform = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 7.0), woodMat);
        platform.position.set(0, 3.5, 0);
        platform.receiveShadow = true;
        dock.add(platform);

        // 4 Gantry Support Legs
        [[-2.0, -3.0], [2.0, -3.0], [-2.0, 3.0], [2.0, 3.0]].forEach(([gx, gz]) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.5, 0.4), woodMat);
            leg.position.set(gx, 1.75, gz);
            dock.add(leg);
        });

        // Boarding Stairs leading up to the gantry
        for (let s = 0; s < 7; s++) {
            const step = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.5), woodMat);
            step.position.set(2.4 + s * 0.4, s * 0.45, 0);
            dock.add(step);
        }

        // Mooring Mast with Golden Lantern
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.6, 12), metalMat);
        mast.position.set(0, 5.3, -3.0);
        dock.add(mast);

        // ----------------------------------------------------
        // THE VALKYRIE STEAMPUNK BLIMP
        // ----------------------------------------------------
        const blimp = new THREE.Group();
        blimp.position.set(0, 5.8, 0.5);

        // Aerostat Gas Envelope (Rich Royal Purple with metallic sheen)
        const gasEnvelopeMat = new THREE.MeshStandardMaterial({
            color: 0x7c3aed,
            roughness: 0.35,
            metalness: 0.25
        });
        const balloon = new THREE.Mesh(new THREE.SphereGeometry(1.65, 24, 24), gasEnvelopeMat);
        balloon.scale.set(1.0, 1.0, 2.4);
        balloon.castShadow = true;
        blimp.add(balloon);

        // Gilded Balloon Ribs & Center Band
        const centerRib = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.05, 8, 36), goldMat);
        blimp.add(centerRib);

        // Suspended Gondola Cabin (Wooden Ship Hull)
        const gondola = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 2.6), woodMat);
        gondola.position.set(0, -1.55, 0);
        blimp.add(gondola);

        // Gondola Glowing Portholes
        const glassMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        [-0.7, 0, 0.7].forEach(pz => {
            const pL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.25), glassMat);
            pL.position.set(-0.58, -1.55, pz);
            blimp.add(pL);
            const pR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.25, 0.25), glassMat);
            pR.position.set(0.58, -1.55, pz);
            blimp.add(pR);
        });

        // Twin Stern Propellers
        [-0.75, 0.75].forEach(px => {
            const propGroup = new THREE.Group();
            propGroup.position.set(px, -1.45, -1.45);

            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12), metalMat);
            hub.rotation.x = Math.PI / 2;
            propGroup.add(hub);

            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.02), goldMat);
            propGroup.add(blade);

            blimp.add(propGroup);
            this.blimpPropellers.push(propGroup);
        });

        dock.add(blimp);
        this.blimpGroup = blimp;

        this.root.add(dock);
        this.landmarks.airship = { name: "Valkyrie Airship", object: dock, camPos: { x: -6.5, y: 7.5, z: -3.5 }, target: { x: -12, y: 5.5, z: -8 } };
    }

    // =========================================================================
    // 8. VOXEL FANTASY TREES & ORNATE STREETLIGHTS
    // =========================================================================
    buildStreetlightsAndTrees() {
        // 6 Stylized Voxel Fantasy Trees with tiered block foliage
        const cityData = (window.DataLoader && DataLoader.getCity()) || {};
        const treeLocations = cityData.treeLocations || [
            [-11, -3], [11, -8], [11, 8], [-16, 2], [8.5, 11.5], [-8.5, 11.5]
        ];

        treeLocations.forEach(([tx, tz], idx) => {
            this.buildVoxelTree(tx, tz, 0.9 + (idx % 3) * 0.15);
        });

        // 6 Plaza Perimeter Streetlights (Ornate Warm Amber Lanterns)
        const lightPositions = cityData.streetlightLocations || [
            [-7.5, -7.5], [7.5, -7.5], [-7.5, 7.5], [7.5, 7.5], [0, -8.5], [0, 8.5]
        ];
        const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
        const lanternGlassMat = new THREE.MeshStandardMaterial({
            color: 0xffedd5,
            emissive: 0xf59e0b,
            emissiveIntensity: 2.2,
            roughness: 0.1
        });

        lightPositions.forEach(([lx, lz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 3.2, 12), postMat);
            post.position.set(lx, 1.6, lz);
            this.root.add(post);

            // Lamp Lantern Head
            const lanternHead = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.45), lanternGlassMat);
            lanternHead.position.set(lx, 3.3, lz);
            this.root.add(lanternHead);

            // Point Light
            const light = new THREE.PointLight(0xf59e0b, 1.4, 8.5);
            light.position.set(lx, 3.3, lz);
            this.root.add(light);
            this.torches.push(light);
        });
    }

    // =========================================================================
    // 9. TWIN MARBLE WATER FOUNTAINS
    // =========================================================================
    buildTwinFountains() {
        const fountainPositions = [
            [8.5, -8.5], // North-East
            [-8.5, -8.5] // North-West
        ];

        const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
        const waterMat = new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            emissive: 0x0369a1,
            emissiveIntensity: 0.6,
            roughness: 0.1,
            metalness: 0.1
        });

        fountainPositions.forEach(([fx, fz]) => {
            const fountain = new THREE.Group();
            fountain.position.set(fx, 0, fz);

            // Lower Basin (Hexagonal)
            const b1 = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 0.45, 6), marbleMat);
            b1.position.y = 0.225;
            fountain.add(b1);

            // Water Surface
            const water = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.05, 16), waterMat);
            water.position.y = 0.45;
            fountain.add(water);

            // Central Column
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.2, 8), marbleMat);
            col.position.y = 0.9;
            fountain.add(col);

            // Upper Basin
            const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.25, 6), marbleMat);
            b2.position.y = 1.35;
            fountain.add(b2);

            // Spouting Water Top Jet
            const jetMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
            const jet = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 8), jetMat);
            jet.position.y = 1.7;
            fountain.add(jet);
            this.fountainJets.push(jet);

            this.root.add(fountain);
        });
    }

    // =========================================================================
    // 10. FLOWER GARDEN PLANTERS
    // =========================================================================
    buildFlowerBeds() {
        const bedPositions = [
            [-5.5, -3.5, 0],
            [-5.5, 3.5, 0],
            [5.5, -3.5, 0],
            [5.5, 3.5, 0]
        ];

        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
        const soilMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
        const flowerColors = [0xef4444, 0xf59e0b, 0xec4899, 0x3b82f6];

        bedPositions.forEach(([bx, bz, rot]) => {
            const bed = new THREE.Group();
            bed.position.set(bx, 0, bz);
            bed.rotation.y = rot;

            // Stone Planter Box
            const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 1.2), stoneMat);
            box.position.y = 0.175;
            bed.add(box);

            // Rich Soil
            const soil = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.9), soilMat);
            soil.position.y = 0.36;
            bed.add(soil);

            // Voxel Flowers
            for (let f = 0; f < 5; f++) {
                const col = flowerColors[f % flowerColors.length];
                const stem = new THREE.Mesh(
                    new THREE.BoxGeometry(0.04, 0.3, 0.04),
                    new THREE.MeshStandardMaterial({ color: 0x16a34a })
                );
                stem.position.set(-0.7 + f * 0.35, 0.5, (f % 2 === 0 ? 0.15 : -0.15));
                bed.add(stem);

                const blossom = new THREE.Mesh(
                    new THREE.BoxGeometry(0.16, 0.16, 0.16),
                    new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
                );
                blossom.position.set(-0.7 + f * 0.35, 0.68, (f % 2 === 0 ? 0.15 : -0.15));
                bed.add(blossom);
            }

            this.root.add(bed);
        });
    }

    // =========================================================================
    // 11. AMBIENT DRIFTING FIREFLIES / SPARKLES
    // =========================================================================
    buildAmbientLifeAndFireflies() {
        const particleCount = 140;
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        const colPalette = [
            new THREE.Color(0xfacc15), // Golden fairy dust
            new THREE.Color(0x38bdf8), // Celestial cyan
            new THREE.Color(0xec4899), // Arcane pink
            new THREE.Color(0x4ade80)  // Verdant emerald
        ];

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3 + 0] = (Math.random() - 0.5) * 36;
            positions[i * 3 + 1] = 0.5 + Math.random() * 4.5;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 36;

            const c = colPalette[i % colPalette.length];
            colors[i * 3 + 0] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const pMat = new THREE.PointsMaterial({
            size: 0.22,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending
        });

        this.fireflyParticles = new THREE.Points(geom, pMat);
        this.root.add(this.fireflyParticles);
    }

    // =========================================================================
    // 12. FLOATING 3D LANDMARK BILLBOARD BADGES
    // =========================================================================
    buildInteractiveBadges() {
        const cityData = (window.DataLoader && DataLoader.getCity()) || {};
        let badgeConfigs = [];
        if (cityData.landmarks) {
            badgeConfigs = Object.entries(cityData.landmarks).map(([key, lm]) => ({
                key,
                text: (lm.badge && lm.badge.text) || lm.name,
                icon: (lm.badge && lm.badge.icon) || '✨',
                color: (lm.badge && lm.badge.color) || '#38bdf8',
                pos: (lm.badge && lm.badge.pos) || [0, 5, 0]
            }));
        } else {
            badgeConfigs = [
                { key: 'atrium',   text: 'Soul Atrium',     icon: '🔮', color: '#38bdf8', pos: [0, 4.8, 0] },
                { key: 'campaign', text: 'Campaign Portal', icon: '🌌', color: '#0ea5e9', pos: [0, 9.5, -13.5] },
                { key: 'arena',    text: 'PvP Arena',       icon: '⚔️', color: '#ef4444', pos: [14, 7.8, 0] },
                { key: 'merchant', text: 'Merchant Bazaar', icon: '🛒', color: '#f59e0b', pos: [-11, 4.6, 9] },
                { key: 'airship',  text: 'Valkyrie Dock',   icon: '🎈', color: '#a855f7', pos: [-12, 8.6, -9] }
            ];
        }

        badgeConfigs.forEach(cfg => {
            const sprite = this.createBadgeSprite(cfg.text, cfg.icon, cfg.color);
            sprite.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
            this.root.add(sprite);
            this.floatingBadges.push({ sprite, baseY: cfg.pos[1], speed: 1.8 + Math.random() * 0.5 });
        });
    }

    createBadgeSprite(text, icon, colorHex) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        // Rounded glowing pill card
        ctx.fillStyle = 'rgba(10, 17, 40, 0.88)';
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 4;

        const x = 6, y = 6, w = 244, h = 52, r = 16;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Label typography
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${icon} ${text}`, 128, 33);

        const tex = new THREE.CanvasTexture(canvas);
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(3.4, 0.85, 1.0);
        return sprite;
    }

    // =========================================================================
    // HELPER BUILDERS: TREES, TORCHES, PROPS
    // =========================================================================
    buildVoxelTree(tx, tz, scale = 1.0) {
        const tree = new THREE.Group();
        tree.position.set(tx, 0, tz);
        tree.scale.set(scale, scale, scale);

        // Circular Stone Tree Planter
        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
        const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.35, 12), stoneMat);
        planter.position.y = 0.175;
        tree.add(planter);

        // Wood Trunk
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
        const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 0.55), trunkMat);
        trunk.position.y = 1.4;
        trunk.castShadow = true;
        tree.add(trunk);

        // Multi-tier Stylized Voxel Foliage (Emerald, Forest, Lime)
        const fMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
        const fMat2 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
        const fMat3 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });

        // Tier 1 (Bottom broad canopy)
        const t1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 2.4), fMat1);
        t1.position.y = 2.8;
        t1.castShadow = true;
        tree.add(t1);

        // Tier 2 (Mid canopy)
        const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 1.8), fMat2);
        t2.position.y = 3.6;
        t2.castShadow = true;
        tree.add(t2);

        // Tier 3 (Crown canopy)
        const t3 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.1), fMat3);
        t3.position.y = 4.35;
        t3.castShadow = true;
        tree.add(t3);

        this.root.add(tree);
    }

    buildBrazier(parent, bx, by, bz) {
        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.7), stoneMat);
        pillar.position.set(bx, by + 0.9, bz);
        parent.add(pillar);

        const bowl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 1.0), goldMat);
        bowl.position.set(bx, by + 1.9, bz);
        parent.add(bowl);

        // Glowing Fire Flame
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 8), flameMat);
        flame.position.set(bx, by + 2.4, bz);
        parent.add(flame);

        const bLight = new THREE.PointLight(0xf97316, 1.6, 6.0);
        bLight.position.set(bx, by + 2.5, bz);
        parent.add(bLight);
        this.torches.push(bLight);
    }

    buildTorchSconce(parent, tx, ty, tz) {
        const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9 });
        const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.35), ironMat);
        sconce.position.set(tx, ty, tz);
        parent.add(sconce);

        const flameMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
        const flame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.18), flameMat);
        flame.position.set(tx, ty + 0.3, tz + 0.15);
        parent.add(flame);

        const light = new THREE.PointLight(0xf59e0b, 1.3, 5.0);
        light.position.set(tx, ty + 0.35, tz + 0.2);
        parent.add(light);
        this.torches.push(light);
    }

    buildTrainingDummy(parent, dx, dy, dz) {
        const dummy = new THREE.Group();
        dummy.position.set(dx, dy, dz);

        const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
        const strawMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });

        // Post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 8), woodMat);
        post.position.y = 0.9;
        dummy.add(post);

        // Straw Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.45), strawMat);
        torso.position.y = 1.3;
        dummy.add(torso);

        // Cross Arms
        const arms = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 0.15), woodMat);
        arms.position.y = 1.45;
        dummy.add(arms);

        // Target Bullseye
        const target = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
        target.position.set(0, 1.3, 0.23);
        dummy.add(target);

        parent.add(dummy);
    }

    buildWeaponRack(parent, rx, ry, rz) {
        const rack = new THREE.Group();
        rack.position.set(rx, ry, rz);

        const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
        const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });

        // A-Frame Rack
        const a1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.6), woodMat);
        a1.position.y = 0.1;
        rack.add(a1);

        const a2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.12), woodMat);
        a2.position.y = 1.2;
        rack.add(a2);

        // Steel Halberd Spears
        [-0.4, 0, 0.4].forEach(sx => {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), woodMat);
            pole.position.set(sx, 0.85, 0);
            pole.rotation.x = 0.1;
            rack.add(pole);

            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 0.02), steelMat);
            blade.position.set(sx, 1.75, 0);
            rack.add(blade);
        });

        parent.add(rack);
    }

    // =========================================================================
    // 13. FRAME UPDATE & AMBIENT ANIMATIONS
    // =========================================================================
    update(dt) {
        this.time += dt;

        // 1. Rotate Airship Propellers & Gentle Blimp Floating Sway
        this.blimpPropellers.forEach(p => {
            p.rotation.z += dt * 14.0;
        });
        if (this.blimpGroup) {
            this.blimpGroup.position.y = 5.8 + Math.sin(this.time * 1.5) * 0.14;
            this.blimpGroup.rotation.z = Math.sin(this.time * 1.1) * 0.035;
        }

        // 2. Swirl Campaign Portal Vortex
        if (this.portalVortex) {
            this.portalVortex.rotation.z += dt * 1.8;
            this.portalVortex.material.opacity = 0.82 + Math.sin(this.time * 4.0) * 0.14;
        }

        // 3. Levitate & Spin Soul Atrium Celestial Orb and Planetary Rings
        if (this.soulOrb) {
            this.soulOrb.position.y = 2.45 + Math.sin(this.time * 2.2) * 0.14;
        }
        if (this.soulRings.length >= 2) {
            this.soulRings[0].rotation.z += dt * 2.2;
            this.soulRings[1].rotation.x += dt * 2.8;
        }

        // 4. Orbit 4 Elemental Soul Gems
        this.soulGems.forEach(g => {
            const angle = this.time * g.speed + g.offset;
            g.mesh.position.set(
                Math.cos(angle) * g.radius,
                2.45 + Math.sin(this.time * 3.0 + g.offset) * 0.22,
                Math.sin(angle) * g.radius
            );
            g.mesh.rotation.y += dt * 4.0;
        });

        // 5. Pulsing Fountain Jets
        this.fountainJets.forEach((jet, idx) => {
            const scaleY = 1.0 + Math.sin(this.time * 6.0 + idx) * 0.25;
            jet.scale.set(1.0, scaleY, 1.0);
        });

        // 6. Floating Landmark Billboard Badges Bobbing
        this.floatingBadges.forEach(b => {
            b.sprite.position.y = b.baseY + Math.sin(this.time * b.speed) * 0.15;
        });

        // 7. Drifting Fireflies
        if (this.fireflyParticles) {
            const pos = this.fireflyParticles.geometry.attributes.position.array;
            const count = pos.length / 3;
            for (let i = 0; i < count; i++) {
                pos[i * 3 + 1] += Math.sin(this.time * 2.0 + i) * 0.005;
                pos[i * 3 + 0] += Math.cos(this.time * 1.5 + i) * 0.004;
                if (pos[i * 3 + 1] > 5.5) pos[i * 3 + 1] = 0.6;
                if (pos[i * 3 + 1] < 0.4) pos[i * 3 + 1] = 5.2;
            }
            this.fireflyParticles.geometry.attributes.position.needsUpdate = true;
        }

        // 8. Torch Lights Subtle Flickering
        this.torches.forEach((torch, idx) => {
            torch.intensity = 1.4 + Math.sin(this.time * 10.0 + idx * 3.1) * 0.25;
        });
    }
}
