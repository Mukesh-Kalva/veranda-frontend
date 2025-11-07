import * as THREE from 'three';
import { Element } from './Types';
import { createRectElement } from './Utils';

export const drawEave = (
    scene: THREE.Scene,
    designConfig: any,
    modelCenterX: number,
    modelCenterY: number,
    designWidth: number,
    designHeight: number,
    eaveWidth: number,
    scale: number,
    elements: Element[],
    hoveredElement?: string
) => {
    // Eave
    if (eaveWidth > 0) {
        const eaveElement = createRectElement(
            scene,
            'eave',
            'eave',
            modelCenterX - (eaveWidth * 2) * scale,
            modelCenterY,
            eaveWidth * scale,
            designHeight * scale,
            '#808080',
            '#a0a0a0',
            hoveredElement
        );
        elements.push(eaveElement);
    }
}; 