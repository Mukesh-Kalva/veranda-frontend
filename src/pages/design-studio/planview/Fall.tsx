import * as THREE from 'three';
import { Element } from './Types';
import { createRectElement } from './Utils';

export const drawFall = (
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
    // Check if attachment layer is enabled
    const attachmentLayer = designConfig?.layers?.attachment;
    if (!attachmentLayer || attachmentLayer === (false as any)) {
        return;
    }

    const length = designConfig?.shape?.dimensions?.length / 1000 || 5;
    const width = designConfig?.shape?.dimensions?.width / 1000 || 3.5;
    const height = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
    const wallThickness = 0.1;

    // Fall dimensions based on Fall.tsx
    const defaultFallLength = 5 / 4; // 1.25m
    const fallWidth = width;
    const fallThickness = 0.01; // 10mm

    // Position fall as a separate area above the main structure
    const fallX = modelCenterX - (designWidth * scale) / 2;
    const fallY = modelCenterY - (designHeight * scale) / 2 - (defaultFallLength * scale) - 0.1 * scale; // Add gap between main structure and fall
    const fallWidthPixels = fallWidth * scale;
    const fallLengthPixels = defaultFallLength * scale;

    // Create fall area (main rectangle)
    const fallElement = createRectElement(
        scene,
        'fall',
        'fall',
       - fallX *2,
        -fallY * 1.6,
        -fallWidthPixels,
        -fallLengthPixels,
        '#e8f4f8', // Light blue-gray color
        '#d0d0d0',
        hoveredElement
    );
    elements.push(fallElement);

    // Add fall border
    const fallBorderElement = createRectElement(
        scene,
        'fall-border',
        'fall-border',
        -fallX * 2 ,
        -fallY * 1.6,
        -fallWidthPixels,
        -fallLengthPixels,
        'transparent',
        '#2c3e50',
        hoveredElement
    );
    elements.push(fallBorderElement);

    // Create existing gutter at the bottom edge of the fall
    const gutterWidth = 0.127 * scale; // 127mm gutter width
    const gutterHeight = 0.080 * scale; // 80mm gutter height
    const gutterX = fallX;
    const gutterY = fallY + fallLengthPixels - gutterHeight / 2;

    // Existing gutter element
    const existingGutterElement = createRectElement(
        scene,
        'existing-gutter',
        'existing-gutter',
        -gutterX *2,
        -gutterY * 1.93,
       - fallWidthPixels,
        -gutterHeight,
        '#708090', // Slate gray color for existing gutter
        '#2c3e50',
        hoveredElement
    );
    elements.push(existingGutterElement);

    // Add gutter label
    const gutterLabelElement = {
        id: 'existing-gutter-label',
        type: 'label',
        x: gutterX + fallWidthPixels / 2,
        y: gutterY + gutterHeight + 10,
        text: 'Existing Gutter',
        color: '#2c3e50',
        fontSize: 10,
        textAlign: 'center'
    };
    elements.push(gutterLabelElement as any);

    // Add fall label
    const fallLabelElement = {
        id: 'fall-label',
        type: 'label',
        x: fallX + fallWidthPixels / 2,
        y: fallY - 20,
        text: 'Fall Model',
        color: '#2c3e50',
        fontSize: 12,
        textAlign: 'center'
    };
    elements.push(fallLabelElement as any);

    // Add pitch angle label if available
    const pitch = designConfig?.roof?.pitch || 22.5;
    const pitchLabelElement = {
        id: 'fall-pitch-label',
        type: 'label',
        x: fallX + fallWidthPixels / 2,
        y: fallY + fallLengthPixels / 2,
        text: `${pitch}°`,
        color: '#2c3e50',
        fontSize: 12,
        textAlign: 'center'
    };
    elements.push(pitchLabelElement as any);

    // Add fall direction arrow pointing from fall to main structure
    const arrowElement = {
        id: 'fall-direction-arrow',
        type: 'arrow',
        startX: fallX + fallWidthPixels / 2,
        startY: fallY + fallLengthPixels,
        endX: modelCenterX,
        endY: modelCenterY - (designHeight * scale) / 2,
        color: '#e74c3c', // Red arrow like in reference
        lineWidth: 3,
        arrowSize: 8
    };
    elements.push(arrowElement as any);
};
