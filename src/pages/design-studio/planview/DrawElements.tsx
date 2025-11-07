import * as THREE from 'three';
import { DrawContext, Element } from './Types';
import { drawGrid } from './Grid';
import { drawRoof } from './Roof';
import { drawFloor } from './Floor';
import { drawWall } from './Wall';
import { drawEave } from './Eave';
import { drawBeamsAndPosts } from './BeamsAndPosts';
import { drawGuttersAndDownpipes } from './GuttersAndDownpipes';
import { drawFall } from './Fall';
import { drawLabels } from './Labels';

function darkenColor(hex, amount = 0.2) {
    // Simple darken: reduce each RGB channel
    if (!hex) return '#888888';
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
    let num = parseInt(c, 16);
    let r = Math.max(0, ((num >> 16) & 0xff) * (1 - amount));
    let g = Math.max(0, ((num >> 8) & 0xff) * (1 - amount));
    let b = Math.max(0, (num & 0xff) * (1 - amount));
    return (1 << 24 | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

export const drawElements = (drawContext: DrawContext) => {
    const { scene, designConfig, canvasWidth, canvasHeight, zoom, offsetX, offsetY, hoveredElement, showLabels, elements, measurementLines } = drawContext;

    const designWidth = designConfig.shape.dimensions.width / 1000; // in meters (6m)
    const designHeight = designConfig.shape.dimensions.length / 1000; // in meters (5m)
    const eaveWidth = (designConfig.roof.eaveWidth || 0) / 1000; // in meters
    const wallThickness = 0.1; // in meters
    const totalWidth = designWidth + eaveWidth;

    // Adjust scale based on zoom
    const scaleX = (canvasWidth / ((totalWidth + 0.4) * 1000)) * zoom;
    const scaleY = (canvasHeight / ((designHeight + 0.4) * 1000)) * zoom;
    const scale = Math.min(scaleX, scaleY) * 1000; // Scale to pixels
    const canvasOffsetX = (canvasWidth - totalWidth * scale) / 2 + offsetX;
    const canvasOffsetY = (canvasHeight - designHeight * scale) / 2 + offsetY;

    // Clear scene
    while (scene.children.length > 0) {
        scene.remove(scene.children[0]);
    }

    // Reset elements array
    elements.length = 0;

    // Draw professional grid
    drawGrid(scene, canvasWidth, canvasHeight, scale);

    // Create a model group that can be moved independently
    const modelGroup = new THREE.Group();
    modelGroup.position.set(canvasOffsetX, canvasOffsetY, 0);
    scene.add(modelGroup);

    // Center the model in the canvas
    const modelCenterX = 0; // Relative to model group
    const modelCenterY = 0; // Relative to model group

    // Draw all model components within the model group
    drawFloor(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, eaveWidth, scale, elements, hoveredElement);
    drawWall(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, eaveWidth, scale, elements, hoveredElement);
    drawEave(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, eaveWidth, scale, elements, hoveredElement);
    drawRoof(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, scale, elements, hoveredElement);
    drawBeamsAndPosts(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, scale, elements, hoveredElement);
    drawGuttersAndDownpipes(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, scale, elements, hoveredElement);
    drawFall(modelGroup, designConfig, modelCenterX, modelCenterY, designWidth, designHeight, scale, elements, hoveredElement);

    // Create dimension lines with labels and visual measurement lines
    const dimensionLines = [];
    
    // Calculate dynamic font size based on zoom
    const baseFontSize = 14;
    const dynamicFontSize = Math.max(10, Math.min(24, baseFontSize * zoom));
    
    // Width dimension line (bottom) - moved closer to model
    const widthLineY = canvasOffsetY + designHeight * scale + 15;
    dimensionLines.push({
        id: 'width-dimension',
        x: canvasOffsetX + (designWidth * scale) / 2,
        y: widthLineY,
        width: designWidth * scale,
        height: 0,
        label: `${designConfig.shape.dimensions.width}mm`,
        vertical: false,
        fontSize: dynamicFontSize,
        // Visual measurement line data - exact length of drawing
        lineStartX: canvasOffsetX,
        lineEndX: canvasOffsetX + designWidth * scale,
        lineY: widthLineY,
        tickSize: 8 * zoom,
        arrowSize: 6 * zoom,
    });
    
    // Length dimension line (left side) - moved closer to model
    const lengthLineX = canvasOffsetX - 1;
    dimensionLines.push({
        id: 'length-dimension',
        x: lengthLineX,
        y: canvasOffsetY + (designHeight * scale) / 2,
        width: 0,
        height: designHeight * scale,
        label: `${designConfig.shape.dimensions.length}mm`,
        vertical: true,
        fontSize: dynamicFontSize,
        // Visual measurement line data - exact length of drawing
        lineStartY: canvasOffsetY,
        lineEndY: canvasOffsetY + designHeight * scale,
        lineX: lengthLineX,
        tickSize: 8 * zoom,
        arrowSize: 6 * zoom,
    });

    return { 
        canvasOffsetX: canvasOffsetX, 
        canvasOffsetY: canvasOffsetY, 
        scale, 
        totalWidth, 
        designHeight, 
        labels: dimensionLines, // Return dimension lines as labels
        modelGroup // Return the model group for potential manipulation
    };
};
