import * as THREE from 'three';
import { Element } from './Types';
import { createRectElement } from './Utils';

export const drawFloor = (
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
    const totalWidth = designWidth + eaveWidth;
    
    // Floor
    if (designConfig.floor.texture !== 'Blank') {
        const floorColor = designConfig.floor.color || '#ffffff';
        const floorElement = createRectElement(
            scene,
            'floor',
            'floor',
            modelCenterX - (eaveWidth * scale) / 2,
            modelCenterY,
            totalWidth * scale,
            designHeight * scale,
            floorColor,
            '#d0d0d0',
            hoveredElement
        );
        elements.push(floorElement);
    }
}; 