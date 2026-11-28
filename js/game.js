/**
 * game.js - Voxel Hero Wars: Master Game Engine
 * Orchestrates:
 *  - Mode 1: Strongford Town Square (3D City with 5 congregating heroes & landmarks)
 *  - Mode 2: Campaign Map (Interactive Chapter 1 Topological Mission Map with 8 nodes & 3D Mob Preview)
 *  - Mode 3: Hero Inspector & Squad Lineup (Solo / 5-hero battle formation showcase)
 *  - Mode 4: Dominion Bestiary (3D Voxel Enemy & Boss Inspector with animations)
 *  - Mode 5: Battle Combat Arena (5v5 Real-Time Auto-Battler with Ultimates)
 *  - Audio synthesizer, Raycasting, smooth camera swoops, and Dominion modals
 */

// =========================================================================
// AUDIO SYNTHESIZER (Web Audio API)
// =========================================================================
class HeroWarsAudio {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) this.ctx = new AudioContext();
        }
    }

    playSlash() {
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(320, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(70, this.ctx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.12);
        } catch {}
    }

    playSlam() {
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(140, this.ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(30, this.ctx.currentTime + 0.35);
            gain.gain.setValueAtTime(0.30, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.35);
        } catch {}
    }

    playMagic() {
        if (!this.ctx) return;
        try {
            const notes = [440, 554, 659, 880];
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.06);
                gain.gain.setValueAtTime(0.12, this.ctx.currentTime + idx * 0.06);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.06 + 0.16);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(this.ctx.currentTime + idx * 0.06);
                osc.stop(this.ctx.currentTime + idx * 0.06 + 0.16);
            });
        } catch {}
    }

    playBow() {
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.09);
            gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.09);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.09);
        } catch {}
    }
}

class VoxelHeroWarsGame {
    constructor() {
        this.container = document.getElementById('viewportCanvas');
        this.audio = new HeroWarsAudio();
        this.mode = "city"; // "city" | "campaign" | "inspector" | "bestiary" | "battle"
        this.currentHeroKey = "galahorn";
        this.currentMobKey = "goblin_slicer";
        this.isTeamView = false;
        this.autoRotate = false;

        // Camera Lerp target
        this.camTarget = null;
        this.lookTarget = null;
        this.isCameraTransitioning = false;

        // Hero Roster instances
        this.heroes = {
            galahorn: VoxelHeroRoster.galahorn(),
            kragmor: VoxelHeroRoster.kragmor(),
            ignis: VoxelHeroRoster.ignis(),
            lyra: VoxelHeroRoster.lyra(),
            aurelia: VoxelHeroRoster.aurelia()
        };

        // Bestiary 3D Scene
        this.bestiaryScene = null;
        this.bestiaryCamera = null;
        this.bestiaryRenderer = null;
        this.bestiaryControls = null;
        this.bestiaryActiveMob = null;
        this.bestiaryClock = new THREE.Clock();

        this.initThree();
        this.city = new VoxelCitySquare(this.scene);
        this.initDOM();
        this.populateCityHeroes();
        const urlParams = new URLSearchParams(window.location.search);
        const initialMode = urlParams.get('mode') || "city";
        const initialHero = urlParams.get('hero') || "galahorn";
        this.setMode(initialMode);
        if (initialMode === "inspector" && initialHero) {
            this.selectHero(initialHero);
        }
        this.startLoop();
    }

    initThree() {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x131e3d);
        this.scene.fog = new THREE.FogExp2(0x131e3d, 0.009);

        this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 160);
        this.camera.position.set(0, 18, 28);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08;
        this.controls.minDistance = 2.5;
        this.controls.maxDistance = 60.0;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
        this.controls.target.set(0, 1.5, 0);

        // Town Lighting & Sky Bounce
        this.ambLight = new THREE.AmbientLight(0xdbeafe, 0.85);
        this.scene.add(this.ambLight);

        this.hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x1e293b, 0.65);
        this.scene.add(this.hemiLight);

        this.sun = new THREE.DirectionalLight(0xfff1dc, 2.0);
        this.sun.position.set(22, 34, 22);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.width = 2048;
        this.sun.shadow.mapSize.height = 2048;
        this.scene.add(this.sun);

        // Raycasting for 3D landmark clicks
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.container.addEventListener('click', (e) => this.onCanvasClick(e));

        window.addEventListener('resize', () => {
            const rw = this.container.clientWidth;
            const rh = this.container.clientHeight;
            if (rw && rh) {
                this.camera.aspect = rw / rh;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(rw, rh);
            }
        });
    }

    // =========================================================================
    // POPULATE CITY HEROES
    // Place each hero at their signature hangout in Strongford Town Square!
    // =========================================================================
    populateCityHeroes() {
        if (this.cityHeroGroup && this.cityHeroGroup.parent) {
            this.cityHeroGroup.parent.remove(this.cityHeroGroup);
        }

        this.cityHeroGroup = new THREE.Group();

        // 1. Sir Galahorn standing guard at the Campaign Portal (north)
        this.heroes.galahorn.mesh.position.set(-2.0, 0, -10.5);
        this.heroes.galahorn.mesh.rotation.y = Math.PI;
        this.cityHeroGroup.add(this.heroes.galahorn.mesh);

        // 2. Kragmor the Ironhide ready outside the PvP Arena (east)
        this.heroes.kragmor.mesh.position.set(10.0, 0, 1.8);
        this.heroes.kragmor.mesh.rotation.y = -Math.PI / 2 + 0.2;
        this.cityHeroGroup.add(this.heroes.kragmor.mesh);

        // 3. Ignis investigating the Soul Atrium Altar (center)
        this.heroes.ignis.mesh.position.set(1.8, 0, 1.8);
        this.heroes.ignis.mesh.rotation.y = Math.PI * 0.8;
        this.cityHeroGroup.add(this.heroes.ignis.mesh);

        // 4. Lyra perched on the Valkyrie Airship platform (north-west)
        this.heroes.lyra.mesh.position.set(-11.5, 3.5, -8.0);
        this.heroes.lyra.mesh.rotation.y = Math.PI / 3;
        this.cityHeroGroup.add(this.heroes.lyra.mesh);

        // 5. Aurelia meditating by the Merchant's Bazaar (south-west)
        this.heroes.aurelia.mesh.position.set(-8.5, 0, 7.5);
        this.heroes.aurelia.mesh.rotation.y = -Math.PI / 4;
        this.cityHeroGroup.add(this.heroes.aurelia.mesh);

        // Set all to idle
        Object.values(this.heroes).forEach(h => h.setAnimation("idle"));

        this.scene.add(this.cityHeroGroup);
    }

    // =========================================================================
    // MODE MANAGEMENT (City vs Campaign vs Inspector vs Bestiary vs Battle)
    // =========================================================================
    setMode(newMode, optStage = null, isTowerBattle = false) {
        this.mode = newMode;
        const btnCity = document.getElementById('btnModeCity');
        const btnCampaign = document.getElementById('btnModeCampaign');
        const btnInspector = document.getElementById('btnModeInspector');
        const btnTower = document.getElementById('btnModeTower');
        const btnBestiary = document.getElementById('btnModeBestiary');

        const landmarkDock = document.getElementById('landmarkDock');
        const inspectorOverlay = document.getElementById('inspectorOverlay');
        const campaignOverlay = document.getElementById('campaignOverlay');
        const bestiaryOverlay = document.getElementById('bestiaryOverlay');
        const towerOverlay = document.getElementById('towerOverlay');
        const battleOverlay = document.getElementById('battleOverlay');
        const battleOutcomeModal = document.getElementById('battleOutcomeModal');
        const viewportCanvas = document.getElementById('viewportCanvas');

        // Reset mode button active classes
        [btnCity, btnCampaign, btnInspector, btnTower, btnBestiary].forEach(b => {
            if (b) b.classList.remove('active');
        });

        this.closeAllModals();
        if (battleOutcomeModal) battleOutcomeModal.style.display = 'none';

        if (this.mode === "city") {
            btnCity.classList.add('active');
            if (landmarkDock) landmarkDock.style.display = 'flex';
            if (inspectorOverlay) inspectorOverlay.style.display = 'none';
            if (campaignOverlay) campaignOverlay.style.display = 'none';
            if (bestiaryOverlay) bestiaryOverlay.style.display = 'none';
            if (towerOverlay) towerOverlay.style.display = 'none';
            if (battleOverlay) battleOverlay.style.display = 'none';
            if (viewportCanvas) viewportCanvas.style.display = 'block';

            // Vibrant Citadel Town Lighting & Sky
            this.scene.background = new THREE.Color(0x131e3d);
            this.scene.fog = new THREE.FogExp2(0x131e3d, 0.009);
            if (this.sun) {
                this.sun.intensity = 2.0;
                this.sun.color.setHex(0xfff1dc);
            }
            if (this.ambLight) this.ambLight.intensity = 0.85;
            if (this.hemiLight) this.hemiLight.intensity = 0.65;
            if (this.heroDais) this.heroDais.visible = false;

            // Show City & Place Heroes around Strongford
            this.city.root.visible = true;
            this.populateCityHeroes();

            // Set Town Overview Camera
            this.glideCameraTo({ x: 0, y: 17, z: 27 }, { x: 0, y: 1.5, z: 0 });
        } else if (this.mode === "campaign") {
            if (btnCampaign) btnCampaign.classList.add('active');
            if (landmarkDock) landmarkDock.style.display = 'none';
            if (inspectorOverlay) inspectorOverlay.style.display = 'none';
            if (bestiaryOverlay) bestiaryOverlay.style.display = 'none';
            if (battleOverlay) battleOverlay.style.display = 'none';
            if (campaignOverlay) campaignOverlay.style.display = 'flex';
            if (viewportCanvas) viewportCanvas.style.display = 'none';

            // Initialize Campaign Map Engine & 3D preview
            if (window.Campaign) {
                window.Campaign.initUI();
                setTimeout(() => {
                    window.Campaign.init3DPreview('canvas-mob-preview');
                }, 50);
            }
        } else if (this.mode === "inspector") {
            btnInspector.classList.add('active');
            if (landmarkDock) landmarkDock.style.display = 'none';
            if (campaignOverlay) campaignOverlay.style.display = 'none';
            if (bestiaryOverlay) bestiaryOverlay.style.display = 'none';
            if (battleOverlay) battleOverlay.style.display = 'none';
            if (inspectorOverlay) inspectorOverlay.style.display = 'block';
            if (viewportCanvas) viewportCanvas.style.display = 'block';

            // Vibrant Royal Celestial Sanctuary Lighting & Background
            this.scene.background = new THREE.Color(0x131f3f);
            this.scene.fog = new THREE.FogExp2(0x131f3f, 0.012);
            if (this.sun) {
                this.sun.intensity = 2.4;
                this.sun.color.setHex(0xfff7ed);
            }

            // Create or show glowing dais platform under inspected hero
            if (!this.heroDais) {
                const daisGroup = new THREE.Group();
                const baseGeo = new THREE.CylinderGeometry(2.3, 2.5, 0.18, 36);
                const baseMat = new THREE.MeshStandardMaterial({
                    color: 0x1e2e5c,
                    roughness: 0.35,
                    metalness: 0.7
                });
                const daisBase = new THREE.Mesh(baseGeo, baseMat);
                daisBase.position.y = -0.09;
                daisBase.receiveShadow = true;
                daisGroup.add(daisBase);

                const rimGeo = new THREE.TorusGeometry(2.32, 0.06, 16, 48);
                rimGeo.rotateX(Math.PI / 2);
                const rimMat = new THREE.MeshStandardMaterial({
                    color: 0xf59e0b,
                    roughness: 0.2,
                    metalness: 0.9,
                    emissive: 0x78350f,
                    emissiveIntensity: 0.4
                });
                const rim = new THREE.Mesh(rimGeo, rimMat);
                rim.position.y = 0.01;
                daisGroup.add(rim);

                const ringGeo = new THREE.RingGeometry(1.3, 1.6, 36);
                ringGeo.rotateX(-Math.PI / 2);
                const ringMat = new THREE.MeshBasicMaterial({
                    color: 0x38bdf8,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.8
                });
                const ring = new THREE.Mesh(ringGeo, ringMat);
                ring.position.y = 0.02;
                daisGroup.add(ring);

                this.heroDais = daisGroup;
                this.scene.add(this.heroDais);
            }
            this.heroDais.visible = true;

            // Hide city environment for studio hero inspection
            this.city.root.visible = false;
            if (this.cityHeroGroup && this.cityHeroGroup.parent) {
                this.cityHeroGroup.parent.remove(this.cityHeroGroup);
            }

            this.selectHero(this.currentHeroKey);
        } else if (this.mode === "tower") {
            if (btnTower) btnTower.classList.add('active');
            if (landmarkDock) landmarkDock.style.display = 'none';
            if (campaignOverlay) campaignOverlay.style.display = 'none';
            if (inspectorOverlay) inspectorOverlay.style.display = 'none';
            if (bestiaryOverlay) bestiaryOverlay.style.display = 'none';
            if (battleOverlay) battleOverlay.style.display = 'none';
            if (towerOverlay) towerOverlay.style.display = 'flex';
            if (viewportCanvas) viewportCanvas.style.display = 'none';

            if (window.Tower) {
                window.Tower.initUI();
            }
        } else if (this.mode === "bestiary") {
            if (btnBestiary) btnBestiary.classList.add('active');
            if (landmarkDock) landmarkDock.style.display = 'none';
            if (campaignOverlay) campaignOverlay.style.display = 'none';
            if (inspectorOverlay) inspectorOverlay.style.display = 'none';
            if (towerOverlay) towerOverlay.style.display = 'none';
            if (battleOverlay) battleOverlay.style.display = 'none';
            if (bestiaryOverlay) bestiaryOverlay.style.display = 'flex';
            if (viewportCanvas) viewportCanvas.style.display = 'none';

            this.initBestiary();
        } else if (this.mode === "battle") {
            if (landmarkDock) landmarkDock.style.display = 'none';
            if (campaignOverlay) campaignOverlay.style.display = 'none';
            if (inspectorOverlay) inspectorOverlay.style.display = 'none';
            if (bestiaryOverlay) bestiaryOverlay.style.display = 'none';
            if (towerOverlay) towerOverlay.style.display = 'none';
            if (viewportCanvas) viewportCanvas.style.display = 'none';
            if (battleOverlay) battleOverlay.style.display = 'flex';

            if (window.Battle) {
                window.Battle.startBattle(optStage, isTowerBattle);
            }
        }
    }

    // =========================================================================
    // CAMERA NAVIGATION & LERP
    // =========================================================================
    glideCameraTo(camPos, targetPos) {
        this.camTarget = new THREE.Vector3(camPos.x, camPos.y, camPos.z);
        this.lookTarget = new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z);
        this.isCameraTransitioning = true;
    }

    focusLandmark(key) {
        const lm = this.city.landmarks[key];
        if (!lm) return;
        this.glideCameraTo(lm.camPos, lm.target);

        // Open corresponding modal dialog
        setTimeout(() => {
            this.openModal(key);
        }, 600);
    }

    openModal(modalKey) {
        this.closeAllModals();
        const m = document.getElementById(`modal-${modalKey}`);
        if (m) {
            m.style.display = 'flex';
            this.audio.init();
            this.audio.playMagic();
        }
    }

    closeAllModals() {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.style.display = 'none');
    }

    onCanvasClick(e) {
        if (this.mode !== "city") return;
        const rect = this.container.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.city.root.children, true);

        if (intersects.length > 0) {
            let hitObj = intersects[0].object;
            while (hitObj && hitObj.parent && hitObj.parent !== this.city.root) {
                hitObj = hitObj.parent;
            }

            for (const [key, lm] of Object.entries(this.city.landmarks)) {
                if (lm.object === hitObj) {
                    this.focusLandmark(key);
                    return;
                }
            }
        }
    }

    // =========================================================================
    // HERO INSPECTOR FUNCTIONS
    // =========================================================================
    selectHero(heroKey) {
        if (!this.heroes[heroKey]) return;
        this.currentHeroKey = heroKey;

        // Clean stage
        Object.values(this.heroes).forEach(h => {
            if (h.mesh.parent) h.mesh.parent.remove(h.mesh);
            h.resetPose();
            h.mesh.position.set(0, 0, 0);
            h.mesh.rotation.set(0, 0, 0);
        });

        const activeHero = this.heroes[heroKey];
        activeHero.setAnimation("idle");
        this.scene.add(activeHero.mesh);
        if (this.heroDais) this.heroDais.visible = true;

        this.controls.target.set(0, 1.0, 0);
        this.camera.position.set(0, 1.8, 4.2);
        this.controls.update();

        document.querySelectorAll('.hero-card-tab').forEach(c => {
            c.classList.toggle('active', c.getAttribute('data-hero') === heroKey);
        });

        this.updateHeroProgressionUI();
    }

    toggleTeamView() {
        this.isTeamView = !this.isTeamView;
        const btn = document.getElementById('btnToggleTeam');

        if (this.isTeamView) {
            btn.innerText = "🔍 Solo Inspect";
            btn.classList.add('active');
            if (this.heroDais) this.heroDais.visible = false;

            const lineupPositions = {
                galahorn: { x: -1.2, z: 0.6 },
                kragmor:  { x: 1.2,  z: 0.6 },
                ignis:    { x: 0.0,  z: -0.1 },
                lyra:     { x: -1.5, z: -0.9 },
                aurelia:  { x: 1.5,  z: -0.9 }
            };

            for (const [key, hero] of Object.entries(this.heroes)) {
                hero.setAnimation("idle");
                const pos = lineupPositions[key];
                hero.mesh.position.set(pos.x, 0, pos.z);
                this.scene.add(hero.mesh);
            }

            this.controls.target.set(0, 1.0, 0);
            this.camera.position.set(0, 2.6, 6.8);
            this.controls.update();
        } else {
            this.selectHero(this.currentHeroKey);
        }
    }

    triggerCurrentAnim(animName, duration = 1.0) {
        if (this.isTeamView) {
            Object.values(this.heroes).forEach(h => h.setAnimation(animName, duration));
        } else {
            const h = this.heroes[this.currentHeroKey];
            if (h) h.setAnimation(animName, duration);
        }

        document.querySelectorAll('.btn-action').forEach(b => b.classList.remove('active'));
        if (animName === 'idle') document.getElementById('btnAnimIdle').classList.add('active');
        if (animName === 'walk') document.getElementById('btnAnimWalk').classList.add('active');
        if (animName === 'attack') document.getElementById('btnAnimAttack').classList.add('active');
        if (animName === 'ultimate') document.getElementById('btnAnimUltimate').classList.add('active');
    }

    updateHeroProgressionUI() {
        const heroKey = this.currentHeroKey;
        if (!window.HeroProgression) return;

        const pData = window.HeroProgression.getHero(heroKey);
        const computed = window.HeroProgression.getComputedStats(heroKey);
        if (!pData || !computed) return;

        // 1. Right Sheet Header
        document.getElementById('sheetName').innerText = pData.name;
        const activeHero = this.heroes[heroKey];
        const heroTitle = (activeHero && activeHero.title) ? activeHero.title : pData.name;
        const titleEl = document.getElementById('sheetTitle');
        if (titleEl) titleEl.innerText = heroTitle;

        document.getElementById('sheetRole').innerText = this.heroes[heroKey].role;
        document.getElementById('sheetRole').className = `hero-role-pill role-${this.heroes[heroKey].role.toLowerCase()}`;
        
        const rankName = window.HeroProgression.rankTiers[pData.rankIndex];
        const rankPill = document.getElementById('sheetRank');
        rankPill.innerText = rankName;
        rankPill.className = `hero-rank-pill rank-${rankName.toLowerCase().split('+')[0]}`;

        document.getElementById('sheetPower').innerText = `⚔️ ${computed.power.toLocaleString()} POWER`;

        // 2. Attributes Tab
        document.getElementById('statHp').innerText = computed.hp.toLocaleString();
        document.getElementById('statAtk').innerText = computed.atk.toLocaleString();
        document.getElementById('statDef').innerText = computed.def.toLocaleString();
        document.getElementById('statMdef').innerText = computed.mdef.toLocaleString();
        document.getElementById('statPos').innerText = this.heroes[heroKey].stats.position;
        document.getElementById('statSpd').innerText = computed.speed.toFixed(2);
        
        const ultDesc = (activeHero && activeHero.ultimateDesc) 
            ? activeHero.ultimateDesc 
            : ((activeHero && activeHero.stats && activeHero.stats.ultimateDesc) 
                ? activeHero.stats.ultimateDesc 
                : "Unleashes legendary signature ability.");
        document.getElementById('sheetUltimate').innerText = ultDesc;

        // 3. 6 Gear Slots (All 6 Slots populated into Left Grid Container)
        const gearGrid = document.getElementById('gearGridContainer');
        if (gearGrid) {
            gearGrid.innerHTML = '';

            pData.gearSlots.forEach((slot, idx) => {
                const slotBox = document.createElement('div');
                slotBox.className = `gear-slot-box ${slot.equipped ? 'equipped' : ''}`;

                const statBonusText = Object.entries(slot.statBonus)
                    .map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(', ');

                const invCount = window.HeroProgression.inventory.gearInventory[slot.id] || 0;
                let actionHtml = '';

                if (slot.equipped) {
                    actionHtml = `<span class="gear-equipped-label">Equipped ✓</span>`;
                } else if (invCount > 0) {
                    actionHtml = `<button class="btn-equip-slot" data-slot="${idx}">+ EQUIP</button>`;
                } else {
                    actionHtml = `<small style="font-size:10px; color:#ef4444; font-weight:700;">Need in Quest</small>`;
                }

                slotBox.innerHTML = `
                    <div class="gear-icon-box">${slot.icon}</div>
                    <div class="gear-info-col">
                        <span class="gear-name">${slot.name}</span>
                        <span class="gear-stat-text">${statBonusText}</span>
                        ${actionHtml}
                    </div>
                `;

                const equipBtn = slotBox.querySelector('.btn-equip-slot');
                if (equipBtn) {
                    equipBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const res = window.HeroProgression.equipGearSlot(heroKey, idx);
                        if (res.success) {
                            this.audio.init();
                            this.audio.playSlash();
                            this.updateHeroProgressionUI();
                        } else {
                            alert(res.msg);
                        }
                    });
                }

                gearGrid.appendChild(slotBox);
            });
        }

        // 4. Center Bottom Progression Dock
        document.getElementById('heroLevelBadge').innerText = `LEVEL ${pData.level}`;
        document.getElementById('heroExpText').innerText = `${pData.exp.toLocaleString()} / ${pData.maxExp.toLocaleString()} EXP`;
        const expPct = Math.min(100, Math.round((pData.exp / pData.maxExp) * 100));
        document.getElementById('heroExpFill').style.width = `${expPct}%`;

        // Potion counts
        document.getElementById('potCountMinor').innerText = `(${window.HeroProgression.inventory.expPotions.minor.count})`;
        document.getElementById('potCountNormal').innerText = `(${window.HeroProgression.inventory.expPotions.normal.count})`;
        document.getElementById('potCountSuper').innerText = `(${window.HeroProgression.inventory.expPotions.super.count})`;

        // Star & Soul Stones
        let starStr = '⭐'.repeat(pData.stars) + '☆'.repeat(6 - pData.stars);
        document.getElementById('heroStarsDisplay').innerText = starStr;
        document.getElementById('heroSoulStonesText').innerText = `Soul Stones: ${pData.soulStones} / ${pData.soulStonesNeeded}`;
        const ssPct = Math.min(100, Math.round((pData.soulStones / pData.soulStonesNeeded) * 100));
        document.getElementById('heroSoulStoneFill').style.width = `${ssPct}%`;

        // Star Evolution Button
        const btnEvolve = document.getElementById('btnEvolveStar');
        const canEvolve = window.HeroProgression.canEvolveStar(heroKey);
        btnEvolve.disabled = !canEvolve;
        btnEvolve.innerText = canEvolve ? '⭐ EVOLVE STAR!' : '⭐ Evolve';

        // Rank Promotion Button
        const btnPromote = document.getElementById('btnPromoteRank');
        const canProm = window.HeroProgression.canPromote(heroKey);
        btnPromote.disabled = !canProm;
        btnPromote.classList.toggle('ready', canProm);
        btnPromote.innerText = canProm ? '⚡ PROMOTE RANK!' : '⚡ Promote';

        // 5. Skills Tab List
        const skillsList = document.getElementById('sheetSkillsList');
        skillsList.innerHTML = '';
        pData.skills.forEach((skill, sIdx) => {
            const cost = skill.level * 450;
            const canAfford = window.HeroProgression.inventory.gold >= cost;
            const card = document.createElement('div');
            card.className = 'skill-card';
            card.innerHTML = `
                <div class="skill-card-top">
                    <span class="skill-name">${skill.name}</span>
                    <span class="skill-level-tag">Lv. ${skill.level}</span>
                </div>
                <p class="skill-desc">${skill.desc}</p>
                ${skill.unlocked 
                    ? `<button class="btn-upgrade-skill" data-skill="${sIdx}" ${!canAfford ? 'disabled style="opacity:0.5;"' : ''}>+ Level Up (${cost.toLocaleString()} 🪙)</button>`
                    : `<small style="font-size:9px; color:#ef4444;">Unlocks at Violet Rank</small>`
                }
            `;

            const upBtn = card.querySelector('.btn-upgrade-skill');
            if (upBtn) {
                upBtn.addEventListener('click', () => {
                    const res = window.HeroProgression.upgradeSkill(heroKey, sIdx);
                    if (res.success) {
                        this.audio.init();
                        this.audio.playMagic();
                        this.updateHeroProgressionUI();
                    } else {
                        alert(res.msg);
                    }
                });
            }

            skillsList.appendChild(card);
        });
    }

    // =========================================================================
    // DOMINION BESTIARY (3D MOB INSPECTOR)
    // =========================================================================
    initBestiary() {
        const tabsContainer = document.getElementById('bestiaryMobTabs');
        if (!tabsContainer) return;

        const mobDefs = window.VoxelMobs.getAllMobDefs();
        tabsContainer.innerHTML = '';

        mobDefs.forEach(mob => {
            const btn = document.createElement('button');
            btn.className = `btn-mob-tab ${mob.id === this.currentMobKey ? 'active' : ''}`;
            btn.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span>${mob.name}</span>
                    <span class="mob-tier-dot tier-${mob.tier}"></span>
                </div>
                <small style="font-size:10px; color:var(--text-muted);">${mob.title} • ${mob.role}</small>
            `;
            btn.addEventListener('click', () => {
                this.selectBestiaryMob(mob.id);
            });
            tabsContainer.appendChild(btn);
        });

        // Initialize 3D Canvas
        const canvas = document.getElementById('viewportBestiaryCanvas');
        if (!canvas) return;

        const w = canvas.clientWidth || 800;
        const h = canvas.clientHeight || 600;

        if (!this.bestiaryScene) {
            this.bestiaryScene = new THREE.Scene();
            this.bestiaryScene.background = new THREE.Color(0x050814);

            this.bestiaryCamera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50);
            this.bestiaryCamera.position.set(0, 1.8, 4.6);

            this.bestiaryRenderer = new THREE.WebGLRenderer({ antialias: true });
            this.bestiaryRenderer.setSize(w, h);
            this.bestiaryRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            canvas.appendChild(this.bestiaryRenderer.domElement);

            this.bestiaryControls = new THREE.OrbitControls(this.bestiaryCamera, this.bestiaryRenderer.domElement);
            this.bestiaryControls.enableDamping = true;
            this.bestiaryControls.target.set(0, 1.0, 0);

            // Lighting
            const amb = new THREE.AmbientLight(0xffffff, 0.85);
            this.bestiaryScene.add(amb);

            const sun = new THREE.DirectionalLight(0xffedd5, 1.4);
            sun.position.set(3, 6, 4);
            this.bestiaryScene.add(sun);

            const rim = new THREE.DirectionalLight(0xef4444, 0.9);
            rim.position.set(-3, 2, -3);
            this.bestiaryScene.add(rim);

            // Pedestal
            const ped = new THREE.Mesh(
                new THREE.CylinderGeometry(1.6, 1.8, 0.25, 32),
                new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
            );
            ped.position.y = -0.12;
            this.bestiaryScene.add(ped);

            // Mob anim buttons
            document.getElementById('btnMobAnimIdle').addEventListener('click', () => {
                if (this.bestiaryActiveMob) this.bestiaryActiveMob.setAnimation('idle');
            });
            document.getElementById('btnMobAnimAttack').addEventListener('click', () => {
                if (this.bestiaryActiveMob) this.bestiaryActiveMob.setAnimation('attack', 0.9);
                this.audio.playSlash();
            });
            document.getElementById('btnMobAnimSkill').addEventListener('click', () => {
                if (this.bestiaryActiveMob) this.bestiaryActiveMob.setAnimation('skill', 1.8);
                this.audio.playSlam();
            });
        }

        this.selectBestiaryMob(this.currentMobKey);
    }

    selectBestiaryMob(mobId) {
        this.currentMobKey = mobId;
        const def = window.VoxelMobs.getAllMobDefs().find(m => m.id === mobId);
        if (!def) return;

        // Update tabs active state
        document.querySelectorAll('.btn-mob-tab').forEach((tab, idx) => {
            const mobDefs = window.VoxelMobs.getAllMobDefs();
            tab.classList.toggle('active', mobDefs[idx].id === mobId);
        });

        // Swap 3D Mob mesh
        if (this.bestiaryActiveMob) {
            this.bestiaryScene.remove(this.bestiaryActiveMob.mesh);
            this.bestiaryActiveMob = null;
        }

        this.bestiaryActiveMob = window.VoxelMobs.create(mobId);
        if (mobId === "gorgaroth_boss") {
            this.bestiaryActiveMob.mesh.scale.set(0.7, 0.7, 0.7);
        } else if (mobId === "orc_bonecrusher") {
            this.bestiaryActiveMob.mesh.scale.set(0.9, 0.9, 0.9);
        }
        this.bestiaryScene.add(this.bestiaryActiveMob.mesh);

        // Update Sheet Info
        document.getElementById('mobSheetName').textContent = def.name;
        document.getElementById('mobSheetTitle').textContent = def.title;
        document.getElementById('mobRolePill').textContent = def.role;
        document.getElementById('mobStatHp').textContent = def.hp.toLocaleString();
        document.getElementById('mobStatAtk').textContent = def.atk.toLocaleString();
        document.getElementById('mobStatDef').textContent = def.def.toLocaleString();
        document.getElementById('mobStatSpd').textContent = def.speed.toFixed(2);
        document.getElementById('mobSheetLore').innerHTML = `${def.lore}<br><br><strong>Skills:</strong> ${def.skills.join(", ")}`;
    }

    // =========================================================================
    // EVENT BINDINGS
    // =========================================================================
    initDOM() {
        // Mode Switcher Buttons
        document.getElementById('btnModeCity').addEventListener('click', () => this.setMode("city"));
        document.getElementById('btnModeCampaign').addEventListener('click', () => this.setMode("campaign"));
        document.getElementById('btnModeInspector').addEventListener('click', () => this.setMode("inspector"));
        const btnModeTower = document.getElementById('btnModeTower');
        if (btnModeTower) {
            btnModeTower.addEventListener('click', () => this.setMode("tower"));
        }
        document.getElementById('btnModeBestiary').addEventListener('click', () => this.setMode("bestiary"));

        // Back to Town button in Campaign overlay
        const btnCampaignBack = document.getElementById('btnCampaignBackTown');
        if (btnCampaignBack) {
            btnCampaignBack.addEventListener('click', () => this.setMode("city"));
        }

        // Enter Campaign Map button inside modal-campaign
        const btnEnterCamp = document.getElementById('btnEnterCampaignMap');
        if (btnEnterCamp) {
            btnEnterCamp.addEventListener('click', () => {
                this.closeAllModals();
                this.setMode("campaign");
            });
        }

        // Landmark Quick-Nav Dock
        document.querySelectorAll('.btn-landmark').forEach(btn => {
            btn.addEventListener('click', () => {
                const landmarkKey = btn.getAttribute('data-landmark');
                this.focusLandmark(landmarkKey);
            });
        });

        // Close Modal buttons
        document.querySelectorAll('.btn-close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });

        // Hero Selection Tabs (Inspector mode)
        document.querySelectorAll('.hero-card-tab').forEach(card => {
            card.addEventListener('click', () => {
                const key = card.getAttribute('data-hero');
                this.selectHero(key);
            });
        });

        // Action Buttons (Inspector mode)
        document.getElementById('btnAnimIdle').addEventListener('click', () => this.triggerCurrentAnim("idle"));
        document.getElementById('btnAnimWalk').addEventListener('click', () => this.triggerCurrentAnim("walk"));
        document.getElementById('btnAnimAttack').addEventListener('click', () => {
            this.audio.init();
            this.triggerCurrentAnim("attack", 0.9);
            const h = this.heroes[this.currentHeroKey];
            if (h.role === "Tank" || h.role === "Brawler") this.audio.playSlash();
            else if (h.role === "Ranger") this.audio.playBow();
            else this.audio.playMagic();
        });
        document.getElementById('btnAnimUltimate').addEventListener('click', () => {
            this.audio.init();
            this.triggerCurrentAnim("ultimate", 2.2);
            const h = this.heroes[this.currentHeroKey];
            if (h.role === "Brawler") this.audio.playSlam();
            else this.audio.playMagic();
        });

        document.getElementById('btnToggleTeam').addEventListener('click', () => this.toggleTeamView());

        // Summoning Buttons in Soul Atrium Modal
        const btnFreeSummon = document.getElementById('btnSummonFree');
        if (btnFreeSummon) {
            btnFreeSummon.addEventListener('click', () => {
                this.audio.init();
                this.audio.playMagic();
                alert("✨ Soul Atrium Summoned: 10x Sir Galahorn Soul Stones!");
            });
        }
        const btnGemsSummon = document.getElementById('btnSummonGems');
        if (btnGemsSummon) {
            btnGemsSummon.addEventListener('click', () => {
                this.audio.init();
                this.audio.playMagic();
                alert("🌟 10x Hero Chest Summon: Received 10x Kragmor Soul Stones & Ignis Cinder Staff!");
            });
        }

        // Battle HUD Controls
        const btnBattlePause = document.getElementById('btnBattlePause');
        if (btnBattlePause) {
            btnBattlePause.addEventListener('click', () => {
                if (window.Battle) {
                    window.Battle.isPaused = !window.Battle.isPaused;
                    btnBattlePause.textContent = window.Battle.isPaused ? "▶️ Resume" : "⏸️ Pause";
                }
            });
        }

        const btnBattleSpeed = document.getElementById('btnBattleSpeed');
        if (btnBattleSpeed) {
            btnBattleSpeed.addEventListener('click', () => {
                if (window.Battle) {
                    window.Battle.timeScale = window.Battle.timeScale === 1.0 ? 2.0 : 1.0;
                    btnBattleSpeed.textContent = `⚡ ${window.Battle.timeScale}x`;
                }
            });
        }

        const btnBattleAuto = document.getElementById('btnBattleAuto');
        if (btnBattleAuto) {
            btnBattleAuto.addEventListener('click', () => {
                if (window.Battle) {
                    window.Battle.autoMode = !window.Battle.autoMode;
                    btnBattleAuto.textContent = window.Battle.autoMode ? "🤖 AUTO: ON" : "🤖 AUTO: OFF";
                    btnBattleAuto.classList.toggle('active-auto', window.Battle.autoMode);
                }
            });
        }

        const btnBattleRetreat = document.getElementById('btnBattleRetreat');
        if (btnBattleRetreat) {
            btnBattleRetreat.addEventListener('click', () => {
                if (window.Battle) window.Battle.isRunning = false;
                this.setMode("campaign");
            });
        }

        // Battle Outcome Modal actions
        const btnOutcomeReturn = document.getElementById('btnOutcomeReturn');
        if (btnOutcomeReturn) {
            btnOutcomeReturn.addEventListener('click', () => {
                this.setMode("campaign");
            });
        }

        const btnOutcomeReplay = document.getElementById('btnOutcomeReplay');
        if (btnOutcomeReplay) {
            btnOutcomeReplay.addEventListener('click', () => {
                const modal = document.getElementById('battleOutcomeModal');
                if (modal) modal.style.display = 'none';
                if (window.Battle) {
                    window.Battle.startBattle(window.Battle.currentStage);
                }
            });
        }

        // Hero Progression Tabs: Attributes vs Skills
        const tabBtnStats = document.getElementById('tabBtnStats');
        const tabBtnSkills = document.getElementById('tabBtnSkills');
        const tabContentStats = document.getElementById('tabContentStats');
        const tabContentSkills = document.getElementById('tabContentSkills');

        if (tabBtnStats && tabBtnSkills) {
            tabBtnStats.addEventListener('click', () => {
                tabBtnStats.classList.add('active');
                tabBtnSkills.classList.remove('active');
                if (tabContentStats) tabContentStats.style.display = 'block';
                if (tabContentSkills) tabContentSkills.style.display = 'none';
            });

            tabBtnSkills.addEventListener('click', () => {
                tabBtnSkills.classList.add('active');
                tabBtnStats.classList.remove('active');
                if (tabContentStats) tabContentStats.style.display = 'none';
                if (tabContentSkills) tabContentSkills.style.display = 'block';
            });
        }

        // EXP Potion buttons
        document.querySelectorAll('.btn-potion').forEach(btn => {
            btn.addEventListener('click', () => {
                const potionType = btn.getAttribute('data-potion');
                if (window.HeroProgression) {
                    const res = window.HeroProgression.useExpPotion(this.currentHeroKey, potionType);
                    if (res.success) {
                        this.audio.init();
                        this.audio.playMagic();
                        this.updateHeroProgressionUI();
                    } else {
                        alert(res.msg);
                    }
                }
            });
        });

        // Star Evolution Button
        const btnEvolveStar = document.getElementById('btnEvolveStar');
        if (btnEvolveStar) {
            btnEvolveStar.addEventListener('click', () => {
                if (window.HeroProgression) {
                    const res = window.HeroProgression.evolveStar(this.currentHeroKey);
                    if (res.success) {
                        this.audio.init();
                        this.audio.playMagic();
                        alert(`🌟 STAR EVOLUTION! ${this.heroes[this.currentHeroKey].name} is now ${res.stars} Stars! Base growth factors boosted!`);
                        this.updateHeroProgressionUI();
                    } else {
                        alert(res.msg);
                    }
                }
            });
        }

        // Rank Promotion Button
        const btnPromoteRank = document.getElementById('btnPromoteRank');
        if (btnPromoteRank) {
            btnPromoteRank.addEventListener('click', () => {
                if (window.HeroProgression) {
                    const res = window.HeroProgression.promoteHero(this.currentHeroKey);
                    if (res.success) {
                        this.audio.init();
                        this.audio.playMagic();
                        alert(`⚡ PROMOTION SUCCESS! ${this.heroes[this.currentHeroKey].name} reached ${res.rank.toUpperCase()} Quality! Stats permanently elevated!`);
                        this.updateHeroProgressionUI();
                    } else {
                        alert(res.msg);
                    }
                }
            });
        }
    }

    startLoop() {
        let lastTime = performance.now();
        const animate = (currentTime) => {
            requestAnimationFrame(animate);

            const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
            lastTime = currentTime;

            if (this.mode === "city") {
                // Update City Landmarks (propellers, vortex, celestial orb)
                if (this.city) this.city.update(dt);
                // Update Heroes
                Object.values(this.heroes).forEach(h => h.update(dt));

                // Smooth Camera Glide
                if (this.isCameraTransitioning && this.camTarget && this.lookTarget) {
                    this.camera.position.lerp(this.camTarget, dt * 4.5);
                    this.controls.target.lerp(this.lookTarget, dt * 4.5);
                    if (this.camera.position.distanceTo(this.camTarget) < 0.15) {
                        this.isCameraTransitioning = false;
                    }
                }
                this.controls.update();
                this.renderer.render(this.scene, this.camera);
            } else if (this.mode === "inspector") {
                Object.values(this.heroes).forEach(h => h.update(dt));
                this.controls.update();
                this.renderer.render(this.scene, this.camera);
            } else if (this.mode === "bestiary") {
                if (this.bestiaryActiveMob) {
                    this.bestiaryActiveMob.update(dt);
                    this.bestiaryActiveMob.mesh.rotation.y += dt * 0.4;
                }
                if (this.bestiaryControls) this.bestiaryControls.update();
                if (this.bestiaryRenderer && this.bestiaryScene && this.bestiaryCamera) {
                    this.bestiaryRenderer.render(this.bestiaryScene, this.bestiaryCamera);
                }
            }
        };
        requestAnimationFrame(animate);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    if (window.DataLoader) {
        await DataLoader.loadAll();
    }
    if (window.HeroProgression && window.HeroProgression.initFromData) {
        window.HeroProgression.initFromData();
    }
    if (window.Campaign && window.Campaign.initFromData) {
        window.Campaign.initFromData();
    }
    if (window.Tower && window.Tower.initFromData) {
        window.Tower.initFromData();
    }
    window.game = new VoxelHeroWarsGame();
    if (window.SaveManager) {
        window.SaveManager.init();
    }
    console.log("👑 Voxel Hero Wars: Strongford & Combat Engine Live!");
});
