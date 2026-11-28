/**
 * data_loader.js - Centralized Asynchronous Data Loader for Voxel Hero Wars
 * 
 * Fetches and caches game schemas from /data/*.json:
 * - heroes.json
 * - mobs.json
 * - campaign.json
 * - tower.json
 * - city.json
 * - progression.json
 */

class DataLoader {
    static isLoaded = false;
    static cache = {
        heroes: {},
        mobs: {},
        campaign: { chapters: [] },
        tower: { relicPool: [], vaultShop: [], floors: [] },
        city: { landmarks: {}, treeLocations: [], streetlightLocations: [] },
        progression: { inventory: {}, starRequirements: {}, rankTiers: [] }
    };

    static async loadAll() {
        if (DataLoader.isLoaded) return window.GameData;

        try {
            const files = ['heroes', 'mobs', 'campaign', 'tower', 'city', 'progression'];
            const fetches = files.map(name =>
                fetch(`data/${name}.json`)
                    .then(res => {
                        if (!res.ok) throw new Error(`HTTP ${res.status} loading data/${name}.json`);
                        return res.json();
                    })
                    .then(data => ({ name, data }))
            );

            const results = await Promise.all(fetches);
            results.forEach(({ name, data }) => {
                DataLoader.cache[name] = data;
            });

            DataLoader.isLoaded = true;
            window.GameData = DataLoader.cache;
            console.log("📦 [DataLoader] All game data loaded successfully from /data/*.json");
            return window.GameData;
        } catch (err) {
            console.error("❌ [DataLoader] Error loading game data:", err);
            window.GameData = DataLoader.cache;
            return DataLoader.cache;
        }
    }

    static getHero(key) {
        return (window.GameData && window.GameData.heroes && window.GameData.heroes[key]) || null;
    }

    static getMob(key) {
        return (window.GameData && window.GameData.mobs && window.GameData.mobs[key]) || null;
    }

    static getCampaign() {
        return (window.GameData && window.GameData.campaign) || DataLoader.cache.campaign;
    }

    static getTower() {
        return (window.GameData && window.GameData.tower) || DataLoader.cache.tower;
    }

    static getCity() {
        return (window.GameData && window.GameData.city) || DataLoader.cache.city;
    }

    static getProgression() {
        return (window.GameData && window.GameData.progression) || DataLoader.cache.progression;
    }
}

// Global exposure
window.DataLoader = DataLoader;
window.GameData = DataLoader.cache;
