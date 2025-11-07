import * as THREE from 'three';
import { Element } from './Types';
import { createRectElement } from './Utils';

export const drawWall = (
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
    // Wall component removed - no longer drawing the unwanted rectangle
    // This was causing a rectangle to appear on the right side after the beam
}; 