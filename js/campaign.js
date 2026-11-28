/**
 * campaign.js - Voxel Hero Wars: Campaign Map & Mission Engine
 * 
 * Chapter 1: The Whispering Woods
 * Features:
 * - 8 Winding Mission Nodes with coordinates, icons, star ratings, and mob compositions
 * - Interactive Mission Briefing Drawer with 3D Live Voxel Mob Inspector
 * - Star Milestone Reward Chests (6 / 14 / 24 stars)
 * - Auto-Raid & Energy deduction system
 */

class CampaignEngine {
    constructor() {
        this.currentChapter = 1;
        this.selectedStageId = "1-6"; // Active unlocked stage
        this.chapters = [];
        this.initFromData();

        // 3D Mini Inspector// 3D Mini Inspector for Mobs in Stage Drawer & Bestiary
        this.previewScene = null;
        this.previewCamera = null;
        this.previewRenderer = null;
        this.previewMobInstance = null;
        this.previewClock = new THREE.Clock();
        this.previewRunning = false;
    }

    initFromData() {
        const campaignData = DataLoader.getCampaign();
        if (campaignData && campaignData.chapters && campaignData.chapters.length > 0) {
            this.chapters = JSON.parse(JSON.stringify(campaignData.chapters));
            this.currentChapter = campaignData.currentChapter || 1;
            this.selectedStageId = campaignData.defaultSelectedStageId || "1-6";
        }
    }

    getCurrentChapterData() {
        return this.chapters.find(c => c.id === this.currentChapter);
    }

    getStage(stageId) {
        const chapter = this.getCurrentChapterData();
        return chapter.stages.find(s => s.id === stageId);
    }

    calculateTotalEarnedStars() {
        const chapter = this.getCurrentChapterData();
        return chapter.stages.reduce((sum, s) => sum + s.stars, 0);
    }

    onStageCleared(stageId, starsEarned = 3) {
        const stage = this.getStage(stageId);
        if (!stage) return null;

        const isFirstClear = stage.status !== "cleared";
        stage.status = "cleared";
        stage.stars = Math.max(stage.stars, starsEarned);

        const chapter = this.getCurrentChapterData();
        const currentIndex = chapter.stages.findIndex(s => s.id === stageId);
        let nextStage = null;

        if (currentIndex !== -1 && currentIndex + 1 < chapter.stages.length) {
            nextStage = chapter.stages[currentIndex + 1];
            if (nextStage.status === "locked") {
                nextStage.status = "unlocked";
            }
            this.selectedStageId = nextStage.id;
        }

        // Re-render UI components
        this.renderMapNodes();
        this.renderMilestones();
        if (nextStage) {
            this.selectStage(nextStage.id);
        } else {
            this.selectStage(stage.id);
        }

        if (window.SaveManager) window.SaveManager.saveGame();
        return { nextStage, isFirstClear, stage };
    }

    initUI() {
        this.renderMapNodes();
        this.renderMilestones();
        this.selectStage(this.selectedStageId);
        this.setupEventListeners();
    }

    renderMapNodes() {
        const container = document.getElementById("campaign-map-nodes");
        if (!container) return;

        const chapter = this.getCurrentChapterData();
        container.innerHTML = "";

        // Build SVG Connecting Trail
        let svgHtml = `<svg class="campaign-path-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
                <filter id="glow-gold" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2.0" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <linearGradient id="trailGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#f59e0b" />
                    <stop offset="50%" stop-color="#38bdf8" />
                    <stop offset="100%" stop-color="#ef4444" />
                </linearGradient>
            </defs>`;
        let pathD = "";
        chapter.stages.forEach((st, idx) => {
            if (idx === 0) pathD += `M ${st.mapPos.x} ${st.mapPos.y}`;
            else pathD += ` L ${st.mapPos.x} ${st.mapPos.y}`;
        });
        // 1. Wide cobblestone road base
        svgHtml += `<path class="campaign-road-base" d="${pathD}" />`;
        // 2. Cobblestone texture dash
        svgHtml += `<path class="campaign-road-texture" d="${pathD}" />`;
        // 3. Glowing golden magical runic artery
        svgHtml += `<path class="campaign-trail-active" d="${pathD}" filter="url(#glow-gold)" />`;
        svgHtml += `</svg>`;
        container.insertAdjacentHTML("beforeend", svgHtml);

        // Render Mission Node Buttons
        chapter.stages.forEach(stage => {
            const nodeEl = document.createElement("div");
            nodeEl.className = `map-node node-${stage.type} status-${stage.status}`;
            if (stage.id === this.selectedStageId) nodeEl.classList.add("selected");
            nodeEl.style.left = `${stage.mapPos.x}%`;
            nodeEl.style.top = `${stage.mapPos.y}%`;
            nodeEl.dataset.stageId = stage.id;

            // Icon by type
            let icon = stage.number;
            let typeLabel = "NORMAL";
            if (stage.type === "elite") {
                icon = "⚔️";
                typeLabel = "ELITE";
            } else if (stage.type === "miniboss") {
                icon = "💀";
                typeLabel = "MINI-BOSS";
            } else if (stage.type === "boss") {
                icon = "👑";
                typeLabel = "FINAL BOSS";
            }

            // Stars representation
            let starsHtml = "";
            let badgeHtml = "";
            if (stage.status === "cleared") {
                const s3 = stage.stars >= 3 ? "⭐" : "☆";
                const s2 = stage.stars >= 2 ? "⭐" : "☆";
                const s1 = stage.stars >= 1 ? "⭐" : "☆";
                starsHtml = `<div class="node-stars">${s1}${s2}${s3}</div>`;
                badgeHtml = `<div class="node-badge-cleared">✓</div>`;
            } else if (stage.status === "unlocked") {
                starsHtml = `<div class="node-pulse-ring"></div><div class="node-pulse-ring-outer"></div>`;
                badgeHtml = `<div class="node-badge-new">⚡ READY</div>`;
            } else {
                badgeHtml = `<div class="node-lock-badge">🔒</div>`;
            }

            nodeEl.innerHTML = `
                <div class="node-aura-glow"></div>
                <div class="node-icon-core">
                    <span class="node-icon-symbol">${icon}</span>
                    ${badgeHtml}
                </div>
                ${starsHtml}
                <div class="node-label">
                    <span class="node-tag">${stage.id}</span>
                    <span class="node-name-hover">${stage.name}</span>
                </div>
            `;

            nodeEl.addEventListener("click", () => {
                this.selectStage(stage.id);
            });

            container.appendChild(nodeEl);
        });
    }

    renderMilestones() {
        const starsCountEl = document.getElementById("campaign-stars-earned");
        const totalStars = this.calculateTotalEarnedStars();
        if (starsCountEl) starsCountEl.textContent = `${totalStars} / 24`;

        const milestonesContainer = document.getElementById("campaign-milestone-boxes");
        if (!milestonesContainer) return;

        const chapter = this.getCurrentChapterData();
        milestonesContainer.innerHTML = "";

        chapter.starMilestones.forEach(m => {
            const isUnlocked = totalStars >= m.stars;
            let statusClass = "locked";
            let btnText = `${m.stars} ⭐`;
            let chestIcon = "🪵📦";
            let chestTitle = "Wood Chest";

            if (m.stars === 14) {
                chestIcon = "🥈💎";
                chestTitle = "Silver Chest";
            } else if (m.stars >= 24) {
                chestIcon = "👑🎁";
                chestTitle = "Royal Sunforge Chest";
            }

            if (m.claimed) {
                statusClass = "claimed";
                btnText = `Claimed ✓`;
            } else if (isUnlocked) {
                statusClass = "claimable";
                btnText = `Claim! 🎁`;
            }

            const box = document.createElement("div");
            box.className = `milestone-box ${statusClass}`;
            box.innerHTML = `
                <div class="milestone-star">
                    <span style="font-size: 18px;">${chestIcon}</span>
                    <span>${m.stars} ⭐</span>
                </div>
                <div class="milestone-reward" title="${m.rewards}">
                    <strong style="color: #f1f5f9; display: block; font-size: 11px;">${chestTitle}</strong>
                    <span>${m.rewards}</span>
                </div>
                <button class="btn-claim-milestone" ${m.claimed || !isUnlocked ? "disabled" : ""}>
                    ${btnText}
                </button>
            `;

            if (isUnlocked && !m.claimed) {
                box.querySelector(".btn-claim-milestone").addEventListener("click", () => {
                    m.claimed = true;
                    if (window.SaveManager) window.SaveManager.saveGame();
                    alert(`🎉 Claimed Star Milestone: ${m.rewards}!`);
                    this.renderMilestones();
                });
            }

            milestonesContainer.appendChild(box);
        });
    }

    selectStage(stageId) {
        this.selectedStageId = stageId;
        const stage = this.getStage(stageId);
        if (!stage) return;

        // Highlight active node in DOM
        document.querySelectorAll(".map-node").forEach(node => {
            node.classList.toggle("selected", node.dataset.stageId === stageId);
        });

        // Update Briefing Drawer
        const drawer = document.getElementById("stage-detail-drawer");
        if (!drawer) return;

        document.getElementById("detail-stage-title").textContent = `Stage ${stage.id}: ${stage.name}`;
        document.getElementById("detail-stage-type").textContent = stage.type.toUpperCase();
        document.getElementById("detail-stage-type").className = `badge-type type-${stage.type}`;
        document.getElementById("detail-energy-cost").textContent = `⚡ ${stage.energyCost}`;
        document.getElementById("detail-rec-power").textContent = `⚔️ ${stage.recPower.toLocaleString()}`;

        // Stars display
        const starsContainer = document.getElementById("detail-stars-row");
        if (starsContainer) {
            let starsStr = "";
            for (let i = 1; i <= 3; i++) {
                starsStr += i <= stage.stars ? "⭐" : "☆";
            }
            starsContainer.textContent = starsStr;
        }

        // Enemies Lineup badges
        const enemiesContainer = document.getElementById("detail-enemies-list");
        if (enemiesContainer) {
            enemiesContainer.innerHTML = "";
            stage.enemies.forEach((e, idx) => {
                const mobDef = window.VoxelMobs.getAllMobDefs().find(m => m.id === e.id);
                const badge = document.createElement("div");
                badge.className = `mob-preview-badge ${idx === 0 ? 'active' : ''}`;
                badge.innerHTML = `
                    <span class="mob-tier-dot tier-${mobDef ? mobDef.tier : 'minion'}"></span>
                    <span class="mob-name">${e.name} <small>Lv.${e.level} x${e.count}</small></span>
                `;
                badge.addEventListener("click", () => {
                    document.querySelectorAll(".mob-preview-badge").forEach(b => b.classList.remove("active"));
                    badge.classList.add("active");
                    this.loadMobIntoPreview(e.id);
                });
                enemiesContainer.appendChild(badge);
            });

            // Automatically load primary enemy into 3D Live Preview
            if (stage.enemies.length > 0) {
                this.loadMobIntoPreview(stage.enemies[0].id);
            }
        }

        // Loot drops
        const lootContainer = document.getElementById("detail-loot-list");
        if (lootContainer) {
            lootContainer.innerHTML = "";
            stage.loot.forEach(l => {
                const item = document.createElement("div");
                item.className = "loot-item-pill";
                item.innerHTML = `<span>${l.icon}</span> <span>${l.name} x${l.qty}</span>`;
                lootContainer.appendChild(item);
            });
        }

        // Action Buttons: Battle & Raid
        const btnBattle = document.getElementById("btn-stage-battle");
        const btnRaid = document.getElementById("btn-stage-raid");

        if (stage.status === "locked") {
            btnBattle.disabled = true;
            btnBattle.textContent = "🔒 Stage Locked";
            if (btnRaid) btnRaid.style.display = "none";
        } else {
            btnBattle.disabled = false;
            btnBattle.innerHTML = `⚔️ To Battle! <small>(-${stage.energyCost} ⚡)</small>`;
            if (btnRaid) {
                if (stage.stars >= 3) {
                    btnRaid.style.display = "inline-flex";
                    btnRaid.innerHTML = `⚡ Auto-Raid x1`;
                } else {
                    btnRaid.style.display = "none";
                }
            }
        }

        // Load 3D preview of the stage's primary mob
        this.loadMobIntoPreview(stage.primaryMob);
    }

    setupEventListeners() {
        const btnRaid = document.getElementById("btn-stage-raid");
        if (btnRaid) {
            btnRaid.addEventListener("click", () => {
                const stage = this.getStage(this.selectedStageId);
                if (!stage) return;
                alert(`⚡ Auto-Raid Victory on Stage ${stage.id}!\nCollected: ${stage.loot.map(l => `${l.name} x${l.qty}`).join(", ")}`);
            });
        }

        const btnBattle = document.getElementById("btn-stage-battle");
        if (btnBattle) {
            btnBattle.addEventListener("click", () => {
                const stage = this.getStage(this.selectedStageId);
                if (window.game) {
                    window.game.setMode("battle", stage);
                }
            });
        }
    }

    // =========================================================================
    // 3D LIVE MOB PREVIEWER
    // =========================================================================
    init3DPreview(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const width = (canvas.parentElement && canvas.parentElement.clientWidth) ? canvas.parentElement.clientWidth : 320;
        const height = (canvas.parentElement && canvas.parentElement.clientHeight) ? canvas.parentElement.clientHeight : 200;

        this.previewScene = new THREE.Scene();
        this.previewCamera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
        this.previewCamera.position.set(0, 1.3, 3.8);
        this.previewCamera.lookAt(0, 0.8, 0);

        this.previewRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        this.previewRenderer.setSize(width, height);
        this.previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Lighting
        const ambLight = new THREE.AmbientLight(0xffffff, 1.2);
        this.previewScene.add(ambLight);

        const dirLight = new THREE.DirectionalLight(0xffedd5, 1.8);
        dirLight.position.set(3, 5, 4);
        this.previewScene.add(dirLight);

        const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.0);
        fillLight.position.set(-3, -1, -2);
        this.previewScene.add(fillLight);

        // Radiant Arcane Dais Pedestal
        const pedMat = new THREE.MeshStandardMaterial({ 
            color: 0x1e293b, 
            roughness: 0.3,
            metalness: 0.8
        });
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 0.2, 32), pedMat);
        ped.position.y = -0.1;
        this.previewScene.add(ped);

        // Golden Emissive Runic Rim
        const rimMat = new THREE.MeshStandardMaterial({ 
            color: 0xf59e0b, 
            roughness: 0.2,
            metalness: 0.9,
            emissive: 0xd97706,
            emissiveIntensity: 0.4
        });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 12, 32), rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0;
        this.previewScene.add(rim);

        // Pedestal Upward Point Light
        const glowLight = new THREE.PointLight(0x38bdf8, 2.0, 4);
        glowLight.position.set(0, 0.3, 0);
        this.previewScene.add(glowLight);

        this.previewRunning = true;
        this.animatePreview();

        // Load currently selected stage's primary enemy into preview
        const stage = this.getStage(this.selectedStageId);
        if (stage && stage.enemies && stage.enemies.length > 0) {
            this.loadMobIntoPreview(stage.enemies[0].id);
        }
    }

    loadMobIntoPreview(mobId) {
        if (!this.previewScene) return;

        if (this.previewMobInstance) {
            this.previewScene.remove(this.previewMobInstance.mesh);
            this.previewMobInstance = null;
        }

        this.previewMobInstance = window.VoxelMobs.create(mobId);
        if (this.previewMobInstance) {
            // Scale and center depending on mob tier
            if (mobId === "gorgaroth_boss") {
                this.previewMobInstance.mesh.scale.set(0.65, 0.65, 0.65);
                this.previewMobInstance.mesh.position.set(0, 0, 0);
            } else if (mobId === "orc_bonecrusher") {
                this.previewMobInstance.mesh.scale.set(0.85, 0.85, 0.85);
                this.previewMobInstance.mesh.position.set(0, 0, 0);
            } else {
                this.previewMobInstance.mesh.scale.set(1.0, 1.0, 1.0);
                this.previewMobInstance.mesh.position.set(0, 0, 0);
            }

            this.previewScene.add(this.previewMobInstance.mesh);

            // Update info display under preview
            const labelEl = document.getElementById("preview-mob-label");
            if (labelEl) {
                const def = window.VoxelMobs.getAllMobDefs().find(m => m.id === mobId);
                labelEl.innerHTML = `<strong>${def ? def.name : mobId}</strong> <small style="color:var(--text-muted);">(${def ? def.title : ''})</small>`;
            }
        }
    }

    animatePreview() {
        if (!this.previewRunning) return;
        requestAnimationFrame(() => this.animatePreview());

        const dt = this.previewClock.getDelta();
        if (this.previewMobInstance) {
            this.previewMobInstance.update(dt);
            this.previewMobInstance.mesh.rotation.y += dt * 0.5; // Slow showcase spin
        }

        if (this.previewRenderer && this.previewScene && this.previewCamera) {
            this.previewRenderer.render(this.previewScene, this.previewCamera);
        }
    }
}

window.Campaign = new CampaignEngine();
