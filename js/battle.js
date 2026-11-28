/**
 * battle.js - Voxel Hero Wars: 5v5 Auto-Battle Combat System
 * 
 * Features:
 * - Real-time ATB auto-attack cycles driven by Speed stat
 * - Left 5-Hero Squad vs Right Mob/Boss Formations
 * - Interactive Ultimate activation with Option A cinematic VFX & bullet-time slowdown
 * - 3D Floating Combat Text (Crits, Damage, Heals)
 * - Overhead 3D HP/Energy bars + Bottom Hero Battle Deck
 * - Speed Toggles (1x / 2x) & AUTO Mode
 * - Victory / Defeat Screen with DPS & Healing Meters
 */

class BattleEngine {
    constructor() {
        this.isRunning = false;
        this.isPaused = false;
        this.timeScale = 1.0;
        this.autoMode = true;
        this.battleTimer = 90.0; // 1:30 battle limit
        this.currentStage = null;

        // Three.js Battle Stage
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        // Combatants
        this.heroes = [];
        this.enemies = [];
        this.projectiles = [];
        this.vfxEffects = [];

        // DOM elements
        this.container = document.getElementById("viewportBattleCanvas");
        this.floatingTextContainer = document.getElementById("battleFloatingText");
    }

    initStage() {
        if (!this.container) return;

        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x060914);
        this.scene.fog = new THREE.FogExp2(0x060914, 0.02);

        this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        this.camera.position.set(0, 5.0, 13.5);
        this.camera.lookAt(0, 1.2, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.container.innerHTML = "";
        this.container.appendChild(this.renderer.domElement);

        // Lighting
        const amb = new THREE.AmbientLight(0xdbeafe, 0.7);
        this.scene.add(amb);

        const sun = new THREE.DirectionalLight(0xffedd5, 1.5);
        sun.position.set(5, 12, 10);
        sun.castShadow = true;
        this.scene.add(sun);

        const rim = new THREE.DirectionalLight(0x38bdf8, 0.8);
        rim.position.set(-8, 6, -5);
        this.scene.add(rim);

        // Build 3D Arena Ground
        this.buildArenaEnvironment();

        window.addEventListener("resize", () => {
            if (!this.isRunning) return;
            const rw = this.container.clientWidth;
            const rh = this.container.clientHeight;
            if (rw && rh) {
                this.camera.aspect = rw / rh;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(rw, rh);
            }
        });
    }

    buildArenaEnvironment() {
        // Battle Platform (Ancient stone slab with mossy cobble inlays)
        const arenaMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
        const arenaGeo = new THREE.BoxGeometry(22, 0.5, 9);
        const arenaMesh = new THREE.Mesh(arenaGeo, arenaMat);
        arenaMesh.position.y = -0.25;
        arenaMesh.receiveShadow = true;
        this.scene.add(arenaMesh);

        // Inner Stone Pathway
        const pathMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
        const path = new THREE.Mesh(new THREE.BoxGeometry(20, 0.05, 5), pathMat);
        path.position.y = 0.02;
        path.receiveShadow = true;
        this.scene.add(path);

        // Decorative Perimeter Columns with Glowing Torch Orbs (Option A)
        const colMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
        const orbMat = new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xf59e0b, emissiveIntensity: 2.2 });

        const colPositions = [
            [-9.5, -4.0], [-9.5, 4.0], [9.5, -4.0], [9.5, 4.0],
            [-3.5, -4.2], [3.5, -4.2], [-3.5, 4.2], [3.5, 4.2]
        ];

        colPositions.forEach(([cx, cz]) => {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.5, 12), colMat);
            col.position.set(cx, 1.25, cz);
            this.scene.add(col);

            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), orbMat);
            orb.position.set(cx, 2.65, cz);
            this.scene.add(orb);
        });
    }

    startBattle(stage, isTowerMode = false) {
        this.currentStage = stage || (window.Campaign ? window.Campaign.getStage("1-6") : null);
        this.isTowerMode = isTowerMode || (this.currentStage && this.currentStage.isTowerStage) || false;
        this.initStage();
        this.battleTimer = 90.0;
        this.isRunning = true;
        this.isPaused = false;
        this.projectiles = [];
        this.vfxEffects = [];

        // Setup Hero Squad (Left side)
        this.setupHeroSquad();

        // Setup Enemy Lineup (Right side)
        this.setupEnemySquad();

        // Build Bottom Battle Deck UI
        this.buildBattleDeckUI();
        this.updateHUD();

        // Play battle entrance sounds
        if (window.game && window.game.audio) {
            window.game.audio.init();
            window.game.audio.playMagic();
        }

        this.runLoop();
    }

    setupHeroSquad() {
        this.heroes = [];

        const lineup = [
            { key: "galahorn", role: "Tank",     pos: { x: -2.4, z: 0.6 },  name: "Galahorn", hp: 3850, atk: 180, def: 110, spd: 1.05 },
            { key: "kragmor",  role: "Brawler",  pos: { x: -2.8, z: -0.9 }, name: "Kragmor",  hp: 3100, atk: 260, def: 75,  spd: 1.15 },
            { key: "ignis",    role: "Mage",     pos: { x: -4.8, z: 0.0 },  name: "Ignis",    hp: 2150, atk: 340, def: 45,  spd: 0.95 },
            { key: "lyra",     role: "Ranger",   pos: { x: -6.4, z: 1.2 },  name: "Lyra",     hp: 2400, atk: 310, def: 55,  spd: 1.30 },
            { key: "aurelia",  role: "Support",  pos: { x: -6.4, z: -1.2 }, name: "Aurelia",  hp: 2200, atk: 150, def: 50,  spd: 1.00 }
        ];

        lineup.forEach(cfg => {
            const heroInst = VoxelHeroRoster[cfg.key]();
            heroInst.mesh.position.set(cfg.pos.x, 0, cfg.pos.z);
            heroInst.mesh.rotation.y = Math.PI / 2; // Facing right toward enemies
            heroInst.setAnimation("idle");

            const computed = window.HeroProgression ? window.HeroProgression.getComputedStats(cfg.key) : null;
            const pData = window.HeroProgression ? window.HeroProgression.getHero(cfg.key) : null;
            let hp = computed ? computed.hp : cfg.hp;
            let maxHp = hp;
            let atk = computed ? computed.atk : cfg.atk;
            let def = computed ? computed.def : cfg.def;
            let spd = computed ? computed.speed : cfg.spd;
            let lvl = pData ? pData.level : 45;
            let energy = 25;
            let isDead = false;

            // Tower Mode Endurance & Relic Amplification
            if (this.isTowerMode && window.Tower) {
                const tState = window.Tower.heroStates[cfg.key];
                if (tState) {
                    if (tState.isFallen) {
                        isDead = true;
                        hp = 0;
                        energy = 0;
                    } else {
                        hp = Math.max(1, Math.round(maxHp * tState.hpPct));
                        energy = tState.energy;
                    }
                }
                const buffs = window.Tower.getActiveBuffs();
                if (buffs.stat_atk) atk = Math.round(atk * (1 + buffs.stat_atk));
                if (buffs.stat_def) def = Math.round(def * (1 + buffs.stat_def));
                if (buffs.stat_speed) spd = spd * (1 + buffs.stat_speed);
                if (buffs.start_energy) energy = Math.min(100, energy + buffs.start_energy);
            }

            if (!isDead) {
                this.scene.add(heroInst.mesh);
            }

            this.heroes.push({
                isHero: true,
                key: cfg.key,
                name: cfg.name,
                level: lvl,
                role: cfg.role,
                instance: heroInst,
                basePos: { ...cfg.pos },
                currentPos: { ...cfg.pos },
                hp: hp,
                maxHp: maxHp,
                atk: atk,
                def: def,
                speed: spd,
                energy: energy,
                maxEnergy: 100,
                attackTimer: (1.5 / spd) * Math.random(),
                attackInterval: 2.2 / spd,
                isDead: isDead,
                damageDealt: 0,
                healingDone: 0
            });
        });
    }

    setupEnemySquad() {
        this.enemies = [];
        const stage = this.currentStage;
        const enemyDefs = stage.enemies;

        // Position slots on right side
        const enemySlots = [
            { x: 2.4, z: 0.0 },
            { x: 3.2, z: 1.2 },
            { x: 3.2, z: -1.2 },
            { x: 5.4, z: 0.9 },
            { x: 5.4, z: -0.9 }
        ];

        let slotIdx = 0;
        enemyDefs.forEach(eGroup => {
            for (let i = 0; i < eGroup.count; i++) {
                if (slotIdx >= enemySlots.length) break;
                const slot = enemySlots[slotIdx++];
                const mobInst = window.VoxelMobs.create(eGroup.id);
                mobInst.mesh.position.set(slot.x, 0, slot.z);
                mobInst.mesh.rotation.y = -Math.PI / 2; // Facing left toward heroes
                mobInst.setAnimation("idle");

                // Scale adjustments for boss/elites
                if (eGroup.id === "gorgaroth_boss") {
                    mobInst.mesh.scale.set(0.85, 0.85, 0.85);
                }

                this.scene.add(mobInst.mesh);

                const def = window.VoxelMobs.getAllMobDefs().find(m => m.id === eGroup.id);
                const hp = def.hp * (1 + (eGroup.level - 12) * 0.08);
                const atk = def.atk * (1 + (eGroup.level - 12) * 0.06);

                this.enemies.push({
                    isHero: false,
                    id: eGroup.id,
                    name: def.name,
                    tier: def.tier,
                    instance: mobInst,
                    basePos: { ...slot },
                    currentPos: { ...slot },
                    hp: hp,
                    maxHp: hp,
                    atk: atk,
                    def: def.def,
                    speed: def.speed,
                    energy: 10,
                    maxEnergy: 100,
                    attackTimer: (1.8 / def.speed) * Math.random(),
                    attackInterval: 2.4 / def.speed,
                    isDead: false,
                    damageDealt: 0
                });
            }
        });
    }

    buildBattleDeckUI() {
        const deckContainer = document.getElementById("battleHeroesDeck");
        if (!deckContainer) return;

        deckContainer.innerHTML = "";

        const icons = {
            galahorn: "🛡️",
            kragmor:  "🪓",
            ignis:    "🔥",
            lyra:     "🏹",
            aurelia:  "✨"
        };

        this.heroes.forEach(h => {
            const card = document.createElement("div");
            card.className = "hero-battle-card";
            card.id = `card-${h.key}`;
            card.innerHTML = `
                <div class="card-avatar-box">
                    <span class="card-icon">${icons[h.key]}</span>
                    <span class="card-level">${h.level || 45}</span>
                    <div class="card-ult-glow"></div>
                </div>
                <div class="card-bars-col">
                    <div class="card-hero-name">${h.name}</div>
                    <div class="card-bar-bg hp-bar-bg">
                        <div class="card-bar-fill hp-bar-fill" id="hp-bar-${h.key}" style="width: 100%;"></div>
                    </div>
                    <div class="card-bar-bg energy-bar-bg">
                        <div class="card-bar-fill energy-bar-fill" id="energy-bar-${h.key}" style="width: 25%;"></div>
                    </div>
                </div>
            `;

            card.addEventListener("click", () => {
                this.triggerHeroUltimate(h);
            });

            deckContainer.appendChild(card);
        });
    }

    updateHUD() {
        // Battle Timer
        const timerEl = document.getElementById("battleTimerText");
        if (timerEl) {
            const mins = Math.floor(this.battleTimer / 60);
            const secs = Math.floor(this.battleTimer % 60);
            timerEl.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        }

        // Hero Deck Bars Update
        this.heroes.forEach(h => {
            const hpFill = document.getElementById(`hp-bar-${h.key}`);
            const enFill = document.getElementById(`energy-bar-${h.key}`);
            const card = document.getElementById(`card-${h.key}`);

            if (hpFill) {
                const hpPct = Math.max(0, (h.hp / h.maxHp) * 100);
                hpFill.style.width = `${hpPct}%`;
            }
            if (enFill) {
                const enPct = Math.min(100, Math.max(0, (h.energy / h.maxEnergy) * 100));
                enFill.style.width = `${enPct}%`;
            }

            if (card) {
                const isReady = h.energy >= 100 && !h.isDead;
                card.classList.toggle("ultimate-ready", isReady);
                card.classList.toggle("is-dead", h.isDead);
            }
        });
    }

    triggerHeroUltimate(hero) {
        if (!hero || hero.isDead || hero.energy < 100) return;

        hero.energy = 0;
        this.updateHUD();

        // Option A Cinematic Ultimate Execution
        hero.instance.setAnimation("ultimate", 2.2);

        // Sound effect
        if (window.game && window.game.audio) {
            window.game.audio.playMagic();
        }

        // Floating Announcement
        this.spawnFloatingText(hero.instance.mesh.position, `${hero.name.toUpperCase()} ULTIMATE!`, "#f59e0b", 18);

        // Individual Ultimate Handlers
        if (hero.key === "galahorn") {
            // Aegis of the Sun: Golden barrier protects allies
            this.createAegisBarrier(hero.instance.mesh.position);
            this.heroes.forEach(ally => {
                if (!ally.isDead) {
                    ally.hp = Math.min(ally.maxHp, ally.hp + 500);
                    this.spawnFloatingText(ally.instance.mesh.position, `+500 SHIELD`, "#38bdf8", 14);
                }
            });
        } else if (hero.key === "kragmor") {
            // Earthshaker Slam: Crimson shockwave damages all front enemies
            this.createEarthshakerShockwave(hero.instance.mesh.position);
            this.enemies.forEach(tgt => {
                if (!tgt.isDead && tgt.instance.mesh.position.x < 4.0) {
                    this.applyDamage(hero, tgt, 680, true);
                }
            });
        } else if (hero.key === "ignis") {
            // Meteor Tempest: 3 molten spheres rain on enemy backline
            this.spawnMeteorTempest(hero);
        } else if (hero.key === "lyra") {
            // Shadow Dash Volley: Fires piercing arrows across all targets
            this.spawnLyraArrowVolley(hero);
        } else if (hero.key === "aurelia") {
            // Supernova Restoration: Celestial healing ring heals all heroes
            this.spawnSupernovaRestoration(hero);
        }
    }

    // =========================================================================
    // OPTION A CINEMATIC VFX SYSTEMS
    // =========================================================================
    createAegisBarrier(pos) {
        const mat = new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            wireframe: true,
            transparent: true,
            opacity: 0.8
        });
        const geo = new THREE.CylinderGeometry(2.5, 2.5, 2.2, 6);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(pos.x, 1.2, pos.y);
        this.scene.add(mesh);

        this.vfxEffects.push({
            mesh,
            life: 1.5,
            update: (dt) => {
                mesh.rotation.y += dt * 3.0;
                mesh.scale.multiplyScalar(1.0 + dt * 0.1);
            }
        });
    }

    createEarthshakerShockwave(pos) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
        const geo = new THREE.RingGeometry(0.3, 0.6, 32);
        const ring = new THREE.Mesh(geo, mat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pos.x + 1.0, 0.05, pos.z);
        this.scene.add(ring);

        this.vfxEffects.push({
            mesh: ring,
            life: 0.8,
            update: (dt) => {
                ring.scale.multiplyScalar(1.0 + dt * 8.0);
                mat.opacity = Math.max(0, mat.opacity - dt * 1.4);
            }
        });
    }

    spawnMeteorTempest(ignisHero) {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                if (!this.isRunning) return;
                const tgt = this.getAliveEnemy();
                if (!tgt) return;

                const meteorMat = new THREE.MeshStandardMaterial({
                    color: 0xf97316,
                    emissive: 0xef4444,
                    emissiveIntensity: 2.5
                });
                const meteor = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), meteorMat);
                meteor.position.set(tgt.instance.mesh.position.x - 1.5, 8.0, tgt.instance.mesh.position.z + (Math.random() - 0.5));
                this.scene.add(meteor);

                this.projectiles.push({
                    mesh: meteor,
                    target: tgt,
                    speed: 12.0,
                    damage: 520,
                    source: ignisHero,
                    isMagic: true
                });
            }, i * 350);
        }
    }

    spawnLyraArrowVolley(lyraHero) {
        this.enemies.forEach((tgt, idx) => {
            if (tgt.isDead) return;
            setTimeout(() => {
                const arrowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
                const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), arrowMat);
                arrow.rotation.z = -Math.PI / 2;
                arrow.position.set(lyraHero.instance.mesh.position.x + 0.5, 1.2, lyraHero.instance.mesh.position.z);
                this.scene.add(arrow);

                this.projectiles.push({
                    mesh: arrow,
                    target: tgt,
                    speed: 16.0,
                    damage: 420,
                    source: lyraHero,
                    isMagic: false
                });
            }, idx * 100);
        });
    }

    spawnSupernovaRestoration(aureliaHero) {
        const starMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
        const starOrb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 24, 24), starMat);
        starOrb.position.set(-4.0, 3.5, 0);
        this.scene.add(starOrb);

        const ringMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.7, 32), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(-4.0, 0.1, 0);
        this.scene.add(ring);

        this.vfxEffects.push({
            mesh: starOrb,
            life: 1.8,
            update: (dt) => {
                starOrb.scale.multiplyScalar(1.0 + dt * 0.3);
            }
        });

        this.vfxEffects.push({
            mesh: ring,
            life: 1.8,
            update: (dt) => {
                ring.scale.multiplyScalar(1.0 + dt * 4.0);
            }
        });

        this.heroes.forEach(ally => {
            if (!ally.isDead) {
                const healAmt = 750;
                ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                ally.healingDone = (ally.healingDone || 0) + healAmt;
                this.spawnFloatingText(ally.instance.mesh.position, `+${healAmt}`, "#22c55e", 16);
            }
        });
    }

    // =========================================================================
    // COMBAT TICK & AUTO-ATTACKS
    // =========================================================================
    getAliveHero() {
        const alive = this.heroes.filter(h => !h.isDead);
        return alive.length > 0 ? alive[Math.floor(Math.random() * alive.length)] : null;
    }

    getAliveEnemy() {
        const alive = this.enemies.filter(e => !e.isDead);
        if (alive.length === 0) return null;
        // Prioritize closest (lowest X)
        return alive.sort((a, b) => a.instance.mesh.position.x - b.instance.mesh.position.x)[0];
    }

    applyDamage(source, target, baseDmg, isCrit = false) {
        if (!target || target.isDead) return;

        const defReduction = target.def * 0.45;
        const actualDmg = Math.max(25, Math.floor(baseDmg - defReduction));

        target.hp -= actualDmg;
        source.damageDealt = (source.damageDealt || 0) + actualDmg;

        // Energy gain
        source.energy = Math.min(100, source.energy + 18);
        target.energy = Math.min(100, target.energy + 12);

        // Floating Combat Text
        const color = isCrit ? "#f59e0b" : (source.isHero ? "#f8fafc" : "#ef4444");
        const prefix = isCrit ? "CRIT! " : "";
        this.spawnFloatingText(target.instance.mesh.position, `${prefix}-${actualDmg}`, color, isCrit ? 18 : 13);

        // Flinch animation
        if (target.instance.mesh) {
            target.instance.mesh.position.y = 0.15;
            setTimeout(() => {
                if (target.instance.mesh) target.instance.mesh.position.y = 0;
            }, 80);
        }

        // Death check
        if (target.hp <= 0) {
            target.hp = 0;
            target.isDead = true;
            target.instance.mesh.rotation.x = Math.PI / 2; // Collapse to floor
            target.instance.mesh.position.y = -0.15;
            this.checkBattleOutcome();
        }

        this.updateHUD();
    }

    spawnFloatingText(worldPos, text, color, fontSize = 14) {
        if (!this.floatingTextContainer || !this.camera) return;

        // Project 3D coordinate to 2D screen coordinate
        const screenPos = worldPos.clone().project(this.camera);
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;

        const x = (screenPos.x * 0.5 + 0.5) * w;
        const y = (-(screenPos.y * 0.5) + 0.5) * h - 40;

        const el = document.createElement("div");
        el.className = "floating-combat-text";
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = color;
        el.style.fontSize = `${fontSize}px`;
        el.textContent = text;

        this.floatingTextContainer.appendChild(el);

        setTimeout(() => {
            if (el.parentNode) el.parentNode.removeChild(el);
        }, 850);
    }

    checkBattleOutcome() {
        const allEnemiesDead = this.enemies.every(e => e.isDead);
        const allHeroesDead = this.heroes.every(h => h.isDead);

        if (allEnemiesDead) {
            this.endBattle(true);
        } else if (allHeroesDead) {
            this.endBattle(false);
        }
    }

    endBattle(isVictory) {
        this.isRunning = false;
        const modal = document.getElementById("battleOutcomeModal");
        if (!modal) return;

        modal.style.display = "flex";
        document.getElementById("outcomeTitle").textContent = isVictory ? "VICTORY!" : "DEFEAT";
        document.getElementById("outcomeTitle").style.color = isVictory ? "#f59e0b" : "#ef4444";

        const starsRow = document.getElementById("outcomeStarsRow");
        let stars = 1;
        if (starsRow) {
            const aliveCount = this.heroes.filter(h => !h.isDead).length;
            if (aliveCount >= 4) stars = 2;
            if (aliveCount === 5) stars = 3;
            starsRow.textContent = isVictory ? "⭐".repeat(stars) : "☠️";
        }

        // Progression & Next Stage Wiring
        const btnNext = document.getElementById("btnOutcomeNext");
        const btnReturn = document.getElementById("btnOutcomeReturn");

        if (this.isTowerMode && window.Tower) {
            window.Tower.onFloorCleared(isVictory, this.heroes, this.currentStage);
            if (btnReturn) {
                btnReturn.textContent = "🗼 Tower Spire";
                btnReturn.onclick = () => {
                    modal.style.display = "none";
                    if (window.game) window.game.setMode("tower");
                };
            }

            if (isVictory && btnNext) {
                const nextF = (this.currentStage.floorNumber || 1) + 1;
                if (nextF <= window.Tower.floors.length) {
                    btnNext.style.display = "inline-block";
                    btnNext.textContent = `🗼 Next: Floor ${nextF}`;
                    btnNext.onclick = () => {
                        modal.style.display = "none";
                        const nextStage = window.Tower.getFloorStage(nextF);
                        this.startBattle(nextStage, true);
                    };
                } else {
                    btnNext.style.display = "none";
                }
            } else if (btnNext) {
                btnNext.style.display = "none";
            }
        } else if (isVictory) {
            if (btnReturn) {
                btnReturn.textContent = "🗺️ Campaign Map";
                btnReturn.onclick = () => {
                    modal.style.display = "none";
                    if (window.game) window.game.setMode("campaign");
                };
            }
            let progressResult = null;
            if (window.Campaign && this.currentStage) {
                progressResult = window.Campaign.onStageCleared(this.currentStage.id, stars);
            }

            if (btnNext) {
                if (progressResult && progressResult.nextStage) {
                    btnNext.style.display = "inline-block";
                    btnNext.textContent = `⏩ Next: Stage ${progressResult.nextStage.id}`;
                    btnNext.onclick = () => {
                        modal.style.display = "none";
                        this.startBattle(progressResult.nextStage);
                    };
                } else {
                    btnNext.style.display = "none";
                }
            }
        } else {
            if (btnReturn) {
                btnReturn.textContent = this.isTowerMode ? "🗼 Tower Spire" : "🗺️ Campaign Map";
                btnReturn.onclick = () => {
                    modal.style.display = "none";
                    if (window.game) window.game.setMode(this.isTowerMode ? "tower" : "campaign");
                };
            }
            if (btnNext) btnNext.style.display = "none";
        }

        // Render DPS Meters
        this.renderDPSMeters();

        // Sound effect
        if (window.game && window.game.audio) {
            if (isVictory) window.game.audio.playMagic();
            else window.game.audio.playSlam();
        }
    }

    renderDPSMeters() {
        const meterContainer = document.getElementById("outcomeDpsBars");
        if (!meterContainer) return;

        meterContainer.innerHTML = "";
        const maxDmg = Math.max(...this.heroes.map(h => h.damageDealt || 1));

        this.heroes.forEach(h => {
            const pct = Math.min(100, Math.round((h.damageDealt / maxDmg) * 100));
            const row = document.createElement("div");
            row.className = "dps-meter-row";
            row.innerHTML = `
                <span class="dps-name">${h.name}</span>
                <div class="dps-bar-bg">
                    <div class="dps-bar-fill" style="width: ${pct}%;"></div>
                </div>
                <span class="dps-val">${h.damageDealt.toLocaleString()} DMG</span>
            `;
            meterContainer.appendChild(row);
        });
    }

    // =========================================================================
    // MAIN BATTLE LOOP
    // =========================================================================
    runLoop() {
        if (!this.isRunning) return;

        const animate = () => {
            if (!this.isRunning) return;
            requestAnimationFrame(animate);

            if (this.isPaused) return;

            const dt = Math.min(this.clock.getDelta(), 0.1) * this.timeScale;
            this.battleTimer -= dt;

            if (this.battleTimer <= 0) {
                this.endBattle(false);
                return;
            }

            // Update combatants
            this.heroes.forEach(h => {
                if (!h.isDead) {
                    h.instance.update(dt);
                    h.attackTimer += dt;
                    if (h.attackTimer >= h.attackInterval) {
                        h.attackTimer = 0;
                        const target = this.getAliveEnemy();
                        if (target) {
                            h.instance.setAnimation("attack", 0.85);
                            setTimeout(() => {
                                if (this.isRunning && !h.isDead && !target.isDead) {
                                    this.applyDamage(h, target, h.atk, Math.random() < 0.2);
                                }
                            }, 350);
                        }
                    }

                    // Auto mode triggers ready ultimate
                    if (this.autoMode && h.energy >= 100) {
                        this.triggerHeroUltimate(h);
                    }
                }
            });

            this.enemies.forEach(e => {
                if (!e.isDead) {
                    e.instance.update(dt);
                    e.attackTimer += dt;
                    if (e.attackTimer >= e.attackInterval) {
                        e.attackTimer = 0;
                        const target = this.getAliveHero();
                        if (target) {
                            e.instance.setAnimation("attack", 0.9);
                            setTimeout(() => {
                                if (this.isRunning && !e.isDead && !target.isDead) {
                                    this.applyDamage(e, target, e.atk, Math.random() < 0.15);
                                }
                            }, 400);
                        }
                    }
                }
            });

            // Update Projectiles
            for (let i = this.projectiles.length - 1; i >= 0; i--) {
                const p = this.projectiles[i];
                if (!p.target || p.target.isDead) {
                    this.scene.remove(p.mesh);
                    this.projectiles.splice(i, 1);
                    continue;
                }

                const tgtPos = p.target.instance.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0));
                const dir = tgtPos.sub(p.mesh.position);
                const dist = dir.length();

                if (dist < 0.35) {
                    this.applyDamage(p.source, p.target, p.damage, Math.random() < 0.25);
                    this.scene.remove(p.mesh);
                    this.projectiles.splice(i, 1);
                } else {
                    dir.normalize();
                    p.mesh.position.addScaledVector(dir, p.speed * dt);
                }
            }

            // Update VFX
            for (let i = this.vfxEffects.length - 1; i >= 0; i--) {
                const v = this.vfxEffects[i];
                v.life -= dt;
                if (v.update) v.update(dt);
                if (v.life <= 0) {
                    this.scene.remove(v.mesh);
                    this.vfxEffects.splice(i, 1);
                }
            }

            this.updateHUD();
            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
            }
        };

        requestAnimationFrame(animate);
    }
}

window.Battle = new BattleEngine();
