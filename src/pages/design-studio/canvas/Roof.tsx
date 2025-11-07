import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import { createGableRoof } from './GableRoof';
import { createHipRoof } from './HipRoof';
import { createDutchRoof } from './DutchRoof';
import {
    getSkylightWidth,
    createSkylightMaterial,
    shouldSplitPanel,
    calculateSplitPanels
} from './SkylightUtils';
import { getTextureType } from './RoofUtils';

// Conversion factor: mm to meters
const MM_TO_M = 0.001;

// Roof sheet widths in mm
const ROOF_SHEET_WIDTHS = {
    'Ribbed Insulated Roofing 50MM': 1000,
    'Ribbed Insulated Roofing 75MM': 1000,
    'Ribbed Insulated Roofing 100MM': 1000,
    'Ribbed Insulated Roofing 125MM': 1000,
    'Ribbed Insulated Roofing 150MM': 1000,
    'Corrugated Insulated Roofing 50MM': 1000,
    'Corrugated Insulated Roofing 75MM': 1000,
    'Corrugated Insulated Roofing 100MM': 1000,
    'Corrugated Insulated Roofing 125MM': 1000,
    'Corrugated Insulated Roofing 150MM': 1000,
    'V-Line 0.42': 331,
    'V-Line 0.48': 331,
    'Corrugated Colorbond 0.42': 762,
    'Corrugated Colorbond 0.48': 762,
    'Corrugated Polycarbonate': 762,
    'Trimdek Polycarbonate': 7062,
};

// Texture repeat sizes in meters
const REPEAT_SIZES = {
    Concrete: 240 * MM_TO_M,
    Timber: 685.8 * MM_TO_M,
    FloorWood: 400 * MM_TO_M,
    Paving: 160 * MM_TO_M,
    Sandstone: 380 * MM_TO_M,
    Stone: 480 * MM_TO_M,
    Rendered: 180 * MM_TO_M,
    RedBrick: { length: 200 * MM_TO_M, width: 150 * MM_TO_M },
    RoofSheet: 375 * MM_TO_M,
    RoofTile: { length: 762 * MM_TO_M, width: 541.73 * MM_TO_M },
    Blank: 1000 * MM_TO_M,
    Ribbed: 9960 * MM_TO_M,
    Corrugated: 5560 * MM_TO_M,
    VLine: 9500 * MM_TO_M,
    Trimdek: 3900 * MM_TO_M,
};

// Color name to hex code mapping
const COLOR_MAP = {
    'Bright White / Thredbo White': '#ffffff',
    'Off White / Surf Mist': '#e3e3d8',
    'Smooth Cream / Classic Cream': '#e8ddbc',
    'Merino / Paperbark': '#c9c0a7',
    'Birch / Dune': '#b0ada3',
    'Gull Grey / Shale Grey': '#4a4945',
    'Armour Grey / Windspray': '#989d8b',
    'Jasmin / Jasper': '#6a6255',
    'Wallaroo / Wallaby': '#7d7d78',
    'Basal / Basalt': '#6dd670',
    'Slate Grey / Woodland Grey': '#4d4e48',
    'Monolith / Monument': '#333334',
    'Ebony / Night Sky': '#030000',
    'Iron Grey / Ironstone': '#3e44b',
    'Mountain Blue / Deep Ocean': '#394052',
    'Caulfield Green / Cottage Green': '#364c3e',
    'Mist Green / Pale Eucalypt': '#7d856d',
    'Heritage Red / Manor Red': '#582115',
    'UNDECIDED': '#FFFFFF',
};

// Roof thickness mapping based on material
const ROOF_THICKNESS = {
    'Ribbed Insulated Roofing 50MM': 78,
    'Ribbed Insulated Roofing 75MM': 103,
    'Ribbed Insulated Roofing 100MM': 128,
    'Ribbed Insulated Roofing 125MM': 153,
    'Ribbed Insulated Roofing 150MM': 178,
    'Corrugated Insulated Roofing 50MM': 66,
    'Corrugated Insulated Roofing 75MM': 91,
    'Corrugated Insulated Roofing 100MM': 116,
    'Corrugated Insulated Roofing 125MM': 141,
    'Corrugated Insulated Roofing 150MM': 166,
    'V-Line 0.42': 60,
    'V-Line 0.48': 60,
    'Corrugated Colorbond 0.42': 16,
    'Corrugated Colorbond 0.48': 16,
    'Trimdek 0.42': 29,
    'Trimdek 0.48': 29,
    'Corrugated Polycarbonate': 16,
    'Trimdek Polycarbonate': 29,
};

const loadTexture = (path: string): Promise<THREE.Texture> => {
    return new Promise((resolve) => {
        new THREE.TextureLoader().load(
            path,
            (texture) => {
                texture.wrapS = THREE.RepeatWrapping;
                texture.wrapT = THREE.RepeatWrapping;
                texture.minFilter = THREE.LinearMipmapLinearFilter;
                texture.magFilter = THREE.LinearFilter;
                texture.anisotropy = 4;
                texture.needsUpdate = true;
                resolve(texture);
            },
            undefined,
            (error) => {
                console.warn(`Texture not found: ${path}. Using fallback.`);
                const canvas = document.createElement('canvas');
                canvas.width = 512;
                canvas.height = 512;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = '#cccccc';
                    ctx.fillRect(0, 0, 512, 512);
                }
                const fallbackTexture = new THREE.CanvasTexture(canvas);
                fallbackTexture.wrapS = THREE.RepeatWrapping;
                fallbackTexture.wrapT = THREE.RepeatWrapping;
                fallbackTexture.minFilter = THREE.LinearMipmapLinearFilter;
                fallbackTexture.magFilter = THREE.LinearFilter;
                fallbackTexture.anisotropy = 4;
                fallbackTexture.needsUpdate = true;
                resolve(fallbackTexture);
            }
        );
    });
};

// Function to calculate which panels are affected by a corner cut
const getAffectedPanels = (
    cutoutLength: number,
    cutoutDepth: number,
    panelWidth: number,
    totalPanels: number,
    corner: string
): number[] => {
    const cutoutLengthM = cutoutLength * MM_TO_M;
    const cutoutDepthM = cutoutDepth * MM_TO_M;

    const panelsAffectedByLength = Math.ceil(cutoutLengthM / panelWidth);
    const panelsAffectedByDepth = Math.ceil(cutoutDepthM / panelWidth);
    const maxAffectedPanels = Math.max(panelsAffectedByLength, panelsAffectedByDepth);

    const affectedPanels: number[] = [];

    if (corner === 'backLeft' || corner === 'backRight') {
        for (let i = 0; i < Math.min(maxAffectedPanels, totalPanels); i++) {
            affectedPanels.push(i);
        }
    } else if (corner === 'frontLeft' || corner === 'frontRight') {
        for (let i = Math.max(0, totalPanels - maxAffectedPanels); i < totalPanels; i++) {
            affectedPanels.push(i);
        }
    }

    return affectedPanels;
};

// Function to calculate cut amount for a specific panel
const calculatePanelCut = (
    panelIndex: number,
    totalPanels: number,
    panelWidth: number,
    cutoutLength: number,
    cutoutDepth: number,
    corner: string
): { lengthCut: number; depthCut: number } => {
    const cutoutLengthM = cutoutLength * MM_TO_M;
    const cutoutDepthM = cutoutDepth * MM_TO_M;

    let lengthCut = 0;
    let depthCut = 0;

    if (corner === 'backLeft') {
        const panelStartX = panelIndex * panelWidth;
        if (panelStartX < cutoutLengthM) {
            lengthCut = Math.min(panelWidth, cutoutLengthM - panelStartX);
        }
        if (panelStartX < cutoutDepthM) {
            depthCut = Math.min(panelWidth, cutoutDepthM - panelStartX);
        }
    } else if (corner === 'backRight') {
        const panelStartX = panelIndex * panelWidth;
        if (panelStartX < cutoutLengthM) {
            lengthCut = Math.min(panelWidth, cutoutLengthM - panelStartX);
        }
        if (panelStartX < cutoutDepthM) {
            depthCut = Math.min(panelWidth, cutoutDepthM - panelStartX);
        }
    } else if (corner === 'frontLeft') {
        const panelStartX = (totalPanels - 1 - panelIndex) * panelWidth;
        if (panelStartX < cutoutLengthM) {
            lengthCut = Math.min(panelWidth, cutoutLengthM - panelStartX);
        }
        if (panelStartX < cutoutDepthM) {
            depthCut = Math.min(panelWidth, cutoutDepthM - panelStartX);
        }
    } else if (corner === 'frontRight') {
        const panelStartX = (totalPanels - 1 - panelIndex) * panelWidth;
        if (panelStartX < cutoutLengthM) {
            lengthCut = Math.min(panelWidth, cutoutLengthM - panelStartX);
        }
        if (panelStartX < cutoutDepthM) {
            depthCut = Math.min(panelWidth, cutoutDepthM - panelStartX);
        }
    }

    return { lengthCut, depthCut };
};

// Create a single roof panel with angled corner cuts
const createRoofPanel = (
    panelWidth: number,
    panelLength: number,
    roofThickness: number,
    material: THREE.Material,
    panelIndex: number,
    totalPanels: number,
    cutouts?: any
): THREE.Mesh => {
    const cornerCuts: { corner: string; lengthCut: number; depthCut: number; type: string }[] = [];

    if (cutouts) {
        const corners = ['backLeft', 'backRight', 'frontLeft', 'frontRight'] as const;

        corners.forEach(corner => {
            const cutout = cutouts[corner];
            if (cutout && (cutout.type === 'Angle' || cutout.type === 'Step' || cutout.type === 'Corner Bay')) {
                const affectedPanels = getAffectedPanels(
                    cutout.length,
                    cutout.depth,
                    panelWidth,
                    totalPanels,
                    corner
                );

                if (affectedPanels.includes(panelIndex)) {
                    const { lengthCut, depthCut } = calculatePanelCut(
                        panelIndex,
                        totalPanels,
                        panelWidth,
                        cutout.length,
                        cutout.depth,
                        corner
                    );

                    if (lengthCut > 0 || depthCut > 0) {
                        cornerCuts.push({ corner, lengthCut, depthCut, type: cutout.type });
                    }
                }
            }
        });
    }

    let geometry: THREE.BufferGeometry;

    if (cornerCuts.length > 0) {
        const hasStepCuts = cornerCuts.some(cut => cut.type === 'Step');
        const hasCornerBayCuts = cornerCuts.some(cut => cut.type === 'Corner Bay');

        if (hasStepCuts || hasCornerBayCuts) {
            geometry = createStepCutGeometry(
                panelLength,
                panelWidth,
                roofThickness,
                cornerCuts
            );
        } else {
            geometry = createCornerCutGeometry(
                panelLength,
                panelWidth,
                roofThickness,
                cornerCuts
            );
        }
    } else {
        geometry = new THREE.BoxGeometry(panelLength, roofThickness, panelWidth, 10, 10, 10);
    }

    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);

    (mesh as any).isRoofPanel = true;
    (mesh as any).panelIndex = panelIndex;
    (mesh as any).totalPanels = totalPanels;
    (mesh as any).hasCornerCuts = cornerCuts.length > 0;
    (mesh as any).cornerCuts = cornerCuts;

    return mesh;
};

// Create geometry with corner cuts (angle and step)
const createCornerCutGeometry = (
    panelLength: number,
    panelWidth: number,
    roofThickness: number,
    cornerCuts: { corner: string; lengthCut: number; depthCut: number; type: string }[]
): THREE.BufferGeometry => {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    const halfLength = panelLength / 2;
    const halfWidth = panelWidth / 2;

    let baseCorners = [
        new THREE.Vector3(-halfLength, 0, -halfWidth),
        new THREE.Vector3(halfLength, 0, -halfWidth),
        new THREE.Vector3(halfLength, 0, halfWidth),
        new THREE.Vector3(-halfLength, 0, halfWidth),
    ];

    cornerCuts.forEach(cut => {
        const { corner, lengthCut, depthCut, type } = cut;

        if (type === 'Angle') {
            if (corner === 'backLeft') {
                baseCorners[0].x = -halfLength + lengthCut;
            } else if (corner === 'backRight') {
                baseCorners[1].x = halfLength - lengthCut;
            } else if (corner === 'frontRight') {
                baseCorners[2].x = halfLength - lengthCut;
            } else if (corner === 'frontLeft') {
                baseCorners[3].x = -halfLength + lengthCut;
            }
        }
    });

    const hasStepCuts = cornerCuts.some(cut => cut.type === 'Step');

    if (hasStepCuts) {
        return createStepCutGeometry(panelLength, panelWidth, roofThickness, cornerCuts);
    } else {
        const topCorners = baseCorners.map(corner =>
            new THREE.Vector3(corner.x, corner.y + roofThickness, corner.z)
        );

        const topStartIndex = 0;
        topCorners.forEach(corner => {
            vertices.push(corner.x, corner.y, corner.z);
            uvs.push((corner.x + halfLength) / panelLength, (corner.z + halfWidth) / panelWidth);
        });

        const bottomStartIndex = 4;
        baseCorners.forEach(corner => {
            vertices.push(corner.x, corner.y, corner.z);
            uvs.push((corner.x + halfLength) / panelLength, (corner.z + halfWidth) / panelWidth);
        });

        const sideStartIndex = 8;
        for (let i = 0; i < 4; i++) {
            const nextI = (i + 1) % 4;

            vertices.push(
                topCorners[i].x, topCorners[i].y, topCorners[i].z,
                topCorners[nextI].x, topCorners[nextI].y, topCorners[nextI].z,
                baseCorners[nextI].x, baseCorners[nextI].y, baseCorners[nextI].z,
                baseCorners[i].x, baseCorners[i].y, baseCorners[i].z
            );

            const sideLength = topCorners[i].distanceTo(topCorners[nextI]);
            uvs.push(0, 0, sideLength, 0, sideLength, roofThickness, 0, roofThickness);
        }

        indices.push(
            topStartIndex, topStartIndex + 1, topStartIndex + 2,
            topStartIndex, topStartIndex + 2, topStartIndex + 3
        );

        indices.push(
            bottomStartIndex, bottomStartIndex + 2, bottomStartIndex + 1,
            bottomStartIndex, bottomStartIndex + 3, bottomStartIndex + 2
        );

        for (let i = 0; i < 4; i++) {
            const faceStartIndex = sideStartIndex + i * 4;
            indices.push(
                faceStartIndex, faceStartIndex + 1, faceStartIndex + 2,
                faceStartIndex, faceStartIndex + 2, faceStartIndex + 3
            );
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        return geometry;
    }
};

// Create geometry specifically for step cuts (rectangular cutouts)
const createStepCutGeometry = (
    panelLength: number,
    panelWidth: number,
    roofThickness: number,
    cornerCuts: { corner: string; lengthCut: number; depthCut: number; type: string }[]
): THREE.BufferGeometry => {
    const geometry = new THREE.BufferGeometry();

    const halfLength = panelLength / 2;
    const halfWidth = panelWidth / 2;

    const fullPanel = {
        left: -halfLength,
        right: halfLength,
        back: -halfWidth,
        front: halfWidth
    };

    const cutouts: { left: number; right: number; back: number; front: number }[] = [];

    cornerCuts.forEach(cut => {
        const { corner, lengthCut, depthCut, type } = cut;

        if (type === 'Step' || type === 'Corner Bay') {
            if (corner === 'backLeft') {
                cutouts.push({
                    left: fullPanel.left,
                    right: fullPanel.left + lengthCut,
                    back: fullPanel.back,
                    front: fullPanel.back + depthCut
                });
            } else if (corner === 'backRight') {
                cutouts.push({
                    left: fullPanel.right - lengthCut,
                    right: fullPanel.right,
                    back: fullPanel.back,
                    front: fullPanel.back + depthCut
                });
            } else if (corner === 'frontRight') {
                cutouts.push({
                    left: fullPanel.right - lengthCut,
                    right: fullPanel.right,
                    back: fullPanel.front - depthCut,
                    front: fullPanel.front
                });
            } else if (corner === 'frontLeft') {
                cutouts.push({
                    left: fullPanel.left,
                    right: fullPanel.left + lengthCut,
                    back: fullPanel.front - depthCut,
                    front: fullPanel.front
                });
            }
        }
    });

    let shape = new THREE.Shape();

    if (cutouts.length > 0) {
        const cut = cutouts[0];

        shape = new THREE.Shape();

        shape.moveTo(cut.right, fullPanel.back);
        shape.lineTo(fullPanel.right, fullPanel.back);
        shape.lineTo(fullPanel.right, fullPanel.front);
        shape.lineTo(fullPanel.left, fullPanel.front);
        shape.lineTo(fullPanel.left, cut.front);
        shape.lineTo(cut.right, cut.front);
        shape.lineTo(cut.right, fullPanel.back);
    } else {
        shape.moveTo(fullPanel.left, fullPanel.back);
        shape.lineTo(fullPanel.right, fullPanel.back);
        shape.lineTo(fullPanel.right, fullPanel.front);
        shape.lineTo(fullPanel.left, fullPanel.front);
        shape.lineTo(fullPanel.left, fullPanel.back);
    }

    const extrudeSettings = {
        depth: roofThickness,
        bevelEnabled: false
    };

    const extrudedGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);

    extrudedGeometry.translate(0, -roofThickness / 2, 0);

    extrudedGeometry.computeVertexNormals();

    return extrudedGeometry;
};

// Create roof based on design config
export const createRoof = async (scene: THREE.Scene, designConfig: DesignConfig) => {
    const roofType = designConfig?.shape?.roofType || 'Flat Roof';
    const gableStyles = designConfig?.shape?.gableStyles || { left: 'Gable', right: 'Gable' };

    if (roofType === 'Gable Roof') {
        const hasDutch = gableStyles.left === 'Dutch' || gableStyles.right === 'Dutch';
        const hasHipEnds = gableStyles.left === 'Hip' || gableStyles.right === 'Hip';
        if (hasDutch) {
            const dutchRoof = await createDutchRoof(scene, designConfig);
            return dutchRoof;
        } else if (hasHipEnds) {
            const hipRoof = await createHipRoof(scene, designConfig);
            return hipRoof;
        } else {
            const gableRoof = await createGableRoof(scene, designConfig);
            return gableRoof;
        }
    }

    const length = designConfig.shape.dimensions.length * MM_TO_M;
    const width = designConfig.shape.dimensions.width * MM_TO_M;
    const height = designConfig.shape.dimensions.height * MM_TO_M;
    const orientation = designConfig.shape.orientation;
    const pitchAngle = designConfig.shape.dimensions.pitchAngle;
    const reverseFall = designConfig.shape.reverseFall;
    const roofsheetType = designConfig.roofing.roofsheetType;

    let effectivePitchAngle = pitchAngle;
    if (roofType === 'Flat Roof') {
        const MAX_SLIDER_PITCH = 25;
        const MAX_VISUAL_PITCH = 8;
        effectivePitchAngle = pitchAngle * (MAX_VISUAL_PITCH / MAX_SLIDER_PITCH);
    }
    let pitchRadians = THREE.MathUtils.degToRad(effectivePitchAngle);

    let panelLayoutLength = length;
    let panelLayoutWidth = width;
    if (orientation === 'Parallel Left' || orientation === 'Parallel Right') {
        panelLayoutLength = width;
        panelLayoutWidth = length;
    }

    const sheetWidthM = ROOF_SHEET_WIDTHS[roofsheetType as keyof typeof ROOF_SHEET_WIDTHS] * MM_TO_M || 1;
    const numPanels = Math.ceil(panelLayoutWidth / sheetWidthM);
    const roofThickness = ROOF_THICKNESS[roofsheetType as keyof typeof ROOF_THICKNESS] * MM_TO_M || 0.05;
    const cutouts = designConfig.shape.cutouts;

    const layingDirection = designConfig.roofing.laying || 'Auto';
    
    const fullPanelsNeeded = Math.floor(panelLayoutWidth / sheetWidthM);
    const remainingWidth = panelLayoutWidth - (fullPanelsNeeded * sheetWidthM);
    const needsFractionalPanel = remainingWidth > 0.001;
    const fractionalPanelWidth = needsFractionalPanel ? remainingWidth : 0;
    
    const useLeftLaying = layingDirection === 'Auto' || layingDirection === 'Left';
    const useRightLaying = layingDirection === 'Right';

    const textureType = getTextureType(roofsheetType);

    const verandaRoofTexture = {
        map: await loadTexture(`/textures/${textureType}.png`),
        normalMap: await loadTexture(`/textures/${textureType}_normal.png`)
    };

    const repeatSize = REPEAT_SIZES[textureType as keyof typeof REPEAT_SIZES];
    if (orientation === 'Parallel Left' || orientation === 'Parallel Right') {
        if (typeof repeatSize === 'number') {
            verandaRoofTexture.map!.repeat.set(repeatSize / panelLayoutWidth, repeatSize / panelLayoutLength);
            verandaRoofTexture.normalMap!.repeat.set(repeatSize / panelLayoutWidth, repeatSize / panelLayoutLength);
        } else if (repeatSize && typeof repeatSize === 'object') {
            verandaRoofTexture.map!.repeat.set(repeatSize.length / panelLayoutWidth, repeatSize.width / panelLayoutLength);
            verandaRoofTexture.normalMap!.repeat.set(repeatSize.length / panelLayoutWidth, repeatSize.width / panelLayoutLength);
        }
    } else {
        if (typeof repeatSize === 'number') {
            verandaRoofTexture.map!.repeat.set(length / repeatSize, width / repeatSize);
            verandaRoofTexture.normalMap!.repeat.set(length / repeatSize, width / repeatSize);
        } else if (repeatSize && typeof repeatSize === 'object') {
            verandaRoofTexture.map!.repeat.set(length / repeatSize.length, width / repeatSize.width);
            verandaRoofTexture.normalMap!.repeat.set(length / repeatSize.length, width / repeatSize.width);
        }
    }

    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || '#FFFFFF';

    const isPolycarbonate =
        designConfig.roofing.roofsheetType === 'Corrugated Polycarbonate' ||
        designConfig.roofing.roofsheetType === 'Trimdek Polycarbonate';

    const isWireframe = designConfig.layers?.roofSheet === 'line';

    const verandaRoofMaterial = new THREE.MeshStandardMaterial({
        map: isWireframe ? null : verandaRoofTexture.map,
        normalMap: isWireframe ? null : verandaRoofTexture.normalMap,
        color: new THREE.Color(roofColor),
        side: THREE.DoubleSide,
        roughness: 0.3,
        metalness: 0.6,
        transparent: isPolycarbonate,
        opacity: isPolycarbonate ? 0.5 : 1,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
        wireframe: isWireframe,
    });

    // Group for all roof panels
    const roofGroup = new THREE.Group();

    const rise = panelLayoutLength * Math.tan(pitchRadians);

    const skylitPanels = designConfig.roofing.skylitPanels || {};
    const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);

    console.log('=== ROOF CREATION DEBUG ===');
    console.log('Frame dimensions:', { width: width * 1000, length: length * 1000 }, 'mm');
    console.log('Roof sheet type:', roofsheetType);
    console.log('Sheet width:', sheetWidthM * 1000, 'mm');
    console.log('Panel layout width:', panelLayoutWidth * 1000, 'mm');
    console.log('Laying direction:', layingDirection);
    console.log('Use left laying:', useLeftLaying);
    console.log('Use right laying:', useRightLaying);
    console.log('Skylit panels config:', skylitPanels);
    console.log('Skylight width:', skylightWidth);
    console.log('Number of panels:', numPanels);
    console.log('Full panels needed:', fullPanelsNeeded);
    console.log('Needs fractional panel:', needsFractionalPanel);
    console.log('Fractional panel width:', fractionalPanelWidth * 1000, 'mm');
    console.log('Remaining width:', remainingWidth * 1000, 'mm');
    
    if (needsFractionalPanel) {
        console.log('🔧 FRACTIONAL PANEL DETECTED!');
        console.log(`   Frame width: ${(panelLayoutWidth * 1000).toFixed(1)}mm`);
        console.log(`   Sheet width: ${(sheetWidthM * 1000).toFixed(1)}mm`);
        console.log(`   Full panels: ${fullPanelsNeeded} × ${(sheetWidthM * 1000).toFixed(1)}mm = ${(fullPanelsNeeded * sheetWidthM * 1000).toFixed(1)}mm`);
        console.log(`   Remaining: ${(remainingWidth * 1000).toFixed(1)}mm (this will be the cut panel)`);
        if (useLeftLaying) {
            console.log(`   Cut panel will be placed at the START (leftmost position)`);
        } else {
            console.log(`   Cut panel will be placed at the END (rightmost position)`);
        }
    } else {
        console.log('✅ NO FRACTIONAL PANEL NEEDED - Frame divides evenly by sheet width');
    }

    for (let i = 0; i < numPanels; i++) {
        let panelStartX: number;
        let actualPanelWidth: number;
        let isCutPanel = false;

        if (useLeftLaying) {
            const isFirstPanel = i === 0;
            if (isFirstPanel && needsFractionalPanel) {
                actualPanelWidth = fractionalPanelWidth;
                panelStartX = -panelLayoutWidth / 2;
                isCutPanel = true;
            } else {
                const panelIndex = needsFractionalPanel ? i - 1 : i;
                actualPanelWidth = sheetWidthM;
                panelStartX = -panelLayoutWidth / 2 + fractionalPanelWidth + (panelIndex * sheetWidthM);
            }
        } else {
            const isLastPanel = i === numPanels - 1;
            if (isLastPanel && needsFractionalPanel) {
                actualPanelWidth = fractionalPanelWidth;
                panelStartX = -panelLayoutWidth / 2 + (fullPanelsNeeded * sheetWidthM);
                isCutPanel = true;
            } else {
                const fullPanelIndex = needsFractionalPanel ? numPanels - 2 - i : numPanels - 1 - i;
                actualPanelWidth = sheetWidthM;
                panelStartX = -panelLayoutWidth / 2 + (fullPanelIndex * sheetWidthM);
            }
        }

        if (actualPanelWidth <= 0) break;

        const isSkylit = skylitPanels[i];
        const panelWidthMm = actualPanelWidth / MM_TO_M;

        const canHaveSkylight = skylightWidth > 0;
        const shouldCreateSkylight = isSkylit && canHaveSkylight;

        console.log(`=== PANEL ${i + 1} DETAILS ===`);
        console.log(`Panel ${i + 1}: Width = ${panelWidthMm.toFixed(1)}mm, Position = ${(panelStartX * 1000).toFixed(1)}mm`);
        console.log(`Panel ${i + 1}: isCutPanel = ${isCutPanel}, isSkylight = ${isSkylit}`);
        console.log(`Panel ${i + 1}: canHaveSkylight = ${canHaveSkylight}, shouldCreateSkylight = ${shouldCreateSkylight}`);
        console.log(`Panel ${i + 1}: StartX = ${(panelStartX * 1000).toFixed(1)}mm, EndX = ${((panelStartX + actualPanelWidth) * 1000).toFixed(1)}mm`);

        const shouldSplitForSkylight = shouldCreateSkylight && shouldSplitPanel(actualPanelWidth, skylightWidth);

        if (shouldSplitForSkylight) {
            console.log(`Creating split panel with skylight for panel ${i}`);

            const { leftPanel, rightPanel, skylight } = calculateSplitPanels(
                actualPanelWidth,
                skylightWidth,
                panelLayoutLength,
                roofThickness
            );

            const leftMesh = new THREE.Mesh(leftPanel, verandaRoofMaterial.clone());
            const rightMesh = new THREE.Mesh(rightPanel, verandaRoofMaterial.clone());
            const skylightMesh = new THREE.Mesh(skylight, createSkylightMaterial(verandaRoofMaterial));

            [leftMesh, rightMesh, skylightMesh].forEach((mesh, index) => {
                (mesh as any).isRoofPanel = true;
                (mesh as any).panelIndex = i;
                (mesh as any).totalPanels = numPanels;
                (mesh as any).panelWidth = actualPanelWidth;
                (mesh as any).isCutPanel = isCutPanel;
                (mesh as any).isSkylight = index === 2;
                (mesh as any).skylightRequested = isSkylit;
                (mesh as any).skylightAvailable = canHaveSkylight;
                (mesh as any).isSplitSection = true;
                (mesh as any).sectionIndex = index;
                (mesh as any).originalMaterial = verandaRoofMaterial.clone();
            });

            const skylightWidthM = skylightWidth * MM_TO_M;
            const remainingWidth = actualPanelWidth - skylightWidthM;
            const leftPanelWidth = remainingWidth / 2;
            const rightPanelWidth = remainingWidth / 2;

            leftMesh.position.y = height + (roofThickness / 2);
            leftMesh.position.z = panelStartX + (leftPanelWidth / 2);

            skylightMesh.position.y = height + (roofThickness / 2);
            skylightMesh.position.z = panelStartX + leftPanelWidth + (skylightWidthM / 2);

            rightMesh.position.y = height + (roofThickness / 2);
            rightMesh.position.z = panelStartX + leftPanelWidth + skylightWidthM + (rightPanelWidth / 2);

            [leftMesh, rightMesh, skylightMesh].forEach(mesh => {
                if (orientation === 'Parallel Left') {
                    const rise = panelLayoutLength * Math.tan(pitchRadians);
                    const zAdjustment = pitchAngle * 0.001;
                    mesh.rotation.z = pitchRadians;
                    mesh.position.set( zAdjustment, height - rise / 2, mesh.position.z );
                } else if (orientation === 'Parallel Right') {
                    const rise = panelLayoutLength * Math.tan(pitchRadians);
                    const zAdjustment = -(pitchAngle * 0.001);
                    mesh.rotation.z = pitchRadians;
                    mesh.position.set(- zAdjustment, height - rise / 2, mesh.position.z );
                } else {
                    const rise = panelLayoutLength * Math.tan(pitchRadians);
                    let heightAdjustment = 0;

                    if (reverseFall) {
                        heightAdjustment = rise / 2 - 0.02;
                    } else {
                        heightAdjustment = -rise / 2 - 0.02;
                    }

                    const xAdjustment = -(pitchAngle * 0.01);

                    mesh.rotation.z = reverseFall ? pitchRadians : -pitchRadians;
                    mesh.position.set(xAdjustment, height + heightAdjustment, mesh.position.z);
                }
            });

            roofGroup.add(leftMesh);
            roofGroup.add(skylightMesh);
            roofGroup.add(rightMesh);

        } else {
            const panel = createRoofPanel(
                actualPanelWidth,
                panelLayoutLength,
                roofThickness,
                shouldCreateSkylight ? createSkylightMaterial(verandaRoofMaterial) : verandaRoofMaterial.clone(),
                i,
                numPanels,
                cutouts
            );

            if (!shouldCreateSkylight) {
                (panel.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(0x000000);
                (panel.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
            }

            (panel as any).originalMaterial = verandaRoofMaterial.clone();
            (panel as any).panelWidth = actualPanelWidth;
            (panel as any).isCutPanel = isCutPanel;
            (panel as any).isSkylight = shouldCreateSkylight;
            (panel as any).skylightRequested = isSkylit;
            (panel as any).skylightAvailable = canHaveSkylight;

            panel.position.y = height + (roofThickness / 2);
            panel.position.z = panelStartX + (actualPanelWidth / 2);

            if (orientation === 'Parallel Left') {
                const rise = panelLayoutLength * Math.tan(pitchRadians);
                const zAdjustment = pitchAngle * 0.001;
                panel.rotation.z = pitchRadians;
                panel.position.set( zAdjustment, height - rise / 2, panel.position.z );
            } else if (orientation === 'Parallel Right') {
                const rise = panelLayoutLength * Math.tan(pitchRadians);
                const zAdjustment = -(pitchAngle * 0.001);
                panel.rotation.z = pitchRadians;
                panel.position.set( -zAdjustment, height - rise / 2, panel.position.z );
            } else {
                const rise = panelLayoutLength * Math.tan(pitchRadians);
                let heightAdjustment = 0;

                if (reverseFall) {
                    heightAdjustment = rise / 2 - 0.02;
                } else {
                    heightAdjustment = -rise / 2 - 0.02;
                }

                const xAdjustment = -(pitchAngle * 0.001);

                panel.rotation.z = reverseFall ? pitchRadians : -pitchRadians;
                panel.position.set(xAdjustment, height + heightAdjustment, panel.position.z);
            }

            roofGroup.add(panel);
        }
    }

    console.log('=== PANEL CREATION SUMMARY ===');
    console.log(`Total panels created: ${numPanels}`);
    console.log(`Full-width panels: ${fullPanelsNeeded}`);
    console.log(`Cut/fractional panels: ${needsFractionalPanel ? 1 : 0}`);
    if (needsFractionalPanel) {
        if (useLeftLaying) {
            console.log(`Cut panel width: ${(fractionalPanelWidth * 1000).toFixed(1)}mm (placed at LEFT START)`);
        } else {
            console.log(`Cut panel width: ${(fractionalPanelWidth * 1000).toFixed(1)}mm (placed at RIGHT END)`);
        }
    }
    console.log(`Laying direction used: ${layingDirection}`);
    console.log('=== END ROOF CREATION DEBUG ===');

    // Apply roofGroup rotation for Parallel orientations at the end
    if (orientation === 'Parallel Left') {
        roofGroup.rotation.y = Math.PI / 2;
    } else if (orientation === 'Parallel Right') {
        roofGroup.rotation.y = -Math.PI / 2;
    }

    // ✅ Name the group right before adding/returning
    roofGroup.name = 'RoofGroup';

    const roofSheetLayer = designConfig.layers?.roofSheet;
    if (roofSheetLayer && roofSheetLayer !== (false as any)) {
        scene.add(roofGroup);
    }

    return roofGroup;
}

// Function to handle hover effects on roof panels
export const handleRoofPanelHover = (intersectedObject: THREE.Object3D, isHovering: boolean) => {
    if ((intersectedObject as any).isRoofPanel) {
        const panel = intersectedObject as THREE.Mesh;
        const material = panel.material as THREE.MeshStandardMaterial;

        if (isHovering) {
            material.emissive = new THREE.Color(0x444444);
            material.emissiveIntensity = 0.3;
            material.needsUpdate = true;

            const panelIndex = (panel as any).panelIndex + 1;
            const totalPanels = (panel as any).totalPanels;
            const panelWidth = (panel as any).panelWidth;
            const isCutPanel = (panel as any).isCutPanel;
            const isSkylight = (panel as any).isSkylight;
            const skylightRequested = (panel as any).skylightRequested;
            const skylightAvailable = (panel as any).skylightAvailable;
            const hasCornerCuts = (panel as any).hasCornerCuts;
            const cornerCuts = (panel as any).cornerCuts;
            const isSplitSection = (panel as any).isSplitSection;
            const sectionIndex = (panel as any).sectionIndex;

            let panelInfo = `Panel ${panelIndex} of ${totalPanels}`;

            if (isSplitSection) {
                const sectionNames = ['Left Section', 'Right Section', 'Skylight Section'];
                panelInfo += ` (${sectionNames[sectionIndex]})`;
            } else if (isSkylight) {
                panelInfo += ` (SKYLIGHT - Polycarbonate: ${(panelWidth * 1000).toFixed(0)}mm)`;
            } else if (skylightRequested && !skylightAvailable) {
                panelInfo += ` (SKYLIGHT REQUESTED - Not available for this roofing type)`;
            } else if (hasCornerCuts) {
                const cutInfo = cornerCuts.map((cut: any) => {
                    let cutType = 'ANGLE';
                    if (cut.type === 'Step') cutType = 'STEP';
                    else if (cut.type === 'Corner Bay') cutType = 'CORNER BAY';
                    return `${cut.corner} (${cutType}): ${(cut.lengthCut * 1000).toFixed(0)}mm x ${(cut.depthCut * 1000).toFixed(0)}mm`;
                }).join(', ');
                panelInfo += ` (CUTS: ${cutInfo})`;
            } else if (isCutPanel) {
                panelInfo += ` (Cut panel: ${(panelWidth * 1000).toFixed(0)}mm)`;
            } else {
                panelInfo += ` (Full width: ${(panelWidth * 1000).toFixed(0)}mm)`;
            }

        } else {
            material.emissive = new THREE.Color(0x000000);
            material.emissiveIntensity = 0;
            material.needsUpdate = true;
        }
    }
};
