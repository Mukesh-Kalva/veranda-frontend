import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import {
    COLOR_MAP,
    loadTexture,
    isPolycarbonate
} from './RoofUtils';

export const createDutchRoof = async (
    scene: THREE.Scene,
    designConfig: DesignConfig
): Promise<THREE.Group> => {
    // Store original frame dimensions
    const originalLength = designConfig?.shape?.dimensions?.length / 1000 || 2;
    const originalWidth = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
    let length = originalLength;
    let width = originalWidth;
    const baseHeight = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
    const overhangs = designConfig?.roofing?.overhangs || { front: 0, back: 0, left: 0, right: 0 };
    const wallThickness = 0.1;
    const beamHeight = 0.1;
    
    // Dutch roof parameters
    const eaveHeight = baseHeight + beamHeight;
    const ridgeHeight = baseHeight + beamHeight + (width * 0.4); // Ridge height based on width
    const roofOverhang = 0.15; // 15cm overhang
    
    // With overhang
    const halfL = length / 2 + roofOverhang;
    const halfW = width / 2 + roofOverhang;

    // Load textures
    const roofThickness = 0.05;
    const roofTexture = {
        map: await loadTexture('/textures/corrugated.png'),
        normalMap: await loadTexture('/textures/corrugated_normal.png')
    };
    roofTexture.map.center.set(0.5, 0.5);
    roofTexture.map.rotation = Math.PI / 2;
    roofTexture.normalMap.center.set(0.5, 0.5);
    roofTexture.normalMap.rotation = Math.PI / 2;
    roofTexture.map.repeat.set(20, 1);
    roofTexture.normalMap.repeat.set(20, 1);
    roofTexture.map.needsUpdate = true;
    roofTexture.normalMap.needsUpdate = true;
    
    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || '#D9D9D9';
    const isPolycarbonateMaterial = isPolycarbonate(designConfig.roofing.roofsheetType);
    
    // Determine if wireframe mode is active
    const isWireframe = designConfig.layers?.roofSheet === 'line';
    
    const roofMaterial = new THREE.MeshStandardMaterial({
        map: isWireframe ? null : roofTexture.map,
        normalMap: isWireframe ? null : roofTexture.normalMap,
        color: new THREE.Color(roofColor),
        side: THREE.DoubleSide,
        roughness: 0.3,
        metalness: 0.6,
        transparent: isPolycarbonateMaterial,
        opacity: isPolycarbonateMaterial ? 0.5 : 1,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
        wireframe: isWireframe,
    });

    // Define roof points
    // Eave corners
    const frontLeft = new THREE.Vector3(-halfL, eaveHeight, -halfW);
    const frontRight = new THREE.Vector3(halfL, eaveHeight, -halfW);
    const backLeft = new THREE.Vector3(-halfL, eaveHeight, halfW);
    const backRight = new THREE.Vector3(halfL, eaveHeight, halfW);
    
    // Ridge points (runs along width now for front-facing gable)
    const ridgeStart = new THREE.Vector3(-halfL, ridgeHeight, 0);
    const ridgeEnd = new THREE.Vector3(halfL, ridgeHeight, 0);

    // Helper function to create a simple roof face
    function createRoofFace(p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, p4?: THREE.Vector3) {
        const geometry = new THREE.BufferGeometry();
        
        if (p4) {
            // Quad
            const vertices = new Float32Array([
                p1.x, p1.y, p1.z,
                p2.x, p2.y, p2.z,
                p3.x, p3.y, p3.z,
                p4.x, p4.y, p4.z,
            ]);
            geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
            geometry.setIndex([0, 1, 2, 0, 2, 3]);
        } else {
            // Triangle
            const vertices = new Float32Array([
                p1.x, p1.y, p1.z,
                p2.x, p2.y, p2.z,
                p3.x, p3.y, p3.z,
            ]);
            geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
            geometry.setIndex([0, 1, 2]);
        }
        
        geometry.computeVertexNormals();
        return new THREE.Mesh(geometry, roofMaterial);
    }

    // Helper function to create front gable with triangular window
    function createFrontGableWithWindow() {
        const group = new THREE.Group();
        
        // Front gable triangle points (front face)
        const gableLeft = new THREE.Vector3(-halfL, eaveHeight, -halfW);
        const gableRight = new THREE.Vector3(halfL, eaveHeight, -halfW);
        const gableTop = new THREE.Vector3(0, ridgeHeight, -halfW);
        
        // Window dimensions (small triangle in center-upper area)
        const windowScale = 0.3;
        const windowWidth = length * windowScale;
        const windowHeight = (ridgeHeight - eaveHeight) * 0.4;
        
        // Window triangle points - positioned higher up
        const windowLeft = new THREE.Vector3(-windowWidth/2, eaveHeight + windowHeight * 0.8, -halfW);
        const windowRight = new THREE.Vector3(windowWidth/2, eaveHeight + windowHeight * 0.8, -halfW);
        const windowTop = new THREE.Vector3(0, eaveHeight + windowHeight * 1.4, -halfW);
        
        // Create gable parts around window (front face only)
        const gableParts = [
            // Bottom left section
            [gableLeft, new THREE.Vector3(windowLeft.x, eaveHeight, -halfW), windowLeft],
            // Bottom right section
            [new THREE.Vector3(windowRight.x, eaveHeight, -halfW), gableRight, windowRight],
            // Left side triangle
            [windowLeft, gableLeft, gableTop, windowTop],
            // Right side triangle
            [windowTop, gableTop, gableRight, windowRight],
            // Bottom center section
            [new THREE.Vector3(windowLeft.x, eaveHeight, -halfW), new THREE.Vector3(windowRight.x, eaveHeight, -halfW), windowRight, windowLeft]
        ];
        
        gableParts.forEach(part => {
            if (part.length === 4) {
                group.add(createRoofFace(part[0], part[1], part[2], part[3]));
            } else {
                group.add(createRoofFace(part[0], part[1], part[2]));
            }
        });
        
        return group;
    }

    const roofGroup = new THREE.Group();
    
    // Main roof slopes
    // Front slope (from front edge to ridge)
    roofGroup.add(createRoofFace(frontLeft, ridgeStart, ridgeEnd, frontRight));
    
    // Back slope (from ridge to back edge)
    roofGroup.add(createRoofFace(ridgeStart, backLeft, backRight, ridgeEnd));
    
    // Left gable end (triangle) - completely closed
    roofGroup.add(createRoofFace(frontLeft, backLeft, ridgeStart));
    
    // Right gable end (triangle) - completely closed
    roofGroup.add(createRoofFace(frontRight, ridgeEnd, backRight));
    
    // Back gable end (triangle) - completely closed  
    roofGroup.add(createRoofFace(backLeft, backRight, ridgeEnd));
    
    // Front gable with triangular window
    roofGroup.add(createFrontGableWithWindow());

    // Position roof group
    roofGroup.position.set(0, 0, 0);
    
    // Add to scene if enabled
    const roofSheetLayer = designConfig.layers?.roofSheet;
    if (roofSheetLayer && roofSheetLayer !== (false as any)) {
        scene.add(roofGroup);
    }
    
    return roofGroup;
};