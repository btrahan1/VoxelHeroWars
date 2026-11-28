/**
 * showcase.js - 3D Hero Inspector & Showcase Engine
 * Stage Lighting, OrbitControls, Animation Controllers, Team Formation View, Sound FX
 */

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

class HeroShowcaseApp {
    constructor() {
        this.container = document.getElementById('heroCanvas');
        if (!this.container) return;
        this.audio = new HeroWarsAudio();
        this.autoRotate = false;
        this.isTeamView = false;
        this.currentHeroKey = "galahorn";

        this.heroes = {
            galahorn: VoxelHeroRoster.galahorn(),
            kragmor: VoxelHeroRoster.kragmor(),
            ignis: VoxelHeroRoster.ignis(),
            lyra: VoxelHeroRoster.lyra(),
            aurelia: VoxelHeroRoster.aurelia()
        };

        this.initThree();
        this.buildStage();
        this.initDOM();
        this.selectHero("galahorn");
        this.startLoop();
    }

    initThree() {
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x070913);
        this.scene.fog = new THREE.FogExp2(0x070913, 0.025);

        this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
        this.camera.position.set(0, 1.8, 4.2);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08;
        this.controls.minDistance = 2.0;
        this.controls.maxDistance = 14.0;
        this.controls.maxPolarAngle = Math.PI / 2 + 0.05;
        this.controls.target.set(0, 1.0, 0);

        // Studio Lighting
        const amb = new THREE.AmbientLight(0xdbeafe, 0.65);
        this.scene.add(amb);

        this.spotLight = new THREE.SpotLight(0xffedd5, 2.2);
        this.spotLight.position.set(2.5, 6.0, 3.5);
        this.spotLight.angle = Math.PI / 4;
        this.spotLight.penumbra = 0.4;
        this.spotLight.castShadow = true;
        this.spotLight.shadow.mapSize.width = 1024;
        this.spotLight.shadow.mapSize.height = 1024;
        this.scene.add(this.spotLight);

        // Rim Light (Cyan/Purple edge glow)
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
        rimLight.position.set(-4, 3, -3);
        this.scene.add(rimLight);

        window.addEventListener('resize', () => {
            const rw = this.container.clientWidth;
            const rh = this.container.clientHeight;
            this.camera.aspect = rw / rh;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(rw, rh);
        });
    }

    buildStage() {
        // Pedestal Group
        this.stageGroup = new THREE.Group();

        // Hexagonal Stone Pedestal
        const pedGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.35, 6);
        const pedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.2 });
        const pedestal = new THREE.Mesh(pedGeo, pedMat);
        pedestal.position.y = -0.18;
        pedestal.receiveShadow = true;
        this.stageGroup.add(pedestal);

        // Golden Runed Border Ring
        const goldRimGeo = new THREE.CylinderGeometry(1.62, 1.62, 0.06, 6);
        const goldRimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
        const goldRim = new THREE.Mesh(goldRimGeo, goldRimMat);
        goldRim.position.y = 0.01;
        this.stageGroup.add(goldRim);

        // Inner glowing magic ring
        const innerRing = new THREE.Mesh(
            new THREE.RingGeometry(0.8, 1.45, 32),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
        );
        innerRing.rotation.x = -Math.PI / 2;
        innerRing.position.y = 0.02;
        this.stageGroup.add(innerRing);

        this.scene.add(this.stageGroup);

        // Floating Dust / Energy Sparkles in background
        const sparkGeo = new THREE.BufferGeometry();
        const sparkCount = 80;
        const positions = new Float32Array(sparkCount * 3);
        for (let i = 0; i < sparkCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 8;
            positions[i + 1] = Math.random() * 4;
            positions[i + 2] = (Math.random() - 0.5) * 6;
        }
        sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const sparkMat = new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.04, transparent: true, opacity: 0.6 });
        this.particles = new THREE.Points(sparkGeo, sparkMat);
        this.scene.add(this.particles);
    }

    initDOM() {
        // Hero Selection Tabs
        document.querySelectorAll('.hero-card-tab').forEach(card => {
            card.addEventListener('click', () => {
                const key = card.getAttribute('data-hero');
                this.selectHero(key);
            });
        });

        // Action Buttons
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

        // View Mode Toggles
        document.getElementById('btnToggleTeam').addEventListener('click', () => this.toggleTeamView());
        document.getElementById('btnToggleRotate').addEventListener('click', () => {
            this.autoRotate = !this.autoRotate;
            document.getElementById('btnToggleRotate').classList.toggle('active', this.autoRotate);
        });
    }

    selectHero(heroKey) {
        if (!this.heroes[heroKey]) return;
        this.currentHeroKey = heroKey;

        // If in team view, switch back to solo hero focus
        if (this.isTeamView) {
            this.isTeamView = false;
            document.getElementById('btnToggleTeam').innerText = "🛡️ Squad Lineup";
            document.getElementById('btnToggleTeam').classList.remove('active');
        }

        // Remove all heroes from scene, add selected hero
        Object.values(this.heroes).forEach(h => {
            if (h.mesh.parent) h.mesh.parent.remove(h.mesh);
            h.resetPose();
            h.mesh.position.set(0, 0, 0);
        });

        const activeHero = this.heroes[heroKey];
        activeHero.setAnimation("idle");
        this.scene.add(activeHero.mesh);

        // Update Camera focus
        this.controls.target.set(0, 1.0, 0);
        this.camera.position.set(0, 1.8, 4.2);
        this.controls.update();

        // Update Active Card Tab
        document.querySelectorAll('.hero-card-tab').forEach(c => {
            c.classList.toggle('active', c.getAttribute('data-hero') === heroKey);
        });

        // Update Hero Sheet Info
        this.updateHeroSheet(activeHero);
    }

    toggleTeamView() {
        this.isTeamView = !this.isTeamView;
        const btn = document.getElementById('btnToggleTeam');

        if (this.isTeamView) {
            btn.innerText = "🔍 Solo Inspect";
            btn.classList.add('active');

            // Form the 5-Man Squad Lineup on stage!
            const lineupPositions = {
                galahorn: { x: -1.2, z: 0.6 },  // Frontline 1
                kragmor:  { x: 1.2,  z: 0.6 },  // Frontline 2
                ignis:    { x: 0.0,  z: -0.1 }, // Midline
                lyra:     { x: -1.5, z: -0.9 }, // Backline 1
                aurelia:  { x: 1.5,  z: -0.9 }  // Backline 2
            };

            for (const [key, hero] of Object.entries(this.heroes)) {
                hero.setAnimation("idle");
                const pos = lineupPositions[key];
                hero.mesh.position.set(pos.x, 0, pos.y || pos.z);
                this.scene.add(hero.mesh);
            }

            // Pull back camera to view full team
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

        // Highlight active action button
        document.querySelectorAll('.btn-action').forEach(b => b.classList.remove('active'));
        if (animName === 'idle') document.getElementById('btnAnimIdle').classList.add('active');
        if (animName === 'walk') document.getElementById('btnAnimWalk').classList.add('active');
        if (animName === 'attack') document.getElementById('btnAnimAttack').classList.add('active');
        if (animName === 'ultimate') document.getElementById('btnAnimUltimate').classList.add('active');
    }

    updateHeroSheet(hero) {
        document.getElementById('sheetName').innerText = hero.name;
        document.getElementById('sheetTitle').innerText = hero.title;

        const rolePill = document.getElementById('sheetRole');
        rolePill.innerText = hero.role;
        rolePill.className = `hero-role-pill role-${hero.role.toLowerCase()}`;

        document.getElementById('statHp').innerText = hero.stats.hp.toLocaleString();
        document.getElementById('statAtk').innerText = hero.stats.atk.toLocaleString();
        document.getElementById('statDef').innerText = hero.stats.def.toLocaleString();
        document.getElementById('statMdef').innerText = hero.stats.mdef.toLocaleString();
        document.getElementById('statType').innerText = hero.stats.attackType;
        document.getElementById('statPos').innerText = hero.stats.position;

        document.getElementById('sheetUltimate').innerText = hero.ultimateDesc;
    }

    startLoop() {
        let lastTime = performance.now();
        const animate = (currentTime) => {
            requestAnimationFrame(animate);

            const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
            lastTime = currentTime;

            // Update Active Heroes
            if (this.isTeamView) {
                Object.values(this.heroes).forEach(h => h.update(dt));
            } else {
                const current = this.heroes[this.currentHeroKey];
                if (current) current.update(dt);
            }

            // Auto-rotation of stage or camera
            if (this.autoRotate) {
                this.stageGroup.rotation.y += dt * 0.45;
                if (!this.isTeamView) {
                    const current = this.heroes[this.currentHeroKey];
                    if (current) current.mesh.rotation.y += dt * 0.45;
                }
            }

            // Slowly float background energy dust
            if (this.particles) {
                this.particles.rotation.y += dt * 0.05;
            }

            this.controls.update();
            this.renderer.render(this.scene, this.camera);
        };
        requestAnimationFrame(animate);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new HeroShowcaseApp();
    console.log("👑 Voxel Hero Wars: 5 Signature Champions Ready!");
});
