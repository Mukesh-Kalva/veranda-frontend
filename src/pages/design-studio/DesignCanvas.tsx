import { useState, useEffect, useRef, Dispatch, SetStateAction } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { createSceneElements } from './canvas/SceneElements';
import Controls from './canvas/Controls';
import { getTexture } from './canvas/Textures';
import { handleRoofPanelHover } from './canvas/Roof';
import { getSkylightWidth } from './canvas/SkylightUtils';
import { DesignConfig } from './featurespanel/types';

interface DesignCanvasProps {
    designConfig: DesignConfig;
    onControlsChange: (controls: any) => void;
    viewMode: string;
    setViewMode: Dispatch<SetStateAction<string>>;
    handleChange: (section: string, key: string, value: any) => void;
}

export default function DesignCanvas({ designConfig, onControlsChange, viewMode, setViewMode, handleChange }: DesignCanvasProps) {
    const mountRef = useRef<HTMLDivElement>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const cameraPositionRef = useRef<THREE.Vector3>(new THREE.Vector3(5, 5, 5));
    const cameraTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
    const fontRef = useRef<any>(null);
    const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
    const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
    const hoveredObjectRef = useRef<THREE.Object3D | null>(null);
    const lastViewModeRef = useRef<string>('model');

    // Dynamic canvas dimensions
    const [canvasDimensions, setCanvasDimensions] = useState({ width: 900, height: 700 });

    const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number; panel?: THREE.Object3D | null }>({
        visible: false,
        x: 0,
        y: 0,
        panel: null,
    });

    // Update canvas dimensions when container size changes
    useEffect(() => {
        const updateCanvasSize = () => {
            if (mountRef.current) {
                const container = mountRef.current.parentElement;
                if (container) {
                    const containerRect = container.getBoundingClientRect();
                    // Use full container width, leave space for controls
                    const newWidth = Math.max(800, containerRect.width - 20);
                    const newHeight = Math.max(600, containerRect.height - 80); // Leave space for controls
                    setCanvasDimensions({ width: newWidth, height: newHeight });
                }
            }
        };

        updateCanvasSize();
        window.addEventListener('resize', updateCanvasSize);
        return () => window.removeEventListener('resize', updateCanvasSize);
    }, []);

    // Mouse interaction handlers
    const handleMouseMove = (event: MouseEvent) => {
        if (!mountRef.current || !cameraRef.current || !sceneRef.current) return;

        const rect = mountRef.current.getBoundingClientRect();
        mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(sceneRef.current.children, true);

        // Find the first roof panel in the intersection
        let roofPanel: THREE.Object3D | null = null;
        for (const intersect of intersects) {
            if ((intersect.object as any).isRoofPanel) {
                roofPanel = intersect.object;
                break;
            }
        }

        // Handle hover state changes
        if (roofPanel !== hoveredObjectRef.current) {
            // Remove hover from previous object
            if (hoveredObjectRef.current) {
                handleRoofPanelHover(hoveredObjectRef.current, false);
            }

            // Add hover to new object
            if (roofPanel) {
                handleRoofPanelHover(roofPanel, true);
            }

            hoveredObjectRef.current = roofPanel;
        }
    };

    const handleMouseLeave = () => {
        // Remove hover when mouse leaves the canvas
        if (hoveredObjectRef.current) {
            handleRoofPanelHover(hoveredObjectRef.current, false);
            hoveredObjectRef.current = null;
        }
    };

    const handleContextMenu = (event: MouseEvent) => {
        console.log('=== CONTEXT MENU DEBUG ===');
        console.log('Right-click detected');
        
        if (!mountRef.current || !cameraRef.current || !sceneRef.current) {
            console.log('Missing refs, returning');
            return;
        }

        event.preventDefault();

        const roofsheetType = designConfig.roofing.roofsheetType;
        const isPolycarbonate = roofsheetType.includes('Polycarbonate');
        console.log('Roofsheet type:', roofsheetType, 'Is polycarbonate:', isPolycarbonate);

        const rect = mountRef.current.getBoundingClientRect();
        mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(sceneRef.current.children, true);
        console.log('Intersected objects:', intersects.length);

        let roofPanel: THREE.Object3D | null = null;
        for (const intersect of intersects) {
            console.log('Checking object:', intersect.object);
            console.log('Is roof panel:', (intersect.object as any).isRoofPanel);
            console.log('Is skylight:', (intersect.object as any).isSkylight);
            console.log('Is split section:', (intersect.object as any).isSplitSection);
            console.log('Section index:', (intersect.object as any).sectionIndex);
            
            if ((intersect.object as any).isRoofPanel) {
                // Only allow context menu on non-skylight sections
                const isSkylight = (intersect.object as any).isSkylight;
                const isSplitSection = (intersect.object as any).isSplitSection;
                const sectionIndex = (intersect.object as any).sectionIndex;
                
                // Skip skylight sections (either standalone or split sections)
                if (isSkylight || (isSplitSection && sectionIndex === 2)) {
                    console.log('Skipping skylight section');
                    continue;
                }
                
                roofPanel = intersect.object;
                console.log('Found roof panel:', roofPanel);
                break;
            }
        }

        if (roofPanel && !isPolycarbonate) {
            console.log('Showing context menu for panel');
            setContextMenu({
                visible: true,
                x: event.clientX,
                y: event.clientY,
                panel: roofPanel,
            });
        } else {
            console.log('Not showing context menu. Roof panel:', !!roofPanel, 'Is polycarbonate:', isPolycarbonate);
            setContextMenu({ visible: false, x: 0, y: 0, panel: null });
        }
        console.log('=== END CONTEXT MENU DEBUG ===');
    };

    useEffect(() => {
        console.log('=== SCENE RECREATION DEBUG ===');
        console.log('designConfig changed, recreating scene...');
        console.log('Current designConfig:', designConfig);
        console.log('Skylit panels:', designConfig.roofing.skylitPanels);
        
        // Preserve current camera state before scene recreation
        const preservedCameraPosition = cameraPositionRef.current.clone();
        const preservedCameraTarget = cameraTargetRef.current.clone();
        const preservedControlsState = controlsRef.current ? {
            enabled: controlsRef.current.enabled,
            enableDamping: controlsRef.current.enableDamping,
            dampingFactor: controlsRef.current.dampingFactor,
            enableRotate: controlsRef.current.enableRotate,
            enableZoom: controlsRef.current.enableZoom,
            enablePan: controlsRef.current.enablePan,
            minDistance: controlsRef.current.minDistance,
            maxDistance: controlsRef.current.maxDistance,
            minPolarAngle: controlsRef.current.minPolarAngle,
            maxPolarAngle: controlsRef.current.maxPolarAngle,
        } : null;
        
        const initScene = async () => {
        if (!mountRef.current) return;

            // CLEANUP: Remove all children before adding a new canvas
            while (mountRef.current.firstChild) {
                mountRef.current.removeChild(mountRef.current.firstChild);
            }

        // Initialize scene, camera, and renderer
        const scene = new THREE.Scene();
        sceneRef.current = scene;
        scene.background = new THREE.Color(0xf5f5f5);
        const camera = new THREE.PerspectiveCamera(75, canvasDimensions.width / canvasDimensions.height, 0.1, 1000);
        cameraRef.current = camera;
        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true
        });
        rendererRef.current = renderer;
        renderer.setSize(canvasDimensions.width, canvasDimensions.height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, designConfig.display.renderQuality / 50));
        renderer.setClearColor(0xf5f5f5, 1);
        renderer.sortObjects = true;
        mountRef.current.appendChild(renderer.domElement);

            // Add mouse event listeners
            mountRef.current.addEventListener('mousemove', handleMouseMove);
            mountRef.current.addEventListener('mouseleave', handleMouseLeave);
            mountRef.current.addEventListener('contextmenu', handleContextMenu);

        // Add grass texture or grid helper based on environment setting
        const grassTextureLoader = new THREE.TextureLoader();
        const grassTexture = grassTextureLoader.load('/textures/grass.jpg');
        const grassNormalTexture = grassTextureLoader.load('/textures/grass_normal.jpg');

        // Grass sample size
        const sampleSize = 3.657;
        const planeSize = 40;

        // Calculate texture repeat based on the sample size
        const repeatX = planeSize / sampleSize;
        const repeatY = planeSize / sampleSize;

        grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
        grassTexture.repeat.set(repeatX, repeatY);
        grassTexture.needsUpdate = true;

        grassNormalTexture.wrapS = grassNormalTexture.wrapT = THREE.RepeatWrapping;
        grassNormalTexture.repeat.set(repeatX, repeatY);
        grassNormalTexture.needsUpdate = true;

        const grassMaterial = new THREE.MeshStandardMaterial({
            map: grassTexture,
            normalMap: grassNormalTexture,
            side: THREE.DoubleSide,
        });

        const grassGeometry = new THREE.PlaneGeometry(planeSize, planeSize);
        const grassPlane = new THREE.Mesh(grassGeometry, grassMaterial);
        grassPlane.rotation.x = -Math.PI / 2;
        grassPlane.position.y = -0.01;

        if (designConfig.display.environment) {
            // Show grid helper when environment is enabled
            const gridHelper = new THREE.GridHelper(40, 40, 0x0000ff, 0x0000ff);
            gridHelper.position.y = -0.01;
            scene.add(gridHelper);
        } else {
            scene.add(grassPlane);
        }

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
        const sunPosX = designConfig.display.sunPosition?.x || 40;
        const sunPosY = designConfig.display.sunPosition?.y || 60;
        directionalLight.position.set(sunPosX / 10, sunPosY / 10, 10);
        directionalLight.castShadow = true;
        scene.add(directionalLight);

        // Add a second directional light from a different angle for better illumination
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
        fillLight.position.set(-sunPosX / 10, sunPosY / 10, -10);
        scene.add(fillLight);

        // Add a third light from above for better top illumination
        const topLight = new THREE.DirectionalLight(0xffffff, 0.6);
        topLight.position.set(0, 20, 0);
        scene.add(topLight);

        // Add a hemisphere light for better ambient lighting
        const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x404040, 0.4);
        scene.add(hemisphereLight);

        // Environment map (optional - only load if explicitly enabled and file exists)
        // Skipping by default since the file typically doesn't exist and basic lighting is sufficient
        if (designConfig.display.environment) {
            try {
                const rgbeLoader = new RGBELoader();
                rgbeLoader.load(
                    '/textures/environment.hdr',
                    (texture) => {
                        if (texture) {
                            texture.mapping = THREE.EquirectangularReflectionMapping;
                            scene.environment = texture;
                        }
                    },
                    undefined,
                    (error) => {
                        // Silently ignore - environment map is optional
                        console.info('Environment HDR not available, using default lighting');
                    }
                );
            } catch (error) {
                // Silently ignore - environment map is optional
                console.info('Environment HDR not available, using default lighting');
            }
        }

        // Create scene elements
            await createSceneElements(scene, designConfig, getTexture);

        // Sort objects by transparency for proper rendering
        scene.traverse((object) => {
            if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
                if (object.material.transparent) {
                    object.renderOrder = 1; // Render transparent objects last
                } else {
                    object.renderOrder = 0; // Render opaque objects first
                }
            }
        });

        // Add edge lines if enabled
        if (designConfig.display.edgeLines) {
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    const edges = new THREE.EdgesGeometry(object.geometry);
                    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
                    const edgesLine = new THREE.LineSegments(edges, lineMaterial);
                    object.add(edgesLine);
                }
            });
        }

        // Add text labels for beams and posts
        if (fontRef.current && (designConfig.display.showBeamLengths || designConfig.display.showPostDimensions)) {
            const textMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
            const textSize = designConfig.display.textSize / 100;

            if (designConfig.display.showBeamLengths) {
                const beamPositions = [
                    { x: 0, y: designConfig.shape.dimensions.height / 1000, z: -designConfig.shape.dimensions.width / 2000 },
                    { x: 0, y: designConfig.shape.dimensions.height / 1000, z: designConfig.shape.dimensions.width / 2000 },
                ];
                beamPositions.forEach((pos) => {
                    const lengthText = `${(designConfig.shape.dimensions.length / 1000).toFixed(2)}m`;
                    const textGeometry = new TextGeometry(lengthText, {
                        font: fontRef.current!,
                        size: textSize,
                            depth: 0.01,
                    });
                    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
                    textMesh.position.set(pos.x, pos.y + 0.2, pos.z);
                    scene.add(textMesh);
                });
            }

            if (designConfig.display.showPostDimensions) {
                const postPositions = [
                    { x: -designConfig.shape.dimensions.length / 2000, z: -designConfig.shape.dimensions.width / 2000 },
                    { x: -designConfig.shape.dimensions.length / 2000, z: designConfig.shape.dimensions.width / 2000 },
                    { x: designConfig.shape.dimensions.length / 2000, z: -designConfig.shape.dimensions.width / 2000 },
                    { x: designConfig.shape.dimensions.length / 2000, z: designConfig.shape.dimensions.width / 2000 },
                ];
                postPositions.forEach((pos) => {
                    const heightText = `${(designConfig.shape.dimensions.height / 1000).toFixed(2)}m`;
                    const textGeometry = new TextGeometry(heightText, {
                        font: fontRef.current!,
                        size: textSize,
                            depth: 0.01,
                    });
                    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
                    textMesh.position.set(pos.x, designConfig.shape.dimensions.height / 2000 + 0.2, pos.z);
                    scene.add(textMesh);
                });
            }
        }

        // Camera setup
        if (viewMode === 'plan') {
            camera.position.set(0, 10, 0);
            camera.lookAt(0, 0, 0);
            camera.rotation.set(-Math.PI / 2, 0, 0);
        } else {
            // Use preserved camera position and target to maintain camera state
            camera.position.copy(preservedCameraPosition);
            camera.lookAt(preservedCameraTarget);
            // Update the refs to maintain consistency
            cameraPositionRef.current.copy(preservedCameraPosition);
            cameraTargetRef.current.copy(preservedCameraTarget);
        }

        // Orbit controls
        controlsRef.current = new OrbitControls(camera, renderer.domElement);
        controlsRef.current.enableDamping = true;
        controlsRef.current.dampingFactor = 0.05;
        if (viewMode === 'plan') controlsRef.current.enabled = false;
        
        // Restore preserved controls state if available
        if (preservedControlsState) {
            controlsRef.current.enabled = preservedControlsState.enabled;
            controlsRef.current.enableDamping = preservedControlsState.enableDamping;
            controlsRef.current.dampingFactor = preservedControlsState.dampingFactor;
            controlsRef.current.enableRotate = preservedControlsState.enableRotate;
            controlsRef.current.enableZoom = preservedControlsState.enableZoom;
            controlsRef.current.enablePan = preservedControlsState.enablePan;
            controlsRef.current.minDistance = preservedControlsState.minDistance;
            controlsRef.current.maxDistance = preservedControlsState.maxDistance;
            controlsRef.current.minPolarAngle = preservedControlsState.minPolarAngle;
            controlsRef.current.maxPolarAngle = preservedControlsState.maxPolarAngle;
            // Restore the target position
            controlsRef.current.target.copy(preservedCameraTarget);
        }

        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);
            controlsRef.current?.update();
            renderer.render(scene, camera);
            cameraPositionRef.current.copy(camera.position);
                if (controlsRef.current) {
            cameraTargetRef.current.copy(controlsRef.current.target);
                }
        };
        animate();

        // Handle resize
        const handleResize = () => {
            if (mountRef.current && rendererRef.current && cameraRef.current) {
                rendererRef.current.setSize(canvasDimensions.width, canvasDimensions.height);
                cameraRef.current.aspect = canvasDimensions.width / canvasDimensions.height;
                cameraRef.current.updateProjectionMatrix();
            }
        };
        window.addEventListener('resize', handleResize);

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
                if (mountRef.current) {
                    mountRef.current.removeEventListener('mousemove', handleMouseMove);
                    mountRef.current.removeEventListener('mouseleave', handleMouseLeave);
                    mountRef.current.removeEventListener('contextmenu', handleContextMenu);
                }
            if (mountRef.current && rendererRef.current) {
                mountRef.current.removeChild(rendererRef.current.domElement);
            }
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                    if (object.material instanceof THREE.Material) {
                        object.material.dispose();
                            if (object.material instanceof THREE.MeshStandardMaterial) {
                                if (object.material.map) {
                                    object.material.map.dispose();
                                }
                                if (object.material.normalMap) {
                                    object.material.normalMap.dispose();
                                }
                            }
                    }
                }
            });
            renderer.dispose();
        };
        };

        initScene();
        console.log('Scene recreation completed');
        console.log('=== END SCENE RECREATION DEBUG ===');
    }, [designConfig, viewMode, canvasDimensions]);

    useEffect(() => {
        if (!contextMenu.visible) return;
        const handleClick = () => setContextMenu((c) => ({ ...c, visible: false }));
        window.addEventListener('mousedown', handleClick);
        return () => window.removeEventListener('mousedown', handleClick);
    }, [contextMenu.visible]);

    const handleZoom = (value: number) => {
        if (cameraRef.current && controlsRef.current) {
            const camera = cameraRef.current;
            const direction = new THREE.Vector3();
            camera.getWorldDirection(direction);
            direction.normalize();
            camera.position.addScaledVector(direction, value);
            camera.updateProjectionMatrix();
            onControlsChange({ zoom: camera.position.distanceTo(new THREE.Vector3(0, 0, 0)) });
        }
    };

    const handleReset = () => {
        if (controlsRef.current && cameraRef.current) {
            controlsRef.current.reset();
            cameraRef.current.position.set(5, 5, 5);
            cameraRef.current.lookAt(0, 0, 0);
            cameraPositionRef.current.set(5, 5, 5);
            cameraTargetRef.current.set(0, 0, 0);
            onControlsChange({ zoom: 5 });
        }
    };

    const handleSkylightToggle = () => {
        if (!contextMenu.panel) return;
        
        const panelIndex = (contextMenu.panel as any).panelIndex;
        const currentSkylitPanels = designConfig.roofing.skylitPanels || {};
        const newSkylitPanels = { ...currentSkylitPanels };
        const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);

        console.log('=== SKYLIGHT TOGGLE DEBUG ===');
        console.log('Panel Index:', panelIndex);
        console.log('Current skylit panels:', currentSkylitPanels);
        console.log('Panel has skylight:', !!newSkylitPanels[panelIndex]);
        console.log('Skylight width:', skylightWidth);

        if (newSkylitPanels[panelIndex]) {
            delete newSkylitPanels[panelIndex];
            console.log('Removing skylight from panel', panelIndex);
        } else if (skylightWidth > 0) {
            newSkylitPanels[panelIndex] = true;
            console.log('Adding skylight to panel', panelIndex);
        } else {
            console.log('Cannot add skylight - not available for this roofing type');
            setContextMenu({ ...contextMenu, visible: false });
            return;
        }

        console.log('New skylit panels:', newSkylitPanels);
        console.log('Calling handleChange with:', 'roofing', 'skylitPanels', newSkylitPanels);

        handleChange('roofing', 'skylitPanels', newSkylitPanels);

        // Force update the scene to ensure transparency changes are applied
        if (sceneRef.current) {
            console.log('Forcing scene update...');
            sceneRef.current.traverse((object) => {
                if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
                    object.material.needsUpdate = true;
                }
            });
        }

        setContextMenu({ ...contextMenu, visible: false });
        console.log('=== END SKYLIGHT TOGGLE DEBUG ===');
    };

    return (
        <div className="relative flex flex-col h-full bg-gray-100 dark:bg-gray-900 rounded-lg shadow-lg border-2 border-gray-300 dark:border-gray-600">
            {/* Compact controls at top */}
            <div className="flex-shrink-0 p-2 border-b border-gray-300 dark:border-gray-600">
                <Controls
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    lastViewMode={lastViewModeRef.current}
                    onControlsChange={onControlsChange}
                    handleZoom={handleZoom}
                    handleReset={handleReset}
                />
            </div>

            {/* Canvas area - takes remaining space */}
            <div className="flex-1 flex items-center justify-center p-2">
                <div ref={mountRef} />
            </div>

            {contextMenu.visible && (
                <div
                    style={{
                        position: 'fixed',
                        top: contextMenu.y,
                        left: contextMenu.x,
                        zIndex: 1000,
                        minWidth: 160,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        borderRadius: 8,
                        overflow: 'hidden',
                        pointerEvents: 'auto',
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                    onMouseDown={(e) => e.stopPropagation()}
                >
                    <div
                        style={{
                            background: '#174ea6', // dark blue
                            color: 'white',
                            fontWeight: 600,
                            padding: '8px 16px',
                            fontSize: 14,
                            borderBottom: '1px solid #e0e0e0',
                        }}
                    >
                        MODIFY ROOF SHEET
                    </div>
                    <div
                        style={{
                            background: (() => {
                                const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);
                                const hasSkylight = designConfig.roofing.skylitPanels?.[(contextMenu.panel as any)?.panelIndex];
                                return hasSkylight || skylightWidth > 0 ? '#e3ecfa' : '#f0f0f0'; // light blue or gray
                            })(),
                            color: (() => {
                                const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);
                                const hasSkylight = designConfig.roofing.skylitPanels?.[(contextMenu.panel as any)?.panelIndex];
                                return hasSkylight || skylightWidth > 0 ? '#222' : '#999'; // dark or gray text
                            })(),
                            padding: '10px 16px',
                            cursor: (() => {
                                const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);
                                const hasSkylight = designConfig.roofing.skylitPanels?.[(contextMenu.panel as any)?.panelIndex];
                                return hasSkylight || skylightWidth > 0 ? 'pointer' : 'not-allowed';
                            })(),
                            fontSize: 15,
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);
                            const hasSkylight = designConfig.roofing.skylitPanels?.[(contextMenu.panel as any)?.panelIndex];
                            
                            if (hasSkylight || skylightWidth > 0) {
                                console.log('Context menu skylight option clicked!');
                                handleSkylightToggle();
                            } else {
                                console.log('Skylight not available for this roofing type');
                            }
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                    >
                        {(() => {
                            const skylightWidth = getSkylightWidth(designConfig.roofing.roofsheetType);
                            const hasSkylight = designConfig.roofing.skylitPanels?.[(contextMenu.panel as any)?.panelIndex];
                            
                            if (hasSkylight) {
                                return 'Remove Skylight';
                            } else if (skylightWidth > 0) {
                                return `Add Skylight (${skylightWidth}mm)`;
                            } else {
                                return 'Skylight Not Available';
                            }
                        })()}
                    </div>
                </div>
            )}
        </div>
    );
}
