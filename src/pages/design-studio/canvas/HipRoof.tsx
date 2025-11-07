import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import {
    MM_TO_M,
    ROOF_THICKNESS,
    COLOR_MAP,
    loadTexture,
    getTextureType,
    isPolycarbonate
} from './RoofUtils';

// Create Parallel Hip Roof - 90-degree rotated version with swapped dimensions
const createParallelHipRoof = async (
    scene: THREE.Scene,
    designConfig: DesignConfig
): Promise<THREE.Group> => {
    // For parallel orientation, swap the dimensions
    const originalLength = designConfig?.shape?.dimensions?.length * MM_TO_M || 2;
    const originalWidth = designConfig?.shape?.dimensions?.width * MM_TO_M || 1.5;
    let length = originalLength;
    let width = originalWidth;  // Swapped
    const baseHeight = designConfig?.shape?.dimensions?.height * MM_TO_M || 0.8;
    const overhangs = designConfig?.roofing?.overhangs || { front: 0, back: 0, left: 0, right: 0 };
    const wallThickness = 0.1;
    const beamHeight = 0.1;

    console.log('Creating Parallel Hip Roof with swapped dimensions:');
    console.log('Original length:', originalLength, '-> Parallel length:', length);
    console.log('Original width:', originalWidth, '-> Parallel width:', width);

    // Use pitch angle from design config
    const rawPitchAngle = designConfig?.shape?.dimensions?.pitchAngle || 22.6;
    let pitchAngle = rawPitchAngle;
    if (rawPitchAngle === 10) {
        pitchAngle = 17;
    } else if (rawPitchAngle === 15) {
        pitchAngle = 19;
    } else if (rawPitchAngle === 17) {
        pitchAngle = 22;
    }
    pitchAngle = Math.max(5, Math.min(45, pitchAngle));
    const pitchRadians = THREE.MathUtils.degToRad(pitchAngle);

    console.log('Parallel HipRoof - Pitch Angle:', pitchAngle, 'degrees');

    // For parallel orientation, ridge runs along the swapped width (which is now the length)
    const ridgeAxis = 'width'; // Ridge runs along width (Z-axis) for parallel
    const ridgeLength = length * 0.5; // Use the swapped length for ridge length

    console.log('Parallel HipRoof - Ridge axis:', ridgeAxis, 'Ridge length:', ridgeLength);

    // Calculate ridge height
    const beamHeightOffset = -0.09;
    const eaveHeight = baseHeight + beamHeightOffset;
    const halfSpan = Math.min(length, width) / 2;
    const ridgeHeight = eaveHeight + (halfSpan * Math.tan(pitchRadians));

    console.log('Parallel HipRoof - Eave height:', eaveHeight, 'Ridge height:', ridgeHeight);

    // Load textures and create materials for parallel hip roof
    const textureType = getTextureType(designConfig.roofing.roofsheetType);
    const roofThickness = ROOF_THICKNESS[designConfig.roofing.roofsheetType as keyof typeof ROOF_THICKNESS] * MM_TO_M || 0.05;
    const roofTexture = {
        map: await loadTexture(`/textures/${textureType}.png`),
        normalMap: await loadTexture(`/textures/${textureType}_normal.png`)
    };

    // Enhanced texture setup for parallel hip roof
    roofTexture.map.center.set(0.5, 0.5);
    roofTexture.map.rotation = 0; // No rotation for parallel orientation
    roofTexture.normalMap.center.set(0.5, 0.5);
    roofTexture.normalMap.rotation = 0;

    // Better texture scaling for parallel mode - higher resolution for better quality
    const textureScaleX = Math.max(length, width) * 2.0; // Increased resolution along ridge direction
    const textureScaleY = Math.min(length, width) * 2.5; // Increased resolution perpendicular to ridge
    roofTexture.map.repeat.set(textureScaleX, textureScaleY);
    roofTexture.normalMap.repeat.set(textureScaleX, textureScaleY);
    roofTexture.map.wrapS = THREE.RepeatWrapping;
    roofTexture.map.wrapT = THREE.RepeatWrapping;
    roofTexture.normalMap.wrapS = THREE.RepeatWrapping;
    roofTexture.normalMap.wrapT = THREE.RepeatWrapping;
    roofTexture.map.needsUpdate = true;
    roofTexture.normalMap.needsUpdate = true;

    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || '#D9D9D9';
    const isPolycarbonateMaterial = isPolycarbonate(designConfig.roofing.roofsheetType);
    const isWireframe = designConfig.layers?.roofSheet === 'line';

    // Create materials with normal colors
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

    const ridgeMaterial = new THREE.MeshStandardMaterial({
        map: isWireframe ? null : roofTexture.map,
        normalMap: isWireframe ? null : roofTexture.normalMap,
        color: new THREE.Color(roofColor),
        side: THREE.DoubleSide,
        roughness: 0.6,
        metalness: 0.0,
        wireframe: isWireframe,
    });

    // Calculate corners for parallel hip roof (with swapped dimensions)
    const postXBack = -length / 2.085 - wallThickness / 2;
    const postXFront = length / 2 - wallThickness / 2;
    const postZLeft = -width / 2.035;
    const postZRight = width / 2.035;

    const corners = [
        new THREE.Vector3(postXFront + 0.05, eaveHeight +0.06, postZLeft - 0.05),  // front-left
        new THREE.Vector3(postXFront + 0.05, eaveHeight + 0.06, postZRight + 0.05), // front-right
        new THREE.Vector3(postXBack - 0.05, eaveHeight + 0.06, postZRight +0.05),  // back-right
        new THREE.Vector3(postXBack - 0.05, eaveHeight + 0.06, postZLeft - 0.05),   // back-left
    ];

    // For parallel orientation, ridge runs along width (Z-axis)
    const parallelCenterX = (postXBack + postXFront) / 2;
    const ridgeA = new THREE.Vector3(parallelCenterX, ridgeHeight, -ridgeLength / 2);
    const ridgeB = new THREE.Vector3(parallelCenterX, ridgeHeight, ridgeLength / 2);

    console.log('Parallel HipRoof - Ridge points:', ridgeA, ridgeB);

    // Enhanced roof face creation function for parallel hip roof
    function createRoofFace(
        p1: THREE.Vector3,
        p2: THREE.Vector3,
        p3: THREE.Vector3,
        p4?: THREE.Vector3
    ) {
        let geometry, mesh;

        if (p4) {
            // Trapezoid (quad) - main roof slopes
            geometry = new THREE.BufferGeometry();
            const vertices = new Float32Array([
                p1.x, p1.y, p1.z,
                p2.x, p2.y, p2.z,
                p3.x, p3.y, p3.z,
                p4.x, p4.y, p4.z,
            ]);

            // Improved UV mapping for trapezoid faces - prevent diagonal artifacts
            const uvs = new Float32Array([
                0, 0,    // bottom-left
                1, 0,    // bottom-right
                1, 1,    // top-right
                0, 1,    // top-left
            ]);

            geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
            geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
            geometry.setIndex([0, 1, 2, 0, 2, 3]);
            geometry.computeVertexNormals();
            geometry.computeBoundingBox();

        } else {
            // Triangle - hip sections
            geometry = new THREE.BufferGeometry();
            const vertices = new Float32Array([
                p1.x, p1.y, p1.z,
                p2.x, p2.y, p2.z,
                p3.x, p3.y, p3.z,
            ]);

            // Enhanced UV mapping for triangular hip sections
            const uvs = new Float32Array([
                0, 0,    // bottom-left
                1, 0,    // bottom-right
                0.5, 1,  // top-center
            ]);

            geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
            geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
            geometry.setIndex([0, 1, 2]);
            geometry.computeVertexNormals();
            geometry.computeBoundingBox();
        }

        mesh = new THREE.Mesh(geometry, roofMaterial);
        return mesh;
    }

    const roofGroup = new THREE.Group();

    // Create parallel hip roof faces (ridge along width/Z-axis)
    console.log('Creating parallel hip roof faces...');

        // Front face (triangle) - hip section
        roofGroup.add(createRoofFace(corners[0], corners[1], ridgeA));
        // Right face (trapezoid) - main slope
        roofGroup.add(createRoofFace(corners[1], corners[2], ridgeB, ridgeA));
        // Back face (triangle) - hip section
        roofGroup.add(createRoofFace(corners[2], corners[3], ridgeB));
        // Left face (trapezoid) - main slope
        roofGroup.add(createRoofFace(corners[3], corners[0], ridgeA, ridgeB));

    // Add ridge cap for parallel orientation (ridge along width/Z-axis)
    console.log('Adding ridge cap for parallel orientation...');
    const ridgeCapGeometry = new THREE.BoxGeometry(0.04, 0.04, ridgeLength);
    const ridgeCap = new THREE.Mesh(ridgeCapGeometry, ridgeMaterial);
    ridgeCap.position.set(parallelCenterX, ridgeHeight - 0.02, 0);
    roofGroup.add(ridgeCap);

    // Position roof group
    roofGroup.position.set(0, 0, 0);

    // Add to scene if enabled
    const roofSheetLayer = designConfig.layers?.roofSheet;
    if (roofSheetLayer && roofSheetLayer !== (false as any)) {
        scene.add(roofGroup);
    }

    console.log('Parallel Hip Roof created successfully!');
    return roofGroup;
};

// Main function that creates the appropriate hip roof based on orientation
export const createHipRoof = async (
    scene: THREE.Scene,
    designConfig: DesignConfig
): Promise<THREE.Group> => {
    const isParallel = designConfig.shape.orientation === 'Parallel';

    console.log('=== HIP ROOF CREATION ===');
    console.log('Orientation:', designConfig.shape.orientation);
    console.log('Is Parallel:', isParallel);

    if (isParallel) {
        console.log('Creating Parallel Hip Roof...');
        return await createParallelHipRoof(scene, designConfig);
    } else {
        console.log('Creating Projection Hip Roof...');
        return await createProjectionHipRoof(scene, designConfig);
    }
};

// Create Projection Hip Roof - original implementation
const createProjectionHipRoof = async (
    scene: THREE.Scene,
    designConfig: DesignConfig
): Promise<THREE.Group> => {
    // Store original frame dimensions from design config
    const originalLength = designConfig?.shape?.dimensions?.length * MM_TO_M || 2;
    const originalWidth = designConfig?.shape?.dimensions?.width * MM_TO_M || 1.5;
    const length = originalLength;
    const width = originalWidth;
    const baseHeight = designConfig?.shape?.dimensions?.height * MM_TO_M || 0.8;
    const overhangs = designConfig?.roofing?.overhangs || { front: 0, back: 0, left: 0, right: 0 };
    const wallThickness = 0.1;
    const beamHeight = 0.1;

    console.log('Creating Projection Hip Roof with original dimensions:');
    console.log('Length:', length, 'Width:', width);

    // Use pitch angle from design config
    const rawPitchAngle = designConfig?.shape?.dimensions?.pitchAngle || 22.6;
    let pitchAngle = rawPitchAngle;
    if (rawPitchAngle === 10) {
        pitchAngle = 17;
    } else if (rawPitchAngle === 15) {
        pitchAngle = 19;
    } else if (rawPitchAngle === 17) {
        pitchAngle = 22;
    }
    pitchAngle = Math.max(5, Math.min(45, pitchAngle));
    const pitchRadians = THREE.MathUtils.degToRad(pitchAngle);

    console.log('Projection HipRoof - Pitch Angle:', pitchAngle, 'degrees');

    // For projection orientation, ridge runs along length (X-axis)
    const ridgeAxis = 'length';
    const ridgeLength = width * 0.5;

    console.log('Projection HipRoof - Ridge axis:', ridgeAxis, 'Ridge length:', ridgeLength);

    // Calculate ridge height
    const beamHeightOffset = -0.09;
    const eaveHeight = baseHeight + beamHeightOffset;
    const halfSpan = Math.min(length, width) / 2;
    const ridgeHeight = eaveHeight + (halfSpan * Math.tan(pitchRadians));

    console.log('Projection HipRoof - Eave height:', eaveHeight, 'Ridge height:', ridgeHeight);

    // Load textures and create materials
    const textureType = getTextureType(designConfig.roofing.roofsheetType);
    const roofThickness = ROOF_THICKNESS[designConfig.roofing.roofsheetType as keyof typeof ROOF_THICKNESS] * MM_TO_M || 0.05;
    const roofTexture = {
        map: await loadTexture(`/textures/${textureType}.png`),
        normalMap: await loadTexture(`/textures/${textureType}_normal.png`)
    };

    // Enhanced texture setup for projection hip roof
    roofTexture.map.center.set(0.5, 0.5);
    roofTexture.map.rotation = 0; // No rotation for proper projection mapping
    roofTexture.normalMap.center.set(0.5, 0.5);
    roofTexture.normalMap.rotation = 0;

    // Better texture scaling for projection mode - higher resolution for better quality
    const textureScaleX = Math.max(length, width) * 2.0; // Increased resolution along the ridge direction
    const textureScaleY = Math.min(length, width) * 2.5; // Increased resolution perpendicular to ridge
    roofTexture.map.repeat.set(textureScaleX, textureScaleY);
    roofTexture.normalMap.repeat.set(textureScaleX, textureScaleY);
    roofTexture.map.wrapS = THREE.RepeatWrapping;
    roofTexture.map.wrapT = THREE.RepeatWrapping;
    roofTexture.normalMap.wrapS = THREE.RepeatWrapping;
    roofTexture.normalMap.wrapT = THREE.RepeatWrapping;
    roofTexture.map.needsUpdate = true;
    roofTexture.normalMap.needsUpdate = true;

    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || '#D9D9D9';
    const isPolycarbonateMaterial = isPolycarbonate(designConfig.roofing.roofsheetType);
    const isWireframe = designConfig.layers?.roofSheet === 'line';

    // Create materials for projection orientation
    const roofMaterial = new THREE.MeshStandardMaterial({
        map: isWireframe ? null : roofTexture.map,
        normalMap: isWireframe ? null : roofTexture.normalMap,
        color: new THREE.Color(roofColor), // Normal color for projection
        side: THREE.DoubleSide,
        roughness: 0.3,
        metalness: 0.6,
        transparent: isPolycarbonateMaterial,
        opacity: isPolycarbonateMaterial ? 0.5 : 1,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
        wireframe: isWireframe,
    });

    const ridgeMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(roofColor), // Normal color for projection
        side: THREE.DoubleSide,
        roughness: 0.6,
        metalness: 0.0,
    });

    // Calculate corners for projection hip roof
    const postXBack = -length / 2.085 - wallThickness / 2;
    const postXFront = length / 2 - wallThickness / 2;
    const postZLeft = -width / 2.035;
    const postZRight = width / 2.035;

    const corners = [
        new THREE.Vector3(postXFront + 0.05, eaveHeight + 0.06, postZLeft - 0.05),  // front-left
        new THREE.Vector3(postXFront + 0.05, eaveHeight + 0.06, postZRight + 0.05), // front-right
        new THREE.Vector3(postXBack - 0.05, eaveHeight + 0.06, postZRight + 0.05),  // back-right
        new THREE.Vector3(postXBack - 0.05, eaveHeight +0.06, postZLeft - 0.05),   // back-left
    ];

    // For projection orientation, ridge runs along length (X-axis)
    const centerZ = (postZLeft + postZRight) / 2;
    const ridgeA = new THREE.Vector3(-ridgeLength / 2, ridgeHeight, centerZ);
    const ridgeB = new THREE.Vector3(ridgeLength / 2, ridgeHeight, centerZ);

    console.log('Projection HipRoof - Ridge points:', ridgeA, ridgeB);

    // Enhanced roof face creation function for projection hip roof
    function createRoofFace(
        p1: THREE.Vector3,
        p2: THREE.Vector3,
        p3: THREE.Vector3,
        p4?: THREE.Vector3
    ) {
        let geometry, mesh;

        if (p4) {
            // Trapezoid (quad) - main roof slopes
            geometry = new THREE.BufferGeometry();
            const vertices = new Float32Array([
                p1.x, p1.y, p1.z,
                p2.x, p2.y, p2.z,
                p3.x, p3.y, p3.z,
                p4.x, p4.y, p4.z,
            ]);

            // Improved UV mapping for trapezoid faces - prevent diagonal artifacts
            const uvs = new Float32Array([
                0, 0,    // bottom-left
                1, 0,    // bottom-right
                1, 1,    // top-right
                0, 1,    // top-left
            ]);

            geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
            geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
            geometry.setIndex([0, 1, 2, 0, 2, 3]);
            geometry.computeVertexNormals();
            geometry.computeBoundingBox();

        } else {
            // Triangle - hip sections
            geometry = new THREE.BufferGeometry();
            const vertices = new Float32Array([
                p1.x, p1.y, p1.z,
                p2.x, p2.y, p2.z,
                p3.x, p3.y, p3.z,
            ]);

            // Enhanced UV mapping for triangular hip sections
            const uvs = new Float32Array([
                0, 0,    // bottom-left
                1, 0,    // bottom-right
                0.5, 1,  // top-center
            ]);

            geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
            geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
            geometry.setIndex([0, 1, 2]);
            geometry.computeVertexNormals();
            geometry.computeBoundingBox();
        }

        mesh = new THREE.Mesh(geometry, roofMaterial);
        return mesh;
    }

    const roofGroup = new THREE.Group();

    // Create projection hip roof faces (ridge along length/X-axis)
    console.log('Creating projection hip roof faces...');

    // Front face (trapezoid) - main slope
    roofGroup.add(createRoofFace(corners[0], corners[1], ridgeB, ridgeA));
    // Right face (triangle) - hip section
    roofGroup.add(createRoofFace(corners[1], corners[2], ridgeB));
    // Back face (trapezoid) - main slope
    roofGroup.add(createRoofFace(corners[2], corners[3], ridgeA, ridgeB));
    // Left face (triangle) - hip section
    roofGroup.add(createRoofFace(corners[3], corners[0], ridgeA));

    // Add ridge cap for projection orientation (ridge along length/X-axis)
    console.log('Adding ridge cap for projection orientation...');
    const ridgeCapGeometry = new THREE.BoxGeometry(ridgeLength, 0.03, 0.04);
    const ridgeCap = new THREE.Mesh(ridgeCapGeometry, ridgeMaterial);
    ridgeCap.position.set(0, ridgeHeight - 0.01, centerZ);
    roofGroup.add(ridgeCap);

    // Position roof group
    roofGroup.position.set(0, 0, 0);

    // Add to scene if enabled
    const roofSheetLayer = designConfig.layers?.roofSheet;
    if (roofSheetLayer && roofSheetLayer !== (false as any)) {
        scene.add(roofGroup);
    }

    console.log('Projection Hip Roof created successfully!');
    return roofGroup;
};