import * as THREE from 'three';
import { Element } from './Types';
import { createRectElement } from './Utils';

export const drawBeamsAndPosts = (
    scene: THREE.Scene,
    designConfig: any,
    modelCenterX: number,
    modelCenterY: number,
    designWidth: number,
    designHeight: number,
    scale: number,
    elements: Element[],
    hoveredElement?: string
) => {
    if (!designConfig.layers.beamsAndPosts || designConfig.layers.beamsAndPosts === false) return;

    // Get colors from design config (same as 3D canvas)
    const postsColor = designConfig?.beams?.posts?.color || '#ffffff';
    const fasciaColor = designConfig?.beams?.fascia?.color || '#ffffff';
    const purlinsColor = designConfig?.beams?.purlins?.color || '#ffffff';
    const raftersColor = designConfig?.beams?.rafters?.color || '#ffffff';

    const roofType = designConfig?.shape?.roofType || 'Flat Roof';
    const frameType = designConfig?.frame?.type || 'Steel';

    // Posts (corner posts)
    const postSize = 0.1 * scale;
    const posts = [
        { x: modelCenterX, y: modelCenterY },
        { x: modelCenterX, y: modelCenterY + designHeight * scale },
        { x: modelCenterX + designWidth * scale, y: modelCenterY },
        { x: modelCenterX + designWidth * scale, y: modelCenterY + designHeight * scale },
    ];
    
    posts.forEach((pos, index) => {
        const postElement = createRectElement(
            scene,
            `post-${index}`,
            'post',
            pos.x - postSize / 2,
            pos.y - postSize / 2,
            postSize,
            postSize,
            postsColor,
            '#d0d0d0',
            hoveredElement
        );
        elements.push(postElement);
    });

    // Fascia Beams along length (front and back)
    const beamThickness = 0.1 * scale;
    const beamsAlongLength = [
        { x: modelCenterX, y: modelCenterY, width: designWidth * scale, height: beamThickness },
        { x: modelCenterX, y: modelCenterY + designHeight * scale - beamThickness, width: designWidth * scale, height: beamThickness },
    ];
    
    beamsAlongLength.forEach((beam, index) => {
        const beamElement = createRectElement(
            scene,
            `fascia-length-${index}`,
            'fascia',
            beam.x,
            beam.y,
            beam.width,
            beam.height,
            fasciaColor,
            '#d0d0d0',
            hoveredElement
        );
        elements.push(beamElement);
    });

    // Fascia Beams along width (left and right)
    const beamsAlongWidth = [
        { x: modelCenterX, y: modelCenterY, width: beamThickness, height: designHeight * scale },
        { x: modelCenterX + designWidth * scale - beamThickness, y: modelCenterY, width: beamThickness, height: designHeight * scale },
    ];
    
    beamsAlongWidth.forEach((beam, index) => {
        const beamElement = createRectElement(
            scene,
            `fascia-width-${index}`,
            'fascia',
            beam.x,
            beam.y,
            beam.width,
            beam.height,
            fasciaColor,
            '#d0d0d0',
            hoveredElement
        );
        elements.push(beamElement);
    });

    // Rafters - Only show for Flat Roof
    if (roofType === 'Flat Roof') {
        const defaultRafterCount = frameType === 'Timber' ? 5 : 1;
        const extraRafters = Math.max(0, designConfig.beams?.rafters?.internalCount ?? 0);
        const rafterCount = defaultRafterCount + extraRafters;
        
        // Calculate rafter positions (along width)
        const rafterSpacing = designWidth * scale / (rafterCount + 1);
        const rafterThickness = 0.05 * scale;
        const rafterLength = designHeight * scale - 0.09 * scale; // Same as 3D canvas
        
        for (let i = 1; i <= rafterCount; i++) {
            const xPos = modelCenterX + i * rafterSpacing;
            const rafterElement = createRectElement(
                scene,
                `rafter-${i}`,
                'rafter',
                xPos - rafterThickness / 2,
                modelCenterY + 0.045 * scale, // Offset to match 3D positioning
                rafterThickness,
                rafterLength,
                raftersColor,
                '#d0d0d0',
                hoveredElement
            );
            elements.push(rafterElement);
        }
    }

    // Battens/Purlins - Only show for Flat Roof
    if (roofType === 'Flat Roof') {
        const defaultBattenCount = frameType === 'Timber' ? 8 : 1;
        const extraBattens = Math.max(0, designConfig.beams?.purlins?.extraRows ?? 0);
        let battenCount = defaultBattenCount + extraBattens;
        
        // Calculate batten positions (along length)
        const battenSpacing = designHeight * scale / (battenCount + 1);
        const battenThickness = 0.05 * scale;
        const battenLength = designWidth * scale - 0.09 * scale; // Same as 3D canvas
        
        for (let i = 1; i <= battenCount; i++) {
            const yPos = modelCenterY + i * battenSpacing;
            const battenElement = createRectElement(
                scene,
                `batten-${i}`,
                'batten',
                modelCenterX + 0.045 * scale, // Offset to match 3D positioning
                yPos - battenThickness / 2,
                battenLength,
                battenThickness,
                purlinsColor,
                '#d0d0d0',
                hoveredElement
            );
            elements.push(battenElement);
        }
    }

    // Gable Rafters - Only show for Gable Roof
    if (roofType === 'Gable Roof') {
        const extraRafters = Math.max(0, designConfig.beams?.rafters?.internalCount ?? 0);
        const rafterCount = 4 + extraRafters * 2; // 4 corner rafters + extra internal rafters
        
        // Calculate rafter positions
        const rafterSpacing = designWidth * scale / (extraRafters + 1);
        const rafterThickness = 0.05 * scale;
        const rafterLength = designHeight * scale - 0.07 * scale; // Same as 3D canvas
        
        // Corner rafters (4 total)
        const cornerRafters = [
            { x: modelCenterX, y: modelCenterY }, // Front left
            { x: modelCenterX + designWidth * scale, y: modelCenterY }, // Front right
            { x: modelCenterX, y: modelCenterY + designHeight * scale }, // Back left
            { x: modelCenterX + designWidth * scale, y: modelCenterY + designHeight * scale }, // Back right
        ];
        
        cornerRafters.forEach((pos, index) => {
            const rafterElement = createRectElement(
                scene,
                `gable-rafter-corner-${index}`,
                'gable-rafter',
                pos.x - rafterThickness / 2,
                pos.y - rafterThickness / 2,
                rafterThickness,
                rafterThickness,
                raftersColor,
                '#d0d0d0',
                hoveredElement
            );
            elements.push(rafterElement);
        });
        
        // Extra internal rafters
        for (let i = 1; i <= extraRafters; i++) {
            const xPos = modelCenterX + i * rafterSpacing;
            
            // Front internal rafter
            const frontRafterElement = createRectElement(
                scene,
                `gable-rafter-front-${i}`,
                'gable-rafter',
                xPos - rafterThickness / 2,
                modelCenterY - rafterThickness / 2,
                rafterThickness,
                rafterThickness,
                raftersColor,
                '#d0d0d0',
                hoveredElement
            );
            elements.push(frontRafterElement);
            
            // Back internal rafter
            const backRafterElement = createRectElement(
                scene,
                `gable-rafter-back-${i}`,
                'gable-rafter',
                xPos - rafterThickness / 2,
                modelCenterY + designHeight * scale - rafterThickness / 2,
                rafterThickness,
                rafterThickness,
                raftersColor,
                '#d0d0d0',
                hoveredElement
            );
            elements.push(backRafterElement);
        }
    }

    // Gable Battens - Only show for Gable Roof (one batten connecting all rafters)
    if (roofType === 'Gable Roof') {
        const battenThickness = 0.05 * scale;
        const battenLength = designWidth * scale;
        const battenWidth = 0.07 * scale;
        
        const battenElement = createRectElement(
            scene,
            'gable-batten',
            'gable-batten',
            modelCenterX,
            modelCenterY + designHeight * scale / 2 - battenWidth / 2,
            battenLength,
            battenWidth,
            purlinsColor,
            '#d0d0d0',
            hoveredElement
        );
        elements.push(battenElement);
    }
}; 