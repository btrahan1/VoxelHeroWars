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
        let svgHtml = `<svg class="campaign-path-svg" viewBox="0 0 100 100" preserveAspectRatio="none">`;
        let pathD = "";
        chapter.stages.forEach((st, idx) => {
            if (idx === 0) pathD += `M ${st.mapPos.x} ${st.mapPos.y}`;
            else pathD += ` L ${st.mapPos.x} ${st.mapPos.y}`;
        });
        svgHtml += `<path class="campaign-trail-bg" d="${pathD}" />`;
        svgHtml += `<path class="campaign-trail-active" d="${pathD}" />`;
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
            if (stage.type === "elite") icon = "💀";
            else if (stage.type === "miniboss") icon = "🛡️";
            else if (stage.type === "boss") icon = "👑";

            // Stars representation
            let starsHtml = "";
            if (stage.status === "cleared") {
                const s3 = stage.stars >= 3 ? "⭐" : "☆";
                const s2 = stage.stars >= 2 ? "⭐" : "☆";
                const s1 = stage.stars >= 1 ? "⭐" : "☆";
                starsHtml = `<div class="node-stars">${s1}${s2}${s3}</div>`;
            } else if (stage.status === "unlocked") {
                starsHtml = `<div class="node-pulse-ring"></div><div class="node-badge-new">NEXT</div>`;
            } else {
                starsHtml = `<div class="node-lock-badge">🔒</div>`;
            }

            nodeEl.innerHTML = `
                <div class="node-icon-core">${icon}</div>
                ${starsHtml}
                <div class="node-label">${stage.id}</div>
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
                <div class="milestone-star">${m.stars} ⭐</div>
                <div class="milestone-reward">${m.rewards}</div>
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
            stage.enemies.forEach(e => {
                const mobDef = window.VoxelMobs.getAllMobDefs().find(m => m.id === e.id);
                const badge = document.createElement("div");
                badge.className = "mob-preview-badge";
                badge.innerHTML = `
                    <span class="mob-tier-dot tier-${mobDef ? mobDef.tier : 'minion'}"></span>
                    <span class="mob-name">${e.name} <small>Lv.${e.level} x${e.count}</small></span>
                `;
                badge.addEventListener("click", () => {
                    this.loadMobIntoPreview(e.id);
                });
                enemiesContainer.appendChild(badge);
            });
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

        const width = canvas.clientWidth || 240;
        const height = canvas.clientHeight || 180;

        this.previewScene = new THREE.Scene();
        this.previewCamera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
        this.previewCamera.position.set(0, 1.3, 3.8);

        this.previewRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        this.previewRenderer.setSize(width, height);
        this.previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Lighting
        const ambLight = new THREE.AmbientLight(0xffffff, 0.9);
        this.previewScene.add(ambLight);

        const dirLight = new THREE.DirectionalLight(0xffedd5, 1.5);
        dirLight.position.set(3, 5, 4);
        this.previewScene.add(dirLight);

        const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
        fillLight.position.set(-3, -1, -2);
        this.previewScene.add(fillLight);

        // Pedestal
        const pedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.2, 24), pedMat);
        ped.position.y = -0.1;
        this.previewScene.add(ped);

        this.previewRunning = true;
        this.animatePreview();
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
