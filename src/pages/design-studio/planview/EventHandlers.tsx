import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CanvasState, DesignConfig, Element, MeasurementLine } from './Types';

interface EventHandlersProps {
    canvas: HTMLDivElement | null;
    scene: THREE.Scene | null;
    camera: THREE.OrthographicCamera | null;
    renderer: THREE.WebGLRenderer | null;
    designConfig: DesignConfig;
    canvasState: CanvasState;
    setCanvasState: (state: Partial<CanvasState>) => void;
    elements: Element[];
    drawScene: () => { canvasOffsetX: number; canvasOffsetY: number };
}

export const useEventHandlers = ({
    canvas,
    scene,
    camera,
    renderer,
    designConfig,
    canvasState,
    setCanvasState,
    elements,
    drawScene,
}: EventHandlersProps) => {
    const canvasWidth = 900;
    const canvasHeight = 700;
    const { zoom, offsetX, offsetY, draggingCanvas, dragStart, hoveredElement, measurementLines, draggingMeasurement } = canvasState;

    const designWidth = designConfig.shape.dimensions.width / 1000; // in meters
    const designHeight = designConfig.shape.dimensions.length / 1000; // in meters
    const eaveWidth = (designConfig.roof.eaveWidth || 0) / 1000; // in meters
    const totalWidth = designWidth + eaveWidth;
    const scaleX = (canvasWidth / ((totalWidth + 0.4) * 1000)) * zoom;
    const scaleY = (canvasHeight / ((designHeight + 0.4) * 1000)) * zoom;
    const scale = Math.min(scaleX, scaleY);
    const canvasOffsetX = (canvasWidth - totalWidth * scale) / 2 + offsetX;
    const canvasOffsetY = (canvasHeight - designHeight * scale) / 2 + offsetY;

    const raycaster = useRef(new THREE.Raycaster());
    const mouse = useRef(new THREE.Vector2());
    const elementsRef = useRef<Element[]>(elements);
    elementsRef.current = elements;

    useEffect(() => {
        if (!canvas || !scene || !camera || !renderer) return;

        const handleMouseMove = (event: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.current.x = ((event.clientX - rect.left) / canvasWidth) * 2 - 1;
            mouse.current.y = -((event.clientY - rect.top) / canvasHeight) * 2 + 1;

            // Raycasting for element hover
            raycaster.current.setFromCamera(mouse.current, camera);
            const intersects = raycaster.current.intersectObjects(scene.children, true);
            let foundElement = null;
            for (const intersect of intersects) {
                const element = elementsRef.current.find((e) => e.mesh === intersect.object);
                if (element) {
                    foundElement = element.id;
                    break;
                }
            }

            if (foundElement !== hoveredElement) {
                setCanvasState({ hoveredElement: foundElement });
                drawScene();
            }

            // Handle canvas dragging
            if (draggingCanvas) {
                const deltaX = (event.clientX - dragStart.x) / zoom;
                const deltaY = (dragStart.y - event.clientY) / zoom; // Invert Y-axis
                setCanvasState({
                    offsetX: offsetX + deltaX,
                    offsetY: offsetY + deltaY,
                    dragStart: { x: event.clientX, y: event.clientY },
                });
                drawScene();
            }

            // Handle measurement line dragging
            if (draggingMeasurement) {
                const mouseWorld = raycaster.current.ray.origin.clone();
                const updatedMeasurementLines = measurementLines.map((line) => {
                    if (line.id === draggingMeasurement) {
                        if (line.id.startsWith('width')) {
                            const newY = Math.min(Math.max(mouseWorld.y, canvasHeight - 100), canvasHeight - 20);
                            return { ...line, y: newY };
                        } else if (line.id.startsWith('height')) {
                            const newX = Math.min(Math.max(mouseWorld.x, 20), 100);
                            return { ...line, x: newX };
                        }
                    }
                    return line;
                });
                setCanvasState({ measurementLines: updatedMeasurementLines });
                drawScene();
            }
        };

        const handleMouseDown = (event: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.current.x = ((event.clientX - rect.left) / canvasWidth) * 2 - 1;
            mouse.current.y = -((event.clientY - rect.top) / canvasHeight) * 2 + 1;

            // Check if clicking on a measurement line
            let foundMeasurement = null;
            for (const line of measurementLines) {
                if (line.id.startsWith('width')) {
                    const y = line.y;
                    if (
                        mouse.current.x >= (canvasOffsetX - (eaveWidth * scale) / 2) / canvasWidth * 2 - 1 &&
                        mouse.current.x <= (canvasOffsetX + (totalWidth - eaveWidth / 2) * scale) / canvasWidth * 2 - 1 &&
                        Math.abs(mouse.current.y - (-y / canvasHeight * 2 + 1)) < 0.02
                    ) {
                        foundMeasurement = line.id;
                        break;
                    }
                } else if (line.id.startsWith('height')) {
                    const x = line.x;
                    if (
                        Math.abs(mouse.current.x - (x / canvasWidth * 2 - 1)) < 0.02 &&
                        mouse.current.y >= (-(canvasOffsetY + designHeight * scale) / canvasHeight * 2 + 1) &&
                        mouse.current.y <= (-canvasOffsetY / canvasHeight * 2 + 1)
                    ) {
                        foundMeasurement = line.id;
                        break;
                    }
                }
            }

            if (foundMeasurement) {
                setCanvasState({ draggingMeasurement: foundMeasurement });
            } else {
                setCanvasState({
                    draggingCanvas: true,
                    dragStart: { x: event.clientX, y: event.clientY },
                });
            }
        };

        const handleMouseUp = () => {
            setCanvasState({
                draggingCanvas: false,
                draggingMeasurement: null,
            });
        };

        const handleWheel = (event: WheelEvent) => {
            event.preventDefault();
            const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
            const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.5), 3);
            setCanvasState({ zoom: newZoom });
            drawScene();
        };

        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('wheel', handleWheel);

        return () => {
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('mousedown', handleMouseDown);
            canvas.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('wheel', handleWheel);
        };
    }, [
        canvas,
        scene,
        camera,
        renderer,
        designConfig,
        zoom,
        offsetX,
        offsetY,
        draggingCanvas,
        dragStart,
        hoveredElement,
        measurementLines,
        draggingMeasurement,
        elements,
        drawScene,
        setCanvasState,
    ]);
};
