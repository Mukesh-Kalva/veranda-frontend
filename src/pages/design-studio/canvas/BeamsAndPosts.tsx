import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import { getTexture } from './Textures';

// Dimension mapping for different beam types
const BEAM_DIMENSIONS = {
    // Steel Post dimensions (width x depth x thickness in meters)
    'Steel SHS Post - 65x65x1.6': { width: 0.065, depth: 0.065, thickness: 0.0016 },
    'Steel SHS Post - 89x89x2': { width: 0.089, depth: 0.089, thickness: 0.002 },
    'Steel SHS Post - 89x89x3.5': { width: 0.089, depth: 0.089, thickness: 0.0035 },
    'Steel SHS Post - 89x89x5': { width: 0.089, depth: 0.089, thickness: 0.005 },
    'Steel SHS Post - 100x100x3': { width: 0.1, depth: 0.1, thickness: 0.003 },
    'Steel SHS Post - 100x100x4': { width: 0.1, depth: 0.1, thickness: 0.004 },
    'Steel SHS Post - 100x100x5': { width: 0.1, depth: 0.1, thickness: 0.005 },
    'Steel SHS Post - 125x125x4': { width: 0.125, depth: 0.125, thickness: 0.004 },

    // Aluminium Post dimensions
    'Aluminium SHS Post - 65x65x1.6': { width: 0.065, depth: 0.065, thickness: 0.0016 },
    'Aluminium SHS Post - 65x65x2': { width: 0.065, depth: 0.065, thickness: 0.002 },
    'Aluminium SHS Post - 100x100x6': { width: 0.1, depth: 0.1, thickness: 0.006 },

    // Steel Beam dimensions (width x depth x thickness in meters)
    'Steel Beam - 100x65x1': { width: 0.065, depth: 0.1, thickness: 0.001 },
    'Steel Beam - 150x65x1.2': { width: 0.065, depth: 0.15, thickness: 0.0012 },
    'Steel Beam - 200x65x1.2': { width: 0.065, depth: 0.2, thickness: 0.0012 },

    // Timber Post dimensions (width x depth in meters)
    'Timber Post 90x90': { width: 0.09, depth: 0.09, thickness: 0.09 },
    'Timber Post 100x100': { width: 0.1, depth: 0.1, thickness: 0.1 },
    'Timber Post 115x115': { width: 0.115, depth: 0.115, thickness: 0.115 },
    'Timber Post 125x125': { width: 0.125, depth: 0.125, thickness: 0.125 },

    // Timber Beam dimensions (width x depth in meters)
    'Timber Beam - 140x45': { width:  0.045,  depth: 0.14, thickness: 0.045 },
    'Timber Beam - 190x45': { width:  0.045,  depth: 0.19, thickness: 0.045 },
    'Timber Beam - 240x45': { width:  0.045,  depth: 0.24, thickness: 0.045 },
    'Timber Beam - 290x45': { width:  0.045,  depth: 0.29, thickness: 0.045 },

    // Timber Purlin dimensions
    'Timber Beam - 70x45': { width: 0.07,  depth:0.045, thickness: 0.045 },
    'Timber Beam - 90x45': { width: 0.09,  depth:0.045, thickness: 0.045 },
};

// Helper function to get beam dimensions
const getBeamDimensions = (beamType: string) => {
    return BEAM_DIMENSIONS[beamType as keyof typeof BEAM_DIMENSIONS] || { width: 0.1, depth: 0.1, thickness: 0.1 };
};

export const createBeamsAndPosts = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    getTexture: (textureType: string) => { map: THREE.Texture | null; normalMap: THREE.Texture | null },
    actualRoofThickness?: number
) => {
    // Extract configuration values with defaults
    const length = designConfig?.shape?.dimensions?.length / 1000 || 2;
    const width = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
    const height = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
    const roofType = designConfig?.shape?.roofType || 'Flat Roof';
    const orientation = designConfig?.shape?.orientation || 'Projection';
    const pitchAngle = designConfig?.shape?.dimensions?.pitchAngle || 0;
    const reverseFall = designConfig?.shape?.reverseFall || false;
    const frameType = designConfig?.frame?.type || 'Steel';
    const wallThickness = 0.1;
    const defaultRoofThickness = 0.05;
    const roofThickness = actualRoofThickness || defaultRoofThickness;
    
    // Calculate thickness adjustment - move structural elements down by half the difference
    const thicknessAdjustment = actualRoofThickness ? (actualRoofThickness - defaultRoofThickness) * 0.5 : 0;
    
    // Separate adjustment for rafters and battens (they need less movement)
    const rafterBattenAdjustment = actualRoofThickness ? (actualRoofThickness - defaultRoofThickness) * 0.1 : 0;

    // Remove any existing beams and posts groups to prevent duplicates
    const existingBeamsAndPosts = scene.children.filter(child =>
        child.userData && child.userData.type === 'beamsAndPosts'
    );
    existingBeamsAndPosts.forEach(group => {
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

    const beamsAndPostsGroup = new THREE.Group();
    beamsAndPostsGroup.userData = { type: 'beamsAndPosts' }; // Mark for cleanup
    const beamsAndPostsLayer = designConfig.layers?.beamsAndPosts;

    if (beamsAndPostsLayer && beamsAndPostsLayer !== (false as any)) {
        // Determine wireframe mode
        const isWireframe = beamsAndPostsLayer === 'line';
        const frameTexture = frameType === 'Timber' ? getTexture('Timber') : { map: null, normalMap: null };

        // Create material for structural elements
        const createMaterial = (color: string) => {
            return new THREE.MeshStandardMaterial({
                map: isWireframe ? null : frameTexture.map,
                normalMap: isWireframe ? null : frameTexture.normalMap,
                roughness: frameType === 'Timber' ? 0.5 : 0.2,
                metalness: frameType === 'Timber' ? 0 : 0.7,
                color: new THREE.Color(color),
                emissive: new THREE.Color(0x000000),
                emissiveIntensity: 0,
                wireframe: isWireframe,
            });
        };

        // Get colors from design config and convert color names to hex codes
        const convertColorToHex = (color: string): string => {
            if (color.startsWith('#')) {
                return color; // Already a hex code
            }

            // Steel color mapping
            const STEEL_COLORS = {
                'Bright White / Thredbo White®': '#ffffff',
                'Off White / Surf Mist®': '#e3e3d8',
                'Smooth Cream / Classic Cream®': '#e8ddbc',
                'Merino / Paperbark®': '#c9c0a7',
                'Birch / Dune®': '#b0ada3',
                'Gull Grey / Shale Grey®': '#4a4945',
                'Armour Grey / Windspray®': '#989d8b',
                'Jasmin / Jasper®': '#6a6255',
                'Wallaroo / Wallaby®': '#7d7d78',
                'Basal / Basalt®': '#6dd670',
                'Slate Grey / Woodland Grey®': '#4d4e48',
                'Monolith / Monument®': '#333334',
                'Ebony / Night Sky®': '#030000',
                'Iron Grey / Ironstone®': '#3e444b',
                'Mountain Blue / Deep Ocean®': '#394052',
                'Caulfield Green / Cottage Green®': '#364c3e',
                'Mist Green / Pale Eucalypt®': '#7d856d',
                'Heritage Red / Manor Red®': '#582115'
            };

            return STEEL_COLORS[color as keyof typeof STEEL_COLORS] || '#ffffff';
        };

        const postsColor = convertColorToHex(designConfig?.beams?.posts?.color || '#ffffff');
        const fasciaColor = convertColorToHex(designConfig?.beams?.fascia?.color || '#ffffff');
        const purlinsColor = convertColorToHex(designConfig?.beams?.purlins?.color || '#ffffff');
        const raftersColor = convertColorToHex(designConfig?.beams?.rafters?.color || '#ffffff');


        // Create materials
        const postsMaterial = createMaterial(postsColor);
        const fasciaMaterial = createMaterial(fasciaColor);
        const purlinsMaterial = createMaterial(purlinsColor);
        const raftersMaterial = createMaterial(raftersColor);

        // Scale the pitch angle for flat roofs to make 25° slider value correspond to 8° visual tilt
        let effectivePitchAngle = pitchAngle;
        if (roofType === 'Flat Roof') {
            const MAX_SLIDER_PITCH = 25;
            const MAX_VISUAL_PITCH = 8;
            effectivePitchAngle = pitchAngle * (MAX_VISUAL_PITCH / MAX_SLIDER_PITCH);
        }
        const pitchRadians = THREE.MathUtils.degToRad(effectivePitchAngle);

        // Calculate pitch and corner heights
        let backLeftHeight = height;
        let backRightHeight = height;
        let frontLeftHeight = height;
        let frontRightHeight = height;

        if (roofType === 'Flat Roof' && pitchAngle > 0) {
            if (orientation === 'Projection') {
                const rise = length * Math.tan(pitchRadians);
                if (reverseFall) {
                    frontLeftHeight += rise;
                    frontRightHeight += rise;
                } else {
                    frontLeftHeight -= rise;
                    frontRightHeight -= rise;
                }
            } else if (orientation === 'Parallel Left') {
                const rise = width * Math.tan(pitchRadians);
                // Tilt down to right: higher left, lower right
                backLeftHeight = height;
                frontLeftHeight = height;
                backRightHeight = height - rise;
                frontRightHeight = height - rise;
            } else if (orientation === 'Parallel Right') {
                const rise = width * Math.tan(pitchRadians);
                // Tilt down to left: higher right, lower left
                backLeftHeight = height - rise;
                frontLeftHeight = height - rise;
                backRightHeight = height;
                frontRightHeight = height;
            }
        }

        // Calculate X adjustment for front posts to match roof movement - only for Projection orientation
        const xAdjustment = (orientation === 'Projection') ? -(pitchAngle * 0.002) : 0;

        // Calculate Z adjustments for parallel orientations to match roof movement
        let leftPostsZAdjustment = 0;
        let rightPostsZAdjustment = 0;

        if (orientation === 'Parallel Left') {
            // Move left posts right as pitch increases
            leftPostsZAdjustment = pitchAngle * 0.0025;
        } else if (orientation === 'Parallel Right') {
            // Move right posts left as pitch increases
            rightPostsZAdjustment = (pitchAngle * 0.0025);
        }

        // Get post dimensions from configuration
        const postType = designConfig?.beams?.posts?.type || (frameType === 'Timber' ? 'Timber Post 90x90' : 'Steel SHS Post - 65x65x1.6');
        const postDimensions = getBeamDimensions(postType);

        // Create posts
        const posts = [
            // { x: -length / 2.085 - wallThickness / 2, z: -width / 2.035  + rightPostsZAdjustment, h: backLeftHeight },
            // { x: -length / 2.085 - wallThickness / 2, z: width / 2.035  - leftPostsZAdjustment, h: backRightHeight },
            { x: length / 2 - wallThickness / 2 + xAdjustment, z: -width / 2.035  + rightPostsZAdjustment, h: frontLeftHeight },
            { x: length / 2 - wallThickness / 2 + xAdjustment, z: width / 2.035 - leftPostsZAdjustment, h: frontRightHeight },
        ];

        posts.forEach((pos) => {
            const postHeight = pos.h - 0.04; // Decrease post height by 0.04
            const postGeometry = new THREE.BoxGeometry(postDimensions.width, postHeight, postDimensions.depth);
            const post = new THREE.Mesh(postGeometry, postsMaterial);
            // Apply thickness adjustment to move posts down when roof is thicker
            post.position.set(pos.x, (postHeight / 2) - thicknessAdjustment, pos.z);
            beamsAndPostsGroup.add(post);
        });

        // Define base structural height
        const baseStructuralHeight = height - roofThickness;

        // Height offsets for frame types
        const heightOffsets = {
            beam: frameType === 'Timber' ? -0.045 : -0.045,      // Base offset
            rafter: frameType === 'Timber' ? -0.0 : 0.0,    // Base offset
            batten: frameType === 'Timber' ? -0.00 : 0.0,    // Base offset
        };

        // Get fascia beam dimensions from configuration
        const fasciaType = designConfig?.beams?.fascia?.type || (frameType === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1');
        const fasciaDimensions = getBeamDimensions(fasciaType);

        // Calculate depth adjustments for each structural element
        const beamDepthAdjustment = -fasciaDimensions.depth / 2;

        // Beams along length (front and back)
        const beamGeometryAlongLength = new THREE.BoxGeometry(length - 0.07, fasciaDimensions.depth, fasciaDimensions.width);
        const beamsAlongLength = [
            { z: -width / 2.035, backHeight: backLeftHeight, frontHeight: frontLeftHeight },
            { z: width / 2.035, backHeight: backRightHeight, frontHeight: frontRightHeight },
        ];

        beamsAlongLength.forEach((beamInfo) => {
            const beam = new THREE.Mesh(beamGeometryAlongLength, fasciaMaterial);
            const beamY = (beamInfo.backHeight + beamInfo.frontHeight) / 2 + heightOffsets.beam - thicknessAdjustment + beamDepthAdjustment;
            let rotationZ = 0;
            const posX = -wallThickness / 2;

            // Calculate Z adjustment for beams along length to match post movements
            let beamZAdjustment = 0;
            if (roofType === 'Flat Roof' && pitchAngle > 0) {
                if (orientation === 'Parallel Left') {
                    // Right beam moves right (positive Z adjustment)
                    if (beamInfo.z > 0) { // Right beam (positive Z)
                        beamZAdjustment = leftPostsZAdjustment;
                    }
                } else if (orientation === 'Parallel Right') {
                    // Both left and right beams move left
                    if (beamInfo.z > 0) { // Right beam (positive Z)
                        beamZAdjustment = 0;
                    } else if (beamInfo.z < 0) { // Left beam (negative Z)
                        beamZAdjustment = -rightPostsZAdjustment;
                    }
                } else if (orientation === 'Projection') {
                    rotationZ = reverseFall ? pitchRadians : -pitchRadians;
                }
            }

            beam.position.set(posX + 0.01, beamY, beamInfo.z - beamZAdjustment);
            beam.rotation.set(0, 0, rotationZ);
            beamsAndPostsGroup.add(beam);
        });

        // Beams along width (left and right)
        const beamGeometryAlongWidth = new THREE.BoxGeometry(fasciaDimensions.width, fasciaDimensions.depth, width - 0.09);
        const beamsAlongWidth = [
            { x: length / 2 - wallThickness / 2 + xAdjustment, leftHeight: frontLeftHeight, rightHeight: frontRightHeight },
            { x: -length / 2 + wallThickness / 2, leftHeight: backLeftHeight, rightHeight: backRightHeight },
        ];

        beamsAlongWidth.forEach((beamInfo) => {
            const beam = new THREE.Mesh(beamGeometryAlongWidth, fasciaMaterial);
            const beamY = (beamInfo.leftHeight + beamInfo.rightHeight) / 2 + heightOffsets.beam - thicknessAdjustment + beamDepthAdjustment;
            let rotationX = 0;

            if (roofType === 'Flat Roof' && pitchAngle > 0) {
                if (orientation === 'Parallel Left') {
                    rotationX = pitchRadians;
                } else if (orientation === 'Parallel Right') {
                    rotationX = -pitchRadians;
                }
            }

            beam.position.set(beamInfo.x, beamY, 0);
            beam.rotation.set(rotationX, 0, 0);
            beamsAndPostsGroup.add(beam);
        });

        // Get rafter dimensions from configuration
        const rafterType = designConfig?.beams?.rafters?.type || (frameType === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1');
        const rafterDimensions = getBeamDimensions(rafterType);

        // Calculate rafter depth adjustment
        const rafterDepthAdjustment = -rafterDimensions.depth / 2;

        // Rafters - Only show for Flat Roof
        if (roofType === 'Flat Roof') {
            const defaultRafterCount = frameType === 'Timber' ? 5 : 1;
            const extraRafters = Math.max(0, designConfig.beams.rafters.internalCount ?? 0);
            const rafterCount = defaultRafterCount + extraRafters;
            let rafterPositions: number[] = [];
            const rafterSpacing = width / (rafterCount + 1);
            for (let i = 1; i <= rafterCount; i++) {
                rafterPositions.push(-width / 2 + i * rafterSpacing);
            }

            const rafterGeometry = new THREE.BoxGeometry(length - 0.09, rafterDimensions.depth, rafterDimensions.width);
            rafterPositions.forEach((zPos) => {
                const rafter = new THREE.Mesh(rafterGeometry, raftersMaterial);
                let rafterY = baseStructuralHeight + heightOffsets.rafter - rafterBattenAdjustment + rafterDepthAdjustment;
                let rotationX = 0;
                let rotationZ = 0;
                const posX = -wallThickness / 2;

                if (pitchAngle > 0) {
                    if (orientation === 'Projection') {
                        rotationZ = reverseFall ? pitchRadians : -pitchRadians;
                        const rise = length * Math.tan(pitchRadians);
                        rafterY += reverseFall ? rise / 2 : -rise / 2;
                    } else if (orientation === 'Parallel Left') {
                        // No rotation for rafters in parallel
                        const rise = width * Math.tan(pitchRadians);
                        rafterY = height - ((zPos + width / 2) / width) * rise - roofThickness + heightOffsets.rafter - rafterBattenAdjustment + rafterDepthAdjustment;
                    } else if (orientation === 'Parallel Right') {
                        // No rotation for rafters in parallel
                        const rise = width * Math.tan(pitchRadians);
                        rafterY = height - rise + ((zPos + width / 2) / width) * rise - roofThickness + heightOffsets.rafter - rafterBattenAdjustment + rafterDepthAdjustment;
                    }
                }

                rafter.position.set(posX + 0.03 + xAdjustment, rafterY, zPos);
                rafter.rotation.set(rotationX, 0, rotationZ);
                beamsAndPostsGroup.add(rafter);
            });
        }

        // Get purlin/batten dimensions from configuration
        const purlinType = (designConfig?.beams?.purlins as any)?.type || (frameType === 'Timber' ? 'Timber Beam - 70x45' : 'Steel Beam - 100x65x1');
        const purlinDimensions = getBeamDimensions(purlinType);

        // Calculate batten depth adjustment
        const battenDepthAdjustment = -purlinDimensions.depth / 2;
        
        // For timber frame, battens should be below rafters, so adjust for rafter depth
        const rafterDepthForBattens = frameType === 'Timber' ? -rafterDimensions.depth : 0;

        // Battens - Only show for Flat Roof
        if (roofType === 'Flat Roof') {
            const defaultBattenCount = frameType === 'Timber' ? 8 : 1;
            const extraBattens = Math.max(0, designConfig.beams.purlins.extraRows ?? 0);
            let battenCount = defaultBattenCount + extraBattens;
            let battenPositions: number[] = [];

            if (designConfig.beams.rafters.removeNoPurlin && frameType === 'Timber') {
                const defaultRafterCount = frameType === 'Timber' ? 5 : 1;
                const extraRafters = Math.max(0, designConfig.beams.rafters.internalCount ?? 0);
                const rafterCount = defaultRafterCount + extraRafters;
                battenCount = Math.max(battenCount, rafterCount + 1);
            }

            if (battenCount === 1) {
                battenPositions = [0];
            } else {
                const battenSpacing = length / (battenCount + 1);
                for (let i = 1; i <= battenCount; i++) {
                    battenPositions.push(-length / 2 + i * battenSpacing);
                }
            }

            const battenGeometry = new THREE.BoxGeometry(purlinDimensions.width, purlinDimensions.depth, width - 0.09);
            battenPositions.forEach((xPos) => {
                const batten = new THREE.Mesh(battenGeometry, purlinsMaterial);
                let battenY = baseStructuralHeight + (frameType === 'Timber' ? heightOffsets.batten * 1.5 : heightOffsets.batten) - rafterBattenAdjustment + battenDepthAdjustment + rafterDepthForBattens;
                let rotationX = 0;

                if (pitchAngle > 0) {
                    if (orientation === 'Projection') {
                        const distanceFromBack = xPos - (-length / 2 - wallThickness / 2);
                        const rise = distanceFromBack * Math.tan(pitchRadians);
                        battenY += reverseFall ? rise : -rise;
                    } else if (orientation === 'Parallel Left' || orientation === 'Parallel Right') {
                        const rise = width * Math.tan(pitchRadians);
                        battenY = baseStructuralHeight + (frameType === 'Timber' ? heightOffsets.batten * 1.5 : heightOffsets.batten) - rafterBattenAdjustment + battenDepthAdjustment + rafterDepthForBattens - 0.5 * rise;
                        rotationX = (orientation === 'Parallel Left') ? pitchRadians : -pitchRadians;
                    }
                }

                batten.position.set(xPos + xAdjustment, battenY, 0);
                batten.rotation.set(rotationX, 0, 0);
                beamsAndPostsGroup.add(batten);
            });
        }

        scene.add(beamsAndPostsGroup);
    }
};

// Gable Rafters function
export const createGableRafters = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    roofGroup: THREE.Group,
    eaveHeight: number,
    gableAngle: number,
    slopedLength: number,
    halfSpan: number,
    panelGeomLength: number,
    actualRoofThickness?: number
): void => {
    // Check if beams layer is enabled
    const beamsLayer = designConfig.layers?.beamsAndPosts;
    if (!beamsLayer || beamsLayer === (false as any)) {
        return; // Don't create rafters if layer is disabled
    }

    // Determine wireframe mode
    const isWireframe = beamsLayer === 'line';

    // Get frame type and texture for consistent material creation
    const frameType = designConfig?.frame?.type || 'Steel';
    const frameTexture = frameType === 'Timber' ? getTexture('Timber') : { map: null, normalMap: null };

    // Create material for gable rafters (same logic as flat roof)
    const createGableMaterial = (color: string) => {
        return new THREE.MeshStandardMaterial({
            map: isWireframe ? null : frameTexture.map,
            normalMap: isWireframe ? null : frameTexture.normalMap,
            roughness: frameType === 'Timber' ? 0.5 : 0.2,
            metalness: frameType === 'Timber' ? 0 : 0.7,
            color: new THREE.Color(color),
            side: THREE.DoubleSide,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
            wireframe: isWireframe,
        });
    };

    // Get rafter color from design config and convert to hex
    const convertColorToHex = (color: string): string => {
        if (color.startsWith('#')) {
            return color; // Already a hex code
        }

        // Steel color mapping
        const STEEL_COLORS = {
            'Bright White / Thredbo White®': '#ffffff',
            'Off White / Surf Mist®': '#e3e3d8',
            'Smooth Cream / Classic Cream®': '#e8ddbc',
            'Merino / Paperbark®': '#c9c0a7',
            'Birch / Dune®': '#b0ada3',
            'Gull Grey / Shale Grey®': '#4a4945',
            'Armour Grey / Windspray®': '#989d8b',
            'Jasmin / Jasper®': '#6a6255',
            'Wallaroo / Wallaby®': '#7d7d78',
            'Basal / Basalt®': '#6dd670',
            'Slate Grey / Woodland Grey®': '#4d4e48',
            'Monolith / Monument®': '#333334',
            'Ebony / Night Sky®': '#030000',
            'Iron Grey / Ironstone®': '#3e444b',
            'Mountain Blue / Deep Ocean®': '#394052',
            'Caulfield Green / Cottage Green®': '#364c3e',
            'Mist Green / Pale Eucalypt®': '#7d856d',
            'Heritage Red / Manor Red®': '#582115'
        };

        return STEEL_COLORS[color as keyof typeof STEEL_COLORS] || '#ffffff';
    };

    const rafterColor = convertColorToHex(designConfig?.beams?.rafters?.color || '#ffffff');

    // Calculate thickness adjustment for gable rafters
    const defaultRoofThickness = 0.05;
    const thicknessAdjustment = actualRoofThickness ? (actualRoofThickness - defaultRoofThickness) * 0.5 : 0;
    const rafterBattenAdjustment = actualRoofThickness ? (actualRoofThickness - defaultRoofThickness) * 0.2 : 0;

    // Rafter material using consistent creation logic
    const rafterMaterial = createGableMaterial(rafterColor);

    // Get rafter dimensions from configuration
    const rafterType = designConfig?.beams?.rafters?.type || (frameType === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1');
    const rafterDimensions = getBeamDimensions(rafterType);

    // Calculate depth adjustment for gable rafters
    const gableRafterDepthAdjustment = -rafterDimensions.depth / 2;

    // Create rafters for gable roof - 4 corner rafters + extra internal rafters
    const rafterLength = slopedLength - 0.07; // Same length as panel width

    // Get extra rafters count from design config
    const extraRafters = Math.max(0, designConfig.beams?.rafters?.internalCount ?? 0);

    // Create corner rafters (4 total - 2 front, 2 back)
    const cornerRafterGeometry = new THREE.BoxGeometry(rafterDimensions.width, rafterDimensions.depth, rafterLength);
    cornerRafterGeometry.computeVertexNormals();

    // Front left rafter
    const frontLeftRafter = new THREE.Mesh(cornerRafterGeometry, rafterMaterial);
    const frontLeftRafterY = eaveHeight + (rafterLength / 2) * Math.sin(gableAngle) - 0.15 - rafterBattenAdjustment + gableRafterDepthAdjustment;
    frontLeftRafter.position.set(
        -panelGeomLength / 2 + 0.05,
        frontLeftRafterY,
        -halfSpan / 2
    );
    frontLeftRafter.rotation.set(-gableAngle, 0, 0);
    roofGroup.add(frontLeftRafter);

    // Front right rafter
    const frontRightRafter = new THREE.Mesh(cornerRafterGeometry, rafterMaterial);
    const frontRightRafterY = eaveHeight + (rafterLength / 2) * Math.sin(gableAngle) - 0.15 - rafterBattenAdjustment + gableRafterDepthAdjustment;
    frontRightRafter.position.set(
        panelGeomLength / 2 - 0.05,
        frontRightRafterY,
        -halfSpan / 2
    );
    frontRightRafter.rotation.set(-gableAngle, 0, 0);
    roofGroup.add(frontRightRafter);

    // Back left rafter
    const backLeftRafter = new THREE.Mesh(cornerRafterGeometry, rafterMaterial);
    const backLeftRafterY = eaveHeight + (rafterLength / 2) * Math.sin(gableAngle) - 0.15 - rafterBattenAdjustment + gableRafterDepthAdjustment;
    backLeftRafter.position.set(
        -panelGeomLength / 2 + 0.05,
        backLeftRafterY,
        halfSpan / 2
    );
    backLeftRafter.rotation.set(gableAngle, 0, 0);
    roofGroup.add(backLeftRafter);

    // Back right rafter
    const backRightRafter = new THREE.Mesh(cornerRafterGeometry, rafterMaterial);
    const backRightRafterY = eaveHeight + (rafterLength / 2) * Math.sin(gableAngle) - 0.15 - rafterBattenAdjustment + gableRafterDepthAdjustment;
    backRightRafter.position.set(
        panelGeomLength / 2 - 0.05,
        backRightRafterY,
        halfSpan / 2
    );
    backRightRafter.rotation.set(gableAngle, 0, 0);
    roofGroup.add(backRightRafter);

    // Create extra internal rafters if specified
    if (extraRafters > 0) {
        const internalRafterGeometry = new THREE.BoxGeometry(rafterDimensions.width, rafterDimensions.depth, rafterLength);
        internalRafterGeometry.computeVertexNormals();

        // Calculate positions for extra rafters (distributed evenly between corner rafters)
        const rafterSpacing = panelGeomLength / (extraRafters + 1);

        for (let i = 1; i <= extraRafters; i++) {
            const xPos = -panelGeomLength / 2 + i * rafterSpacing;

            // Front internal rafter
            const frontInternalRafter = new THREE.Mesh(internalRafterGeometry, rafterMaterial);
            const frontInternalRafterY = eaveHeight + (rafterLength / 2) * Math.sin(gableAngle) - 0.15 - rafterBattenAdjustment + gableRafterDepthAdjustment;
            frontInternalRafter.position.set(xPos, frontInternalRafterY, -halfSpan / 2);
            frontInternalRafter.rotation.set(-gableAngle, 0, 0);
            roofGroup.add(frontInternalRafter);

            // Back internal rafter
            const backInternalRafter = new THREE.Mesh(internalRafterGeometry, rafterMaterial);
            const backInternalRafterY = eaveHeight + (rafterLength / 2) * Math.sin(gableAngle) - 0.15 - rafterBattenAdjustment + gableRafterDepthAdjustment;
            backInternalRafter.position.set(xPos, backInternalRafterY, halfSpan / 2);
            backInternalRafter.rotation.set(gableAngle, 0, 0);
            roofGroup.add(backInternalRafter);
        }
    }
};

// Gable Battens function
export const createGableBattens = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    roofGroup: THREE.Group,
    panelGeomLength: number,
    ridgeHeight: number,
    actualRoofThickness?: number
): void => {
    // Check if beams layer is enabled
    const beamsLayer = designConfig.layers?.beamsAndPosts;
    if (!beamsLayer || beamsLayer === (false as any)) {
        return; // Don't create battens if layer is disabled
    }

    // Determine wireframe mode
    const isWireframe = beamsLayer === 'line';

    // Get frame type and texture for consistent material creation
    const frameType = designConfig?.frame?.type || 'Steel';
    const frameTexture = frameType === 'Timber' ? getTexture('Timber') : { map: null, normalMap: null };

    // Create material for gable battens (same logic as flat roof)
    const createGableMaterial = (color: string) => {
        return new THREE.MeshStandardMaterial({
            map: isWireframe ? null : frameTexture.map,
            normalMap: isWireframe ? null : frameTexture.normalMap,
            roughness: frameType === 'Timber' ? 0.5 : 0.2,
            metalness: frameType === 'Timber' ? 0 : 0.7,
            color: new THREE.Color(color),
            side: THREE.DoubleSide,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0,
            wireframe: isWireframe,
        });
    };

    // Get purlin color from design config and convert to hex (battens use purlin colors)
    const convertColorToHex = (color: string): string => {
        if (color.startsWith('#')) {
            return color; // Already a hex code
        }

        // Steel color mapping
        const STEEL_COLORS = {
            'Bright White / Thredbo White®': '#ffffff',
            'Off White / Surf Mist®': '#e3e3d8',
            'Smooth Cream / Classic Cream®': '#e8ddbc',
            'Merino / Paperbark®': '#c9c0a7',
            'Birch / Dune®': '#b0ada3',
            'Gull Grey / Shale Grey®': '#4a4945',
            'Armour Grey / Windspray®': '#989d8b',
            'Jasmin / Jasper®': '#6a6255',
            'Wallaroo / Wallaby®': '#7d7d78',
            'Basal / Basalt®': '#6dd670',
            'Slate Grey / Woodland Grey®': '#4d4e48',
            'Monolith / Monument®': '#333334',
            'Ebony / Night Sky®': '#030000',
            'Iron Grey / Ironstone®': '#3e444b',
            'Mountain Blue / Deep Ocean®': '#394052',
            'Caulfield Green / Cottage Green®': '#364c3e',
            'Mist Green / Pale Eucalypt®': '#7d856d',
            'Heritage Red / Manor Red®': '#582115'
        };

        return STEEL_COLORS[color as keyof typeof STEEL_COLORS] || '#ffffff';
    };

    const purlinColor = convertColorToHex(designConfig?.beams?.purlins?.color || '#ffffff');

    // Calculate thickness adjustment for gable battens
    const defaultRoofThickness = 0.05;
    const thicknessAdjustment = actualRoofThickness ? (actualRoofThickness - defaultRoofThickness) * 0.5 : 0;
    const rafterBattenAdjustment = actualRoofThickness ? (actualRoofThickness - defaultRoofThickness) * 0.2 : 0;

    // Batten material using consistent creation logic
    const battenMaterial = createGableMaterial(purlinColor);

    // Get purlin/batten dimensions from configuration
    const purlinType = (designConfig?.beams?.purlins as any)?.type || (frameType === 'Timber' ? 'Timber Beam - 70x45' : 'Steel Beam - 100x65x1');
    const purlinDimensions = getBeamDimensions(purlinType);

    // Calculate depth adjustment for gable battens
    const gableBattenDepthAdjustment = -purlinDimensions.depth / 2;

    // Create batten below ridge connecting all 4 rafters
    const battenGeometry = new THREE.BoxGeometry(panelGeomLength, purlinDimensions.width, purlinDimensions.depth);
    battenGeometry.computeVertexNormals();
    const batten = new THREE.Mesh(battenGeometry, battenMaterial);

    // Position batten below ridge, connecting all rafters
    const battenY = ridgeHeight - 0.07 - rafterBattenAdjustment + gableBattenDepthAdjustment; // Below ridge with thickness adjustment
    batten.position.set(0, battenY, 0);
    roofGroup.add(batten);
};
