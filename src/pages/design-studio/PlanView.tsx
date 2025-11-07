import { useEffect, useRef, useState, Dispatch, SetStateAction } from 'react';
import * as THREE from 'three';
import { View, ZoomIn, ZoomOut, Rotate3D, Move } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DesignConfig, CanvasState, Element } from './planview/Types';
import { drawElements } from './planview/DrawElements';
import { useEventHandlers } from './planview/EventHandlers';

interface PlanViewProps {
    designConfig: DesignConfig;
    viewMode: string;
    setViewMode: Dispatch<SetStateAction<string>>;
}

export default function PlanView({ designConfig, viewMode, setViewMode }: PlanViewProps) {
    const mountRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const modelGroupRef = useRef<THREE.Group | null>(null);
    const [canvasState, setCanvasState] = useState<CanvasState>({
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        draggingCanvas: false,
        dragStart: { x: 0, y: 0 },
        hoveredElement: null,
        showLabels: true,
        measurementLines: [],
        draggingMeasurement: null,
    });
    const [elements, setElements] = useState<Element[]>([]);
    const [labels, setLabels] = useState<any[]>([]);
    const [isDraggingModel, setIsDraggingModel] = useState(false);
    const [modelDragStart, setModelDragStart] = useState({ x: 0, y: 0 });
    const [modelPosition, setModelPosition] = useState({ x: 0, y: 0 });

    // Dynamic canvas dimensions
    const [canvasDimensions, setCanvasDimensions] = useState({ width: 900, height: 700 });

    const drawScene = () => {
        if (!sceneRef.current || !cameraRef.current || !rendererRef.current) {
            return { canvasOffsetX: 0, canvasOffsetY: 0 };
        }
        const result = drawElements({
            scene: sceneRef.current,
            designConfig,
            canvasWidth: canvasDimensions.width,
            canvasHeight: canvasDimensions.height,
            zoom: canvasState.zoom,
            offsetX: canvasState.offsetX,
            offsetY: canvasState.offsetY,
            hoveredElement: canvasState.hoveredElement,
            showLabels: canvasState.showLabels,
            elements,
            measurementLines: canvasState.measurementLines,
        });
        
        // Store reference to model group for manipulation
        if (result.modelGroup) {
            modelGroupRef.current = result.modelGroup;
            // Apply any existing model position
            if (modelPosition.x !== 0 || modelPosition.y !== 0) {
                result.modelGroup.position.set(
                    result.canvasOffsetX + modelPosition.x,
                    result.canvasOffsetY + modelPosition.y,
                    0
                );
            }
        }
        
        rendererRef.current.render(sceneRef.current, cameraRef.current);
        setElements([...elements]);
        setLabels(result && result.labels ? result.labels : []);
        return { canvasOffsetX: result?.canvasOffsetX || 0, canvasOffsetY: result?.canvasOffsetY || 0 };
    };

    // Update canvas dimensions when container size changes
    useEffect(() => {
        const updateCanvasSize = () => {
            if (mountRef.current) {
                // Find the actual container by going up the DOM tree to find the main canvas container
                let container = mountRef.current.parentElement;
                while (container && !container.classList.contains('flex-1')) {
                    container = container.parentElement;
                }
                
                if (container) {
                    const containerRect = container.getBoundingClientRect();
                    // Use full container width with minimal padding
                    const newWidth = Math.max(800, containerRect.width - 40);
                    const newHeight = Math.max(600, containerRect.height - 100); // Leave space for controls
                    setCanvasDimensions({ width: newWidth, height: newHeight });
                }
            }
        };

        updateCanvasSize();
        window.addEventListener('resize', updateCanvasSize);
        return () => window.removeEventListener('resize', updateCanvasSize);
    }, []);

    useEffect(() => {
        if (!mountRef.current) return;

        // Initialize Three.js scene with professional background
        const scene = new THREE.Scene();
        sceneRef.current = scene;
        scene.background = new THREE.Color('#fafafa'); // Professional off-white background

        // Set up orthographic camera
        const aspect = canvasDimensions.width / canvasDimensions.height;
        const frustumSize = 1000;
        const camera = new THREE.OrthographicCamera(
            (frustumSize * aspect) / -2,
            (frustumSize * aspect) / 2,
            frustumSize / 2,
            frustumSize / -2,
            0.1,
            1000
        );
        // Center camera on canvas
        camera.position.set(canvasDimensions.width / 2, canvasDimensions.height / 2, 100);
        camera.lookAt(canvasDimensions.width / 2, canvasDimensions.height / 2, 0);
        cameraRef.current = camera;

        // Initialize renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        rendererRef.current = renderer;
        renderer.setSize(canvasDimensions.width, canvasDimensions.height);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        // No measurement lines - removed as requested
        setCanvasState((prev) => ({
            ...prev,
            measurementLines: [],
        }));

        drawScene();

        // Handle resize
        const handleResize = () => {
            if (mountRef.current && rendererRef.current && cameraRef.current) {
                const width = canvasDimensions.width;
                const height = canvasDimensions.height;
                rendererRef.current.setSize(width, height);
                const aspect = width / height;
                cameraRef.current.left = (frustumSize * aspect) / -2;
                cameraRef.current.right = (frustumSize * aspect) / 2;
                cameraRef.current.top = frustumSize / 2;
                cameraRef.current.bottom = frustumSize / -2;
                cameraRef.current.updateProjectionMatrix();
                drawScene();
            }
        };
        window.addEventListener('resize', handleResize);

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            if (mountRef.current && rendererRef.current) {
                mountRef.current.removeChild(rendererRef.current.domElement);
            }
            rendererRef.current?.dispose();
        };
    }, [designConfig, canvasDimensions]);

    useEffect(() => {
        drawScene();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [canvasState.zoom, canvasState.offsetX, canvasState.offsetY, canvasState.showLabels, modelPosition]);

    // Model dragging functionality
    const handleModelMouseDown = (event: React.MouseEvent) => {
        if (event.button === 0) { // Left click only
            setIsDraggingModel(true);
            setModelDragStart({ x: event.clientX, y: event.clientY });
            event.preventDefault();
        }
    };

    const handleModelMouseMove = (event: React.MouseEvent) => {
        if (isDraggingModel && modelGroupRef.current) {
            const deltaX = event.clientX - modelDragStart.x;
            const deltaY = event.clientY - modelDragStart.y;
            
            const newX = modelPosition.x + deltaX;
            const newY = modelPosition.y + deltaY;
            
            setModelPosition({ x: newX, y: newY });
            modelGroupRef.current.position.set(
                modelGroupRef.current.position.x + deltaX,
                modelGroupRef.current.position.y + deltaY,
                0
            );
            
            setModelDragStart({ x: event.clientX, y: event.clientY });
            
            if (rendererRef.current && sceneRef.current && cameraRef.current) {
                rendererRef.current.render(sceneRef.current, cameraRef.current);
            }
        }
    };

    const handleModelMouseUp = () => {
        setIsDraggingModel(false);
    };

    useEventHandlers({
        canvas: mountRef.current,
        scene: sceneRef.current,
        camera: cameraRef.current,
        renderer: rendererRef.current,
        designConfig,
        canvasState,
        setCanvasState: (state) => setCanvasState({ ...canvasState, ...state }),
        elements,
        drawScene,
    });

    const handleZoomIn = () => {
        setCanvasState({ ...canvasState, zoom: Math.min(canvasState.zoom * 1.1, 3) });
    };

    const handleZoomOut = () => {
        setCanvasState({ ...canvasState, zoom: Math.max(canvasState.zoom * 0.9, 0.5) });
    };

    const handleReset = () => {
        setCanvasState({ ...canvasState, zoom: 1, offsetX: 0, offsetY: 0 });
        setModelPosition({ x: 0, y: 0 });
    };

    // Labels functionality removed

    const handlePlanViewToggle = () => {
        setViewMode('model');
    };

    return (
        <div className="relative flex flex-col h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg shadow-lg border border-slate-200">
            {/* Professional controls header */}
            <div className="flex-shrink-0 p-3 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
                <TooltipProvider>
                    <div className="flex space-x-2 justify-center">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={handlePlanViewToggle}
                                    className={`flex items-center justify-center bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all shadow-md text-sm font-medium ${viewMode === 'plan' ? 'bg-slate-800 ring-2 ring-slate-400' : ''}`}
                                >
                                    <View className="w-4 h-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Switch to 3D Model View</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={handleZoomIn}
                                    className="flex items-center justify-center bg-slate-600 text-white px-3 py-2 rounded-lg hover:bg-slate-700 transition-all shadow-md text-sm font-medium"
                                >
                                    <ZoomIn className="w-4 h-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Zoom In</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={handleZoomOut}
                                    className="flex items-center justify-center bg-slate-600 text-white px-3 py-2 rounded-lg hover:bg-slate-700 transition-all shadow-md text-sm font-medium"
                                >
                                    <ZoomOut className="w-4 h-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Zoom Out</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={handleReset}
                                    className="flex items-center justify-center bg-slate-600 text-white px-3 py-2 rounded-lg hover:bg-slate-700 transition-all shadow-md text-sm font-medium"
                                >
                                    <Rotate3D className="w-4 h-4" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Reset View</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="flex items-center justify-center bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-md">
                                    <Move className="w-4 h-4" />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Model is Draggable</p>
                            </TooltipContent>
                        </Tooltip>
                    </div>
                </TooltipProvider>
            </div>
            
            {/* Canvas area - takes remaining space */}
            <div className="flex-1 flex items-center justify-center">
                <div className="relative w-full h-full flex items-center justify-center">
                    <div
                        ref={mountRef}
                        className={`border-2 border-slate-300 rounded-lg shadow-inner ${isDraggingModel ? 'cursor-grabbing' : 'cursor-grab'} bg-white/50 backdrop-blur-sm`}
                        style={{ width: canvasDimensions.width, height: canvasDimensions.height }}
                        onMouseDown={handleModelMouseDown}
                        onMouseMove={handleModelMouseMove}
                        onMouseUp={handleModelMouseUp}
                        onMouseLeave={handleModelMouseUp}
                    />
                    {labels && labels.map((label) => (
                        <div key={label.id}>
                            {/* Visual measurement lines */}
                            {label.vertical ? (
                                // Vertical measurement line (length)
                                <div
                                    className="absolute pointer-events-none"
                                    style={{
                                        left: `${label.lineX}px`,
                                        top: `${label.lineStartY}px`,
                                        width: '2px',
                                        height: `${label.lineEndY - label.lineStartY}px`,
                                        backgroundColor: '#374151',
                                    }}
                                />
                            ) : (
                                // Horizontal measurement line (width)
                                <div
                                    className="absolute pointer-events-none"
                                    style={{
                                        left: `${label.lineStartX}px`,
                                        top: `${label.lineY}px`,
                                        width: `${label.lineEndX - label.lineStartX}px`,
                                        height: '2px',
                                        backgroundColor: '#374151',
                                    }}
                                />
                            )}
                            
                            {/* Arrows at line ends */}
                            {label.vertical ? (
                                // Vertical arrows (up and down)
                                <>
                                    {/* Top arrow (pointing up) */}
                                    <div
                                        className="absolute pointer-events-none"
                                        style={{
                                            left: `${label.lineX - label.arrowSize/2}px`,
                                            top: `${label.lineStartY - label.arrowSize}px`,
                                            width: 0,
                                            height: 0,
                                            borderLeft: `${label.arrowSize/2}px solid transparent`,
                                            borderRight: `${label.arrowSize/2}px solid transparent`,
                                            borderBottom: `${label.arrowSize}px solid #374151`,
                                        }}
                                    />
                                    {/* Bottom arrow (pointing down) */}
                                    <div
                                        className="absolute pointer-events-none"
                                        style={{
                                            left: `${label.lineX - label.arrowSize/2}px`,
                                            top: `${label.lineEndY}px`,
                                            width: 0,
                                            height: 0,
                                            borderLeft: `${label.arrowSize/2}px solid transparent`,
                                            borderRight: `${label.arrowSize/2}px solid transparent`,
                                            borderTop: `${label.arrowSize}px solid #374151`,
                                        }}
                                    />
                                </>
                            ) : (
                                // Horizontal arrows (left and right)
                                <>
                                    {/* Left arrow (pointing left) */}
                                    <div
                                        className="absolute pointer-events-none"
                                        style={{
                                            left: `${label.lineStartX - label.arrowSize}px`,
                                            top: `${label.lineY - label.arrowSize/2}px`,
                                            width: 0,
                                            height: 0,
                                            borderTop: `${label.arrowSize/2}px solid transparent`,
                                            borderBottom: `${label.arrowSize/2}px solid transparent`,
                                            borderRight: `${label.arrowSize}px solid #374151`,
                                        }}
                                    />
                                    {/* Right arrow (pointing right) */}
                                    <div
                                        className="absolute pointer-events-none"
                                        style={{
                                            left: `${label.lineEndX}px`,
                                            top: `${label.lineY - label.arrowSize/2}px`,
                                            width: 0,
                                            height: 0,
                                            borderTop: `${label.arrowSize/2}px solid transparent`,
                                            borderBottom: `${label.arrowSize/2}px solid transparent`,
                                            borderLeft: `${label.arrowSize}px solid #374151`,
                                        }}
                                    />
                                </>
                            )}
                            
                            {/* Label */}
                            <div
                                className="absolute text-slate-800 pointer-events-none font-semibold bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg shadow-lg border border-slate-200"
                            style={{
                                left: `${label.x}px`,
                                top: `${label.y}px`,
                                    fontSize: `${label.fontSize}px`,
                                transform: label.vertical
                                    ? 'translate(-50%, -50%) rotate(-90deg)'
                                    : 'translate(-50%, -50%)',
                            }}
                        >
                                {label.label}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
