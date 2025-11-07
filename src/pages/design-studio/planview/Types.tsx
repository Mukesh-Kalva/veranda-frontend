import * as THREE from 'three';

export interface DesignConfig {
    frame: { type: string; structure: string; attachment: string; construction: string };
    shape: { designType: string; dimensions: { length: number; width: number; height: number; pitchAngle: number }; cutouts: string };
    roof: { type: string; pitch: number; color: string; skylight: boolean; eaveWidth?: number };
    wall: { texture: string; color: string };
    floor: { texture: string; color: string };
    roofing: { roofSheeting: string; material: string; span: string; color: string; laying: string; overhangs: { front: number; back: number; left: number; right: number } };
    gutters: { type: string; color: string; boxGutter: { width: number; color: string }; downpipe: { type: string; color: string } };
    beams: {
        posts: { type: string; color: string; alignToBeams: boolean; cornerFullHeight: boolean; intermediateFullHeight: boolean };
        fascia: { type: string; color: string };
        purlins: { color: string; extraRows: number };
        rafters: { type: string; color: string; internalCount: number; removeNoPurlin: boolean };
    };
    tools: { drawingNotes: string; slats: boolean; labels: { size: number } };
    layers: { attachment: '3d' | 'line' | false; roofSheet: '3d' | 'line' | false; beamsAndPosts: '3d' | 'line' | false; guttersAndDownpipes: '3d' | 'line' | false; footing: '3d' | 'line' | false };
    display: {
        edgeLines: boolean;
        environment: boolean;
        renderQuality: number;
        textSize: number;
        showBeamLengths: boolean;
        showPostDimensions: boolean;
        showFullLayout: boolean;
    };
}

export interface Element {
    id: string;
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
    mesh: THREE.Mesh;
}

export interface MeasurementLine {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    isDragging: boolean;
}

export interface CanvasState {
    zoom: number;
    offsetX: number;
    offsetY: number;
    draggingCanvas: boolean;
    dragStart: { x: number; y: number };
    hoveredElement: string | null;
    showLabels: boolean;
    measurementLines: MeasurementLine[];
    draggingMeasurement: string | null;
}

export interface DrawContext {
    scene: THREE.Scene;
    designConfig: DesignConfig;
    canvasWidth: number;
    canvasHeight: number;
    zoom: number;
    offsetX: number;
    offsetY: number;
    hoveredElement: string | null;
    showLabels: boolean;
    elements: Element[];
    measurementLines: MeasurementLine[];
}

export interface ToolOption {
    id: string;
    name: string;
    icon: string;
    description: string;
}
