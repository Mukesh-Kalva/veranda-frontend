import * as THREE from 'three';
import { Element } from './Types';
import { COLOR_MAP, ROOF_SHEET_WIDTHS, darkenColor, createRectElement } from './Utils';

export const drawRoof = (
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
    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || designConfig.roofing.color || '#ff99cc';
    const roofOpacity = 0.5;
    const roofType = designConfig?.shape?.roofType || 'Flat Roof';

    // Handle orientation-based dimension swapping (same logic as 3D canvas)
    const orientation = designConfig.shape.orientation;
    let actualWidth = designWidth;
    let actualHeight = designHeight;
    let rotationAngle = 0;

    // For parallel orientations, swap dimensions and apply rotation
    if (orientation === 'Parallel Left') {
        actualWidth = designHeight;
        actualHeight = designWidth;
        rotationAngle = Math.PI / 2; // 90 degrees
    } else if (orientation === 'Parallel Right') {
        actualWidth = designHeight;
        actualHeight = designWidth;
        rotationAngle = -Math.PI / 2; // -90 degrees
    }

    // Handle Gable Roof differently
    if (roofType === 'Gable Roof') {
        drawGableRoof(scene, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, scale, elements, hoveredElement);
        return;
    }

    // Create roof group for proper rotation
    const roofGroup = new THREE.Group();
    const centerX = modelCenterX + (designWidth * scale) / 2;
    const centerY = modelCenterY + (designHeight * scale) / 2;
    roofGroup.position.set(centerX, centerY, 0);
    roofGroup.rotation.z = rotationAngle;

    // Draw the roof area (main fill) - positioned relative to the group
    const roofGeometry = new THREE.PlaneGeometry(actualWidth * scale, actualHeight * scale);
    const roofMaterial = new THREE.MeshBasicMaterial({
        color: roofColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: roofOpacity,
    });
    const roofMesh = new THREE.Mesh(roofGeometry, roofMaterial);
    roofMesh.position.set(0, 0, 0); // Position relative to group center
    roofGroup.add(roofMesh);

    // Draw roof panel lines (orientation-aware, use a slightly darker version of the roof color)
    const sheetType = designConfig.roofing.roofsheetType;
    const sheetWidth = ROOF_SHEET_WIDTHS[sheetType as keyof typeof ROOF_SHEET_WIDTHS] || 1000; // default to 1000mm if not found
    const sheetWidthM = sheetWidth / 1000; // Convert to meters

    // Get sheet laying direction from design config (same as 3D canvas)
    const layingDirection = designConfig.roofing.laying || 'Auto';

    // Calculate panel layout using actual dimensions (same logic as 3D canvas)
    const fullPanelsNeeded = Math.floor(actualWidth / sheetWidthM);
    const remainingWidth = actualWidth - (fullPanelsNeeded * sheetWidthM);
    const needsFractionalPanel = remainingWidth > 0.001; // Account for floating point precision
    const totalPanels = fullPanelsNeeded + (needsFractionalPanel ? 1 : 0);

    // Determine panel placement strategy based on laying direction
    const useLeftLaying = layingDirection === 'Auto' || layingDirection === 'Left';
    const useRightLaying = layingDirection === 'Right';

    // Log plan view panel calculations
    console.log('=== PLAN VIEW PANEL CALCULATIONS ===');
    console.log('Orientation:', orientation);
    console.log('Original frame width:', designWidth * 1000, 'mm');
    console.log('Original frame height:', designHeight * 1000, 'mm');
    console.log('Actual width (for panels):', actualWidth * 1000, 'mm');
    console.log('Actual height (for panels):', actualHeight * 1000, 'mm');
    console.log('Sheet width:', sheetWidthM * 1000, 'mm');
    console.log('Laying direction:', layingDirection);
    console.log('Use left laying:', useLeftLaying);
    console.log('Use right laying:', useRightLaying);
    console.log('Full panels needed:', fullPanelsNeeded);
    console.log('Needs fractional panel:', needsFractionalPanel);
    console.log('Fractional panel width:', remainingWidth * 1000, 'mm');
    console.log('Total panels:', totalPanels);

    // Special highlight for fractional panels in plan view
    if (needsFractionalPanel) {
        console.log('🔧 PLAN VIEW: FRACTIONAL PANEL DETECTED!');
        console.log(`   Actual width: ${(actualWidth * 1000).toFixed(1)}mm`);
        console.log(`   Sheet width: ${(sheetWidthM * 1000).toFixed(1)}mm`);
        console.log(`   Full panels: ${fullPanelsNeeded} × ${(sheetWidthM * 1000).toFixed(1)}mm = ${(fullPanelsNeeded * sheetWidthM * 1000).toFixed(1)}mm`);
        console.log(`   Remaining: ${(remainingWidth * 1000).toFixed(1)}mm (this will be the cut panel)`);
        if (useLeftLaying) {
            console.log(`   Cut panel separation line will be drawn at the START (leftmost position)`);
        } else {
            console.log(`   Cut panel separation line will be drawn at the END (rightmost position)`);
        }
    } else {
        console.log('✅ PLAN VIEW: NO FRACTIONAL PANEL NEEDED - Frame divides evenly by sheet width');
    }

    const panelLineMaterial = new THREE.LineBasicMaterial({ color: `#${darkenColor(roofColor, 0.25)}` });

    // Draw panel separation lines based on orientation and laying direction
    console.log('Drawing panel separation lines:');
    console.log(`  Panel layout starts at: ${(-actualWidth * scale / 2).toFixed(1)}px`);
    console.log(`  Panel layout ends at: ${(actualWidth * scale / 2).toFixed(1)}px`);

    if (useLeftLaying) {
        // LEFT LAYING: Start from left, cut panel at start
        let currentX = -(actualWidth * scale) / 2;

        // Draw full panel separation lines from left to right
        for (let i = 0; i < fullPanelsNeeded; i++) {
            currentX += sheetWidthM * scale;
            console.log(`  ✅ Full panel ${i + 1} separation line at: ${(currentX / scale).toFixed(1)}mm (from LEFT)`);
            const points = [
                new THREE.Vector3(currentX, -(actualHeight * scale) / 2, 1),
                new THREE.Vector3(currentX, (actualHeight * scale) / 2, 1),
            ];
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, panelLineMaterial);
            roofGroup.add(line);
        }

        // Note: For left laying, we don't need an additional cut panel separation line
        // because the cut panel is at the start and doesn't need a separation line
        if (needsFractionalPanel) {
            console.log(`  🔧 Cut panel is at the LEFT START of frame (no additional separation line needed)`);
        }
    } else {
        // RIGHT LAYING: Start from right, cut panel at end
        let currentX = (actualWidth * scale) / 2;

        // Draw full panel separation lines from right to left
        for (let i = 0; i < fullPanelsNeeded; i++) {
            currentX -= sheetWidthM * scale;
            console.log(`  ✅ Full panel ${i + 1} separation line at: ${(currentX / scale).toFixed(1)}mm (from RIGHT)`);
            const points = [
                new THREE.Vector3(currentX, -(actualHeight * scale) / 2, 1),
                new THREE.Vector3(currentX, (actualHeight * scale) / 2, 1),
            ];
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, panelLineMaterial);
            roofGroup.add(line);
        }

        // If there's a fractional panel, draw a line at the end (rightmost position)
        if (needsFractionalPanel) {
            const endX = (actualWidth * scale) / 2;
            console.log(`  🔧 Cut panel separation line at: ${(endX / scale).toFixed(1)}mm (at RIGHT END of frame)`);
            const points = [
                new THREE.Vector3(endX, -(actualHeight * scale) / 2, 1),
                new THREE.Vector3(endX, (actualHeight * scale) / 2, 1),
            ];
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geometry, panelLineMaterial);
            roofGroup.add(line);
        }
    }

    // Draw professional borders with proper line weights
    const borderMaterial = new THREE.LineBasicMaterial({
        color: '#1a1a1a',
        linewidth: 3,
        transparent: true,
        opacity: 0.9
    });

    // Top border
    let borderPoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, -(actualHeight * scale) / 2, 2),
        new THREE.Vector3((actualWidth * scale) / 2, -(actualHeight * scale) / 2, 2),
    ];
    let borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
    roofGroup.add(new THREE.Line(borderGeometry, borderMaterial));

    // Bottom border
    borderPoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, (actualHeight * scale) / 2, 2),
        new THREE.Vector3((actualWidth * scale) / 2, (actualHeight * scale) / 2, 2),
    ];
    borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
    roofGroup.add(new THREE.Line(borderGeometry, borderMaterial));

    // Left border
    borderPoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, -(actualHeight * scale) / 2, 2),
        new THREE.Vector3(-(actualWidth * scale) / 2, (actualHeight * scale) / 2, 2),
    ];
    borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
    roofGroup.add(new THREE.Line(borderGeometry, borderMaterial));

    // Right border
    borderPoints = [
        new THREE.Vector3((actualWidth * scale) / 2, -(actualHeight * scale) / 2, 2),
        new THREE.Vector3((actualWidth * scale) / 2, (actualHeight * scale) / 2, 2),
    ];
    borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
    roofGroup.add(new THREE.Line(borderGeometry, borderMaterial));

    // Draw dynamic slope direction indicator based on orientation and fall direction
    const reverseFall = designConfig.shape.reverseFall;
    const pitchAngle = designConfig.shape.dimensions.pitchAngle;

    const arrowMaterial = new THREE.LineBasicMaterial({
        color: '#2c3e50',
        linewidth: 2,
        transparent: true,
        opacity: 0.8
    });

    let arrowStartX, arrowStartY, arrowEndX, arrowEndY;
    let arrowHead1X, arrowHead1Y, arrowHead2X, arrowHead2Y;

    // For parallel orientations, we need to compensate for the group rotation
    // The arrow should point in the direction relative to the original frame, not the rotated frame
    if (orientation === 'Projection') {
        // Projection orientation: arrow points up (normal) or down (reverse fall)
        const centerX = 0; // Relative to group center
        const centerY = 0; // Relative to group center
        const arrowLength = Math.min(designHeight * scale * 0.3, 60); // Use original dimensions

        if (reverseFall) {
            // Reverse fall: arrow points down
            arrowStartX = centerX;
            arrowStartY = centerY - arrowLength / 2;
            arrowEndX = centerX;
            arrowEndY = centerY + arrowLength / 2;
            // Arrow head pointing down
            arrowHead1X = arrowEndX - 15;
            arrowHead1Y = arrowEndY - 20;
            arrowHead2X = arrowEndX + 15;
            arrowHead2Y = arrowEndY - 20;
        } else {
            // Normal fall: arrow points up
            arrowStartX = centerX;
            arrowStartY = centerY + arrowLength / 2;
            arrowEndX = centerX;
            arrowEndY = centerY - arrowLength / 2;
            // Arrow head pointing up
            arrowHead1X = arrowEndX - 15;
            arrowHead1Y = arrowEndY + 20;
            arrowHead2X = arrowEndX + 15;
            arrowHead2Y = arrowEndY + 20;
        }
    } else if (orientation === 'Parallel Left') {
        // Parallel Left: arrow should point left relative to original frame
        // Since the group is rotated 90 degrees, we need to draw the arrow as if it points "down" in the rotated space
        // which will appear as "left" in the original frame
        const centerX = 0; // Relative to group center
        const centerY = 0; // Relative to group center
        const arrowLength = Math.min(designWidth * scale * 0.3, 60); // Use original width for length

        arrowStartX = centerX;
        arrowStartY = centerY - arrowLength / 2; // Start from top in rotated space
        arrowEndX = centerX;
        arrowEndY = centerY + arrowLength / 2; // End at bottom in rotated space
        // Arrow head pointing down in rotated space (which appears as left in original frame)
        arrowHead1X = arrowEndX - 15;
        arrowHead1Y = arrowEndY - 20;
        arrowHead2X = arrowEndX + 15;
        arrowHead2Y = arrowEndY - 20;
    } else if (orientation === 'Parallel Right') {
        // Parallel Right: arrow should point right relative to original frame
        // Since the group is rotated -90 degrees, we need to draw the arrow as if it points "down" in the rotated space
        // which will appear as "right" in the original frame
        const centerX = 0; // Relative to group center
        const centerY = 0; // Relative to group center
        const arrowLength = Math.min(designWidth * scale * 0.3, 60); // Use original width for length

        arrowStartX = centerX;
        arrowStartY = centerY - arrowLength / 2; // Start from top in rotated space
        arrowEndX = centerX;
        arrowEndY = centerY + arrowLength / 2; // End at bottom in rotated space
        // Arrow head pointing down in rotated space (which appears as right in original frame)
        arrowHead1X = arrowEndX - 15;
        arrowHead1Y = arrowEndY - 20;
        arrowHead2X = arrowEndX + 15;
        arrowHead2Y = arrowEndY - 20;
    } else {
        // Default to projection down
        const centerX = 0; // Relative to group center
        const centerY = 0; // Relative to group center
        const arrowLength = Math.min(designHeight * scale * 0.3, 60); // Use original dimensions

        arrowStartX = centerX;
        arrowStartY = centerY - arrowLength / 2;
        arrowEndX = centerX;
        arrowEndY = centerY + arrowLength / 2;
        // Arrow head pointing down
        arrowHead1X = arrowEndX - 15;
        arrowHead1Y = arrowEndY - 20;
        arrowHead2X = arrowEndX + 15;
        arrowHead2Y = arrowEndY - 20;
    }

    // Main arrow line
    const arrowGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(arrowStartX, arrowStartY, 3),
        new THREE.Vector3(arrowEndX, arrowEndY, 3),
    ]);
    roofGroup.add(new THREE.Line(arrowGeometry, arrowMaterial));

    // Arrow head
    const arrowHeadGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(arrowEndX, arrowEndY, 3),
        new THREE.Vector3(arrowHead1X, arrowHead1Y, 3),
        new THREE.Vector3(arrowEndX, arrowEndY, 3),
        new THREE.Vector3(arrowHead2X, arrowHead2Y, 3),
    ]);
    roofGroup.add(new THREE.Line(arrowHeadGeometry, arrowMaterial));

    // Add the roof group to the scene
    scene.add(roofGroup);

    // Roof group is already added to scene above
    // All roof elements (mesh, panel lines, borders, slope indicator) are now part of the roofGroup
};

// Draw Gable Roof in 2D plan view
const drawGableRoof = (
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
    const roofColor = COLOR_MAP[designConfig.roofing.color as keyof typeof COLOR_MAP] || designConfig.roofing.color || '#ff99cc';
    const roofOpacity = 0.5;
    const orientation = designConfig.shape.orientation;

    // Handle orientation-based dimension swapping for gable roof
    let actualWidth = designWidth;
    let actualHeight = designHeight;
    let rotationAngle = 0;

    // For parallel orientations, swap dimensions and apply rotation
    if (orientation === 'Parallel') {
        actualWidth = designHeight;
        actualHeight = designWidth;
        rotationAngle = Math.PI / 2; // 90 degrees
    }

    // Create roof group for proper rotation
    const roofGroup = new THREE.Group();
    const centerX = modelCenterX + (designWidth * scale) / 2;
    const centerY = modelCenterY + (designHeight * scale) / 2;
    roofGroup.position.set(centerX, centerY, 0);
    roofGroup.rotation.z = rotationAngle;

    // Draw the main roof area (rectangular base)
    const roofGeometry = new THREE.PlaneGeometry(actualWidth * scale, actualHeight * scale);
    const roofMaterial = new THREE.MeshBasicMaterial({
        color: roofColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: roofOpacity,
    });
    const roofMesh = new THREE.Mesh(roofGeometry, roofMaterial);
    roofMesh.position.set(0, 0, 0);
    roofGroup.add(roofMesh);

    // Draw ridge line (center line for gable roof)
    const ridgeMaterial = new THREE.LineBasicMaterial({
        color: darkenColor(roofColor, 0.3),
        linewidth: 3,
        transparent: true,
        opacity: 0.8
    });

    // Ridge line runs along the length of the roof
    const ridgePoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, 0, 1),
        new THREE.Vector3((actualWidth * scale) / 2, 0, 1),
    ];
    const ridgeGeometry = new THREE.BufferGeometry().setFromPoints(ridgePoints);
    roofGroup.add(new THREE.Line(ridgeGeometry, ridgeMaterial));

    // Draw gable end lines (triangular ends)
    const gableEndMaterial = new THREE.LineBasicMaterial({
        color: darkenColor(roofColor, 0.4),
        linewidth: 2,
        transparent: true,
        opacity: 0.7
    });

    // Left gable end (triangle)
    const leftGablePoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, -(actualHeight * scale) / 2, 1),
        new THREE.Vector3(-(actualWidth * scale) / 2, 0, 1),
        new THREE.Vector3(-(actualWidth * scale) / 2, (actualHeight * scale) / 2, 1),
    ];
    const leftGableGeometry = new THREE.BufferGeometry().setFromPoints(leftGablePoints);
    roofGroup.add(new THREE.Line(leftGableGeometry, gableEndMaterial));

    // Right gable end (triangle)
    const rightGablePoints = [
        new THREE.Vector3((actualWidth * scale) / 2, -(actualHeight * scale) / 2, 1),
        new THREE.Vector3((actualWidth * scale) / 2, 0, 1),
        new THREE.Vector3((actualWidth * scale) / 2, (actualHeight * scale) / 2, 1),
    ];
    const rightGableGeometry = new THREE.BufferGeometry().setFromPoints(rightGablePoints);
    roofGroup.add(new THREE.Line(rightGableGeometry, gableEndMaterial));

    // Draw professional borders
    const borderMaterial = new THREE.LineBasicMaterial({
        color: '#1a1a1a',
        linewidth: 3,
        transparent: true,
        opacity: 0.9
    });

    // Top and bottom borders
    let borderPoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, -(actualHeight * scale) / 2, 2),
        new THREE.Vector3((actualWidth * scale) / 2, -(actualHeight * scale) / 2, 2),
    ];
    let borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
    roofGroup.add(new THREE.Line(borderGeometry, borderMaterial));

    borderPoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, (actualHeight * scale) / 2, 2),
        new THREE.Vector3((actualWidth * scale) / 2, (actualHeight * scale) / 2, 2),
    ];
    borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
    roofGroup.add(new THREE.Line(borderGeometry, borderMaterial));

    // Draw gable roof panel fall arrows (two arrows pointing away from ridge)
    const pitchAngle = designConfig.shape.dimensions.pitchAngle;
    const reverseFall = designConfig.shape.reverseFall;

    const arrowMaterial = new THREE.LineBasicMaterial({
        color:' #2c3e50', 
        linewidth: 4,
        transparent: true,
        opacity: 0.9
    });

    // Arrow dimensions
    const arrowLength = Math.min(actualHeight * scale * 0.25, 50);
    const arrowHeadSize = 15;

    // Top panel arrow (pointing upward, away from ridge)
    const topArrowStartX = 0;
    const topArrowStartY = -(actualHeight * scale) / 4; // Center of top panel
    const topArrowEndX = 0;
    const topArrowEndY = topArrowStartY - arrowLength; // Pointing up

    // Bottom panel arrow (pointing downward, away from ridge)
    const bottomArrowStartX = 0;
    const bottomArrowStartY = (actualHeight * scale) / 4; // Center of bottom panel
    const bottomArrowEndX = 0;
    const bottomArrowEndY = bottomArrowStartY + arrowLength; // Pointing down

    // Draw top arrow (pointing upward)
    const topArrowGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(topArrowStartX, topArrowStartY, 3),
        new THREE.Vector3(topArrowEndX, topArrowEndY, 3),
    ]);
    roofGroup.add(new THREE.Line(topArrowGeometry, arrowMaterial));

    // Top arrow head (pointing upward)
    const topArrowHeadGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(topArrowEndX, topArrowEndY, 3),
        new THREE.Vector3(topArrowEndX - arrowHeadSize/2, topArrowEndY + arrowHeadSize, 3),
        new THREE.Vector3(topArrowEndX, topArrowEndY, 3),
        new THREE.Vector3(topArrowEndX + arrowHeadSize/2, topArrowEndY + arrowHeadSize, 3),
    ]);
    roofGroup.add(new THREE.Line(topArrowHeadGeometry, arrowMaterial));

    // Draw bottom arrow (pointing downward)
    const bottomArrowGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(bottomArrowStartX, bottomArrowStartY, 3),
        new THREE.Vector3(bottomArrowEndX, bottomArrowEndY, 3),
    ]);
    roofGroup.add(new THREE.Line(bottomArrowGeometry, arrowMaterial));

    // Bottom arrow head (pointing downward)
    const bottomArrowHeadGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(bottomArrowEndX, bottomArrowEndY, 3),
        new THREE.Vector3(bottomArrowEndX - arrowHeadSize/2, bottomArrowEndY - arrowHeadSize, 3),
        new THREE.Vector3(bottomArrowEndX, bottomArrowEndY, 3),
        new THREE.Vector3(bottomArrowEndX + arrowHeadSize/2, bottomArrowEndY - arrowHeadSize, 3),
    ]);
    roofGroup.add(new THREE.Line(bottomArrowHeadGeometry, arrowMaterial));

    // Draw gable rafters and batten if beams layer is enabled
    const beamsLayer = designConfig.layers?.beamsAndPosts;
    console.log('Gable roof beams layer:', beamsLayer);
    console.log('Design config layers:', designConfig.layers);

    // Always draw rafters for gable roofs (force enable)
    console.log('Drawing gable rafters and batten (forced)');
    drawGableRaftersAndBatten(roofGroup, designConfig, actualWidth, actualHeight, scale, elements, hoveredElement);

    // Add pitch angle label
    const labelCenterX = modelCenterX + (designWidth * scale) / 2;
    const labelCenterY = modelCenterY + (designHeight * scale) / 2;

    const textElement = {
        id: 'gable-pitch-angle-label',
        type: 'pitch-label',
        x: labelCenterX + 30,
        y: labelCenterY,
        text: `${pitchAngle}°`,
        color: '#2c3e50',
        fontSize: 14
    };
    elements.push(textElement as any);

    // Add the roof group to the scene
    scene.add(roofGroup);
};

// Draw Gable Rafters and Batten in 2D plan view
const drawGableRaftersAndBatten = (
    roofGroup: THREE.Group,
    designConfig: any,
    actualWidth: number,
    actualHeight: number,
    scale: number,
    elements: Element[],
    hoveredElement?: string
) => {
    console.log('drawGableRaftersAndBatten called');
    console.log('Design config beams:', designConfig?.beams);

    // Get colors from design config
    const raftersColor = designConfig?.beams?.rafters?.color || '#2c3e50'; // Default to dark color for visibility
    const purlinsColor = designConfig?.beams?.purlins?.color || '#2c3e50'; // Default to dark color for visibility

    console.log('Rafters color:', raftersColor);
    console.log('Purlins color:', purlinsColor);

    // Determine wireframe mode
    const isWireframe = designConfig.layers?.beamsAndPosts === 'line';

    // Rafter and batten materials
    const rafterMaterial = new THREE.LineBasicMaterial({
        color: isWireframe ? '#2c3e50' : raftersColor,
        linewidth: 4,
        transparent: false,
        opacity: 1.0
    });

    const battenMaterial = new THREE.LineBasicMaterial({
        color: isWireframe ? '#2c3e50' : purlinsColor,
        linewidth: 4,
        transparent: false,
        opacity: 1.0
    });

    // Get total rafters count from design config (including internal rafters)
    const totalRafters = Math.max(2, (designConfig.beams?.rafters?.internalCount ?? 1) + 2); // At least 2 corner rafters + internal rafters

    // Draw all rafters evenly spaced across the width
    const rafterThickness = 0.08 * scale; // Increased thickness for better visibility
    const rafterSpacing = (actualWidth * scale) / (totalRafters - 1);

    console.log(`Drawing ${totalRafters} gable rafters with spacing: ${(rafterSpacing / scale).toFixed(1)}mm`);

    // Draw all rafters from left to right
    for (let i = 0; i < totalRafters; i++) {
        const xPos = -(actualWidth * scale) / 2 + i * rafterSpacing;

        // Each rafter runs vertically from top to bottom
        const rafterPoints = [
            new THREE.Vector3(xPos, -(actualHeight * scale) / 2, 1),
            new THREE.Vector3(xPos, (actualHeight * scale) / 2, 1),
        ];
        const rafterGeometry = new THREE.BufferGeometry().setFromPoints(rafterPoints);
        roofGroup.add(new THREE.Line(rafterGeometry, rafterMaterial));

        console.log(`  Rafter ${i + 1}: x = ${(xPos / scale).toFixed(1)}mm`);
    }

    // Draw batten (horizontal line connecting all rafters)
    const battenThickness = 0.07 * scale;
    const battenPoints = [
        new THREE.Vector3(-(actualWidth * scale) / 2, 0, 2),
        new THREE.Vector3((actualWidth * scale) / 2, 0, 2),
    ];
    const battenGeometry = new THREE.BufferGeometry().setFromPoints(battenPoints);
    roofGroup.add(new THREE.Line(battenGeometry, battenMaterial));

    // Add all rafter elements to the elements array for interaction
    const rafterElements = [];
    for (let i = 0; i < totalRafters; i++) {
        const xPos = -(actualWidth * scale) / 2 + i * rafterSpacing;
        rafterElements.push({
            id: `gable-rafter-${i + 1}`,
            type: 'gable-rafter',
            x: xPos,
            y: -(actualHeight * scale) / 2,
            width: rafterThickness,
            height: actualHeight * scale
        });
    }

    rafterElements.forEach(rafter => {
        elements.push(rafter as any);
    });

    // Add batten element
    const battenElement = {
        id: 'gable-batten',
        type: 'gable-batten',
        x: -(actualWidth * scale) / 2,
        y: -battenThickness / 2,
        width: actualWidth * scale,
        height: battenThickness
    };
    elements.push(battenElement as any);
};
