/**
 * voxel_builder.js - Generic Voxel Mesh Rig Builder
 * 
 * Takes declarative JSON part trees and material palettes and automatically
 * builds optimized Three.js geometries, hierarchies, shadows, and limb references.
 */

class VoxelModelBuilder {
    static parseColor(c) {
        if (typeof c === 'number') return c;
        if (typeof c === 'string') {
            if (c.startsWith('#')) return parseInt(c.slice(1), 16);
            if (c.startsWith('0x')) return parseInt(c, 16);
        }
        return 0xffffff;
    }

    static createMaterials(palette = {}) {
        const mats = {};
        for (const [key, def] of Object.entries(palette)) {
            const isBasic = def.type === 'basic';
            const opts = {
                color: VoxelModelBuilder.parseColor(def.color)
            };

            if (def.roughness !== undefined) opts.roughness = def.roughness;
            if (def.metalness !== undefined) opts.metalness = def.metalness;
            if (def.emissive !== undefined) opts.emissive = VoxelModelBuilder.parseColor(def.emissive);
            if (def.emissiveIntensity !== undefined) opts.emissiveIntensity = def.emissiveIntensity;
            if (def.transparent !== undefined) opts.transparent = def.transparent;
            if (def.opacity !== undefined) opts.opacity = def.opacity;
            if (def.side !== undefined) {
                opts.side = def.side === 2 ? THREE.DoubleSide : def.side;
            }

            mats[key] = isBasic ? new THREE.MeshBasicMaterial(opts) : new THREE.MeshStandardMaterial(opts);
        }
        return mats;
    }

    static build(modelData, rig) {
        if (!modelData) return null;

        const materials = VoxelModelBuilder.createMaterials(modelData.materials || {});
        if (rig) {
            if (modelData.baseTorsoY !== undefined) rig.baseTorsoY = modelData.baseTorsoY;
            if (rig.baseTorsoY === undefined) rig.baseTorsoY = 0.95;
        }

        const buildNode = (nodeDef, parentObj) => {
            let obj;
            const pos = nodeDef.pos || [0, 0, 0];
            const rot = nodeDef.rot || [0, 0, 0];
            const type = nodeDef.type || (nodeDef.size ? 'box' : 'group');

            if (type === 'group' || (!nodeDef.size && type !== 'pointLight')) {
                obj = new THREE.Group();
            } else if (type === 'pointLight') {
                const color = VoxelModelBuilder.parseColor(nodeDef.color || '#ffffff');
                const intensity = nodeDef.intensity || 1.0;
                const distance = nodeDef.distance || 5.0;
                obj = new THREE.PointLight(color, intensity, distance);
            } else {
                let geo;
                const s = nodeDef.size;
                if (type === 'cylinder') {
                    geo = new THREE.CylinderGeometry(s[0], s[1], s[2], s[3] || 16);
                } else if (type === 'sphere') {
                    geo = new THREE.SphereGeometry(s[0], s[1] || 16, s[2] || 16);
                } else if (type === 'torus') {
                    geo = new THREE.TorusGeometry(s[0], s[1], s[2] || 8, s[3] || 24);
                } else if (type === 'ring') {
                    geo = new THREE.RingGeometry(s[0], s[1], s[2] || 32);
                } else {
                    geo = new THREE.BoxGeometry(s[0], s[1], s[2]);
                }

                const mat = materials[nodeDef.mat] || new THREE.MeshStandardMaterial({ color: 0x94a3b8 });
                obj = new THREE.Mesh(geo, mat);
                if (nodeDef.shadow) obj.castShadow = true;
                if (nodeDef.receiveShadow) obj.receiveShadow = true;
            }

            obj.position.set(pos[0], pos[1], pos[2]);
            if (rot[0] || rot[1] || rot[2]) {
                obj.rotation.set(rot[0], rot[1], rot[2]);
            }

            // Bind named limb / bone references directly to the character rig
            if (rig) {
                if (nodeDef.id) {
                    rig[nodeDef.id] = obj;
                    if (nodeDef.id === 'headGroup') rig.head = obj;
                    if (nodeDef.id === 'head') rig.headGroup = obj;
                }

                if (nodeDef.arrayId) {
                    rig[nodeDef.arrayId] = rig[nodeDef.arrayId] || [];
                    if (nodeDef.metadata) {
                        const item = { group: obj, ...nodeDef.metadata };
                        rig[nodeDef.arrayId].push(item);
                        if (nodeDef.arrayId === 'spiderLegGroups') {
                            rig.legs = rig.legs || [];
                            rig.legs.push(item);
                        }
                    } else {
                        rig[nodeDef.arrayId].push(obj);
                    }
                }
            }

            if (parentObj) {
                parentObj.add(obj);
            }

            // Recurse children
            if (nodeDef.children && Array.isArray(nodeDef.children)) {
                for (const child of nodeDef.children) {
                    buildNode(child, obj);
                }
            }

            return obj;
        };

        const rootGroup = rig ? rig.mesh : new THREE.Group();
        for (const rootPart of (modelData.parts || [])) {
            buildNode(rootPart, rootGroup);
        }

        return rootGroup;
    }
}

window.VoxelModelBuilder = VoxelModelBuilder;
