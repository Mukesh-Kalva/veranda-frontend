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
import { createGableRafters, createGableBattens } from './BeamsAndPosts';

export const createGableRoof = async (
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
    const heightFactor = 0.28672; // Lower the ridge by 71.328% total

    // Swap length and width for parallel orientation
    const isParallel = designConfig.shape.orientation === 'Parallel';
    if (isParallel) {
        width = originalLength;
        length = originalWidth;
    }

    const roofGroup = new THREE.Group();

    // Map roofing material to texture type and set thickness
    const textureType = getTextureType(designConfig.roofing.roofsheetType);
    const roofThickness = ROOF_THICKNESS[designConfig.roofing.roofsheetType as keyof typeof ROOF_THICKNESS] * MM_TO_M || 0.05;

    // Load textures directly
    const roofTexture = {
        map: await loadTexture(`/textures/${textureType}.png`),
        normalMap: await loadTexture(`/textures/${textureType}_normal.png`)
    };
    // Rotate textures by 90 degrees
    roofTexture.map.center.set(0.5, 0.5);
    roofTexture.map.rotation = Math.PI / 2;
    roofTexture.normalMap.center.set(0.5, 0.5);
    roofTexture.normalMap.rotation = Math.PI / 2;

    // Calculate gable rise, angle, and sloped length using current pitch angle
    const eaveHeight = baseHeight + beamHeight;
    const halfSpan = width / 2;
    const rawPitchAngle = designConfig?.shape?.dimensions?.pitchAngle || 10; // Default to 10 degrees for gable roof

    // Adjust only 10° and 15° pitch angles for better visual representation
    let pitchAngle = rawPitchAngle;
    if (rawPitchAngle === 10) {
        pitchAngle = 12; // Make 10° look like 6° for better visual
    } else if (rawPitchAngle === 15) {
        pitchAngle = 15; // Make 15° look like 8° for better visual
    }
    // All other angles (17, 20, 22, 22.5, 25, 30) remain unchanged

    const pitchRadians = THREE.MathUtils.degToRad(pitchAngle);
    const gableRise = halfSpan * Math.tan(pitchRadians);
    const gableAngle = pitchRadians;
    const slopedLength = halfSpan / Math.cos(pitchRadians);
    let repeatX = length / 2;
    let repeatY = slopedLength;
    roofTexture.map.repeat.set(repeatX, repeatY);
    roofTexture.normalMap.repeat.set(repeatX, repeatY);
    roofTexture.map.needsUpdate = true;
    roofTexture.normalMap.needsUpdate = true;

    // Convert color name to hex code if necessary
    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || '#D9D9D9';

    const isPolycarbonateMaterial = isPolycarbonate(designConfig.roofing.roofsheetType);

    // Determine if wireframe mode is active
    const isWireframe = designConfig.layers?.roofSheet === 'line';

    // Define materials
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
        color: new THREE.Color(roofColor),
        side: THREE.DoubleSide,
        roughness: 0.6,
        metalness: 0.0,
    });


    // Calculate ridge height
    const ridgeHeight = eaveHeight + gableRise - 0.10;

    // Panel geometry length (along ridge)
    const panelLengthFactor = isParallel ? 1.2 : 1;
    const panelGeomLength = (isParallel ? width : length) * panelLengthFactor;
    const leftPanelGeometry = new THREE.BoxGeometry(panelGeomLength, roofThickness, slopedLength, 10, 10, 10);
    leftPanelGeometry.computeVertexNormals();
    const leftPanel = new THREE.Mesh(leftPanelGeometry, roofMaterial);
    if (isParallel) {
        leftPanel.position.set(
            0,
            eaveHeight + (slopedLength / 2) * Math.sin(gableAngle) - 0.10,
            -halfSpan / 2
        );
        leftPanel.rotation.set(-gableAngle, 0, 0);
    } else {
        leftPanel.position.set(
            0,
            eaveHeight + (slopedLength / 2) * Math.sin(gableAngle) - 0.10,
            -halfSpan / 2
        );
        leftPanel.rotation.set(-gableAngle, 0, 0);
    }
    roofGroup.add(leftPanel);

    const rightPanelGeometry = new THREE.BoxGeometry(panelGeomLength, roofThickness, slopedLength, 10, 10, 10);
    rightPanelGeometry.computeVertexNormals();
    const rightPanel = new THREE.Mesh(rightPanelGeometry, roofMaterial);
    if (isParallel) {
        rightPanel.position.set(
            0,
            eaveHeight + (slopedLength / 2) * Math.sin(gableAngle)- 0.10,
            halfSpan / 2
        );
        rightPanel.rotation.set(gableAngle, 0, 0);
    } else {
        rightPanel.position.set(
            0,
            eaveHeight + (slopedLength / 2) * Math.sin(gableAngle) - 0.10,
            halfSpan / 2
        );
        rightPanel.rotation.set(gableAngle, 0, 0);
    }
    roofGroup.add(rightPanel);

    // Ridge beam
    const ridgeBeamDepth = 0.1;
    const ridgeBeamHeight = 0.1;
    const ridgeGeomLength = panelGeomLength;
    const ridgeGeometry = new THREE.BoxGeometry(
        ridgeGeomLength,
        ridgeBeamHeight,
        ridgeBeamDepth
    );
    ridgeGeometry.computeVertexNormals();
    const topRidge = new THREE.Mesh(ridgeGeometry, ridgeMaterial);
    if (isParallel) {
        topRidge.position.set(
            0,
            ridgeHeight ,
            0
        );
    } else {
        topRidge.position.set(
            0,
            ridgeHeight ,
            0
        );
    }
    roofGroup.add(topRidge);

    // Remove any existing gable beam groups to prevent duplicates
    const existingGableBeams = scene.children.filter(child => 
        child.userData && child.userData.type === 'gableBeams'
    );
    existingGableBeams.forEach(group => {
        scene.remove(group);
        // Dispose of geometries and materials to prevent memory leaks
        group.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(mat => mat.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            }
        });
    });

    // Create separate group for gable beams (controlled by beams layer)
    const gableBeamsGroup = new THREE.Group();
    gableBeamsGroup.userData = { type: 'gableBeams' }; // Mark for cleanup
    
    // Create gable rafters
    createGableRafters(
        scene,
        designConfig,
        gableBeamsGroup,
        eaveHeight,
        gableAngle,
        slopedLength,
        halfSpan,
        panelGeomLength,
        roofThickness
    );

    // Create gable battens
    createGableBattens(
        scene,
        designConfig,
        gableBeamsGroup,
        panelGeomLength,
        ridgeHeight,
        roofThickness
    );

    // Position gable beams group to align with structure
    gableBeamsGroup.position.set(0, 0, 0);
    if (designConfig.shape.orientation === 'Parallel') {
        gableBeamsGroup.rotation.y = Math.PI / 2;
    }

    // Add gable beams group to scene if beams layer is enabled
    const beamsLayer = designConfig.layers?.beamsAndPosts;
    if (beamsLayer && beamsLayer !== (false as any)) {
        scene.add(gableBeamsGroup);
    }

    // Position roof group to align with structure
    roofGroup.position.set(0, 0, 0);
    if (designConfig.shape.orientation === 'Parallel') {
        roofGroup.rotation.y = Math.PI / 2;
    }

    // Add to scene if enabled
    const roofSheetLayer = designConfig.layers?.roofSheet;
    if (roofSheetLayer && roofSheetLayer !== (false as any)) {
        scene.add(roofGroup);
    }

    return roofGroup;
};
