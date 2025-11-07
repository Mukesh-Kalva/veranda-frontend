import { useState, useRef, useCallback, useEffect } from 'react';
import DesignCanvas from './DesignCanvas';
import DesignFeaturesPanel from './DesignFeaturesPanel';
import StudioLayout from '@/layouts/studio-layout';
import PlanView from './PlanView';
import { DesignConfig } from './featurespanel/types';
import { useDesignChangeTracker } from '../../hooks/useDesignChangeTracker';
import apiClient from '@/api/client';

interface Project {
    id: number;
    title: string;
    name?: string;
    client: string;
    customerName?: string;
    type: string;
    projectType?: string;
    dueDate?: string;
    due_date?: string;
    progress: number;
    status: string;
    assignee: string;
    assignTo?: string;
    description?: string;
    address?: string;
    lastModified?: string;
    image?: string;
    dimensions?: {
        length: number;
        width: number;
        height: number;
        pitchAngle: number;
    };
}

export default function DesignStudio() {
    const [projectInfo, setProjectInfo] = useState<Project>({
        id: 0,
        title: 'Untitled Project',
        name: 'Untitled Project',
        client: '',
        customerName: '',
        type: '',
        projectType: '',
        dueDate: '',
        progress: 0,
        status: 'Planning',
        assignee: '',
        assignTo: '',
        description: '',
        address: '',
        lastModified: '',
        image: 'images/product.png',
    });

    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(false);
    const [loadingCurrentProject, setLoadingCurrentProject] = useState(false);

    const [designConfig, setDesignConfig] = useState<DesignConfig>({
        frame: { type: '', structure: '', attachment: '', construction: '' },
        shape: {
            designType: 'Veranda',
            roofType: 'Flat Roof',
            orientation: 'Projection',
            dimensions: { length: 5000, width: 6000, height: 4000, pitchAngle: 0 },
            cutouts: {
                backMid: { type: 'None', length: 4000, depth: 2000, corner: 0, offset: 1000, overhang: 0 },
                backLeft: { type: 'None', length: 1000, depth: 1000, corner: 700, overhang: 0 },
                backRight: { type: 'None', length: 1000, depth: 1000, corner: 700, overhang: 0 },
                frontLeft: { type: 'None', length: 1000, depth: 1000, overhang: 0 },
                frontRight: { type: 'None', length: 1000, depth: 1000, overhang: 0 },
            },
            reverseFall: false,
            gableStyles: { left: 'Gable', right: 'Gable' },
        },
        roof: { eaveWidth: 0, type: 'Sheet', pitch: 30, color: '#ffffff', skylight: false },
        wall: { texture: 'Timber', color: '#ffffff' },
        floor: { texture: 'Concrete', color: '#ffffff' },
        roofing: {
            roofsheet: 'Insulated Roofing',
            roofsheetType: 'Ribbed Insulated Roofing 50MM',
            material: 'COLORBOND',
            span: 'No Foot Traffic',
            color: '#ffffff',
            laying: 'Auto',
            overhangs: { front: 0, back: 0, left: 0, right: 0 },
            skylitPanels: {},
        },
        gutters: {
            type: 'Ezifit Gutter Slotted',
            color: '#D9D9D9',
            boxGutter: { width: 0, color: '#D9D9D9' },
            downpipe: { type: '100mm x 75mm Square Downpipe (steel)', color: '#D9D9D9', autoAdd: true },
        },
        beams: {
            posts: { type: 'Square', color: '#ffffff', alignToBeams: true, cornerFullHeight: true, intermediateFullHeight: false },
            fascia: { type: 'Standard', color: '#ffffff' },
            purlins: { color: '#ffffff', extraRows: 0 },
            rafters: { type: 'Standard', color: '#ffffff', internalCount: 0, removeNoPurlin: false },
        },
        tools: { drawingNotes: '', slats: false, labels: { size: 12 } },
        layers: { attachment: '3d', roofSheet: '3d', beamsAndPosts: '3d', guttersAndDownpipes: '3d', footing: '3d' },
        display: {
            edgeLines: true,
            environment: false,
            renderQuality: 100,
            textSize: 12,
            showBeamLengths: true,
            showPostDimensions: true,
            showFullLayout: true,
            sunPosition: { x: 40, y: 60 },
        },
    });

    // Design Change Tracking
    const [lastSavedConfig, setLastSavedConfig] = useState<DesignConfig | null>(null);
    const [isTrackingInitialized, setIsTrackingInitialized] = useState(false);

    const {
        isTracking,
        pendingChanges,
        startTracking,
        updateConfig,
        saveChanges: saveDesignChanges,
        hasPendingChanges
    } = useDesignChangeTracker({
        projectId: projectInfo.id,
        onChangesSaved: (changes) => {
            console.log('Design changes saved to database:', changes);
            setLastSavedConfig(JSON.parse(JSON.stringify(designConfig)));
        },
        onError: (error) => {
            console.error('Design change tracking error:', error);
        }
    });

    const [canvasControls, setCanvasControls] = useState({ zoom: 5 });
    const [viewMode, setViewMode] = useState('model');
    const [splitHeight, setSplitHeight] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Initialize design change tracking when project is loaded
    useEffect(() => {
        if (projectInfo.id && projectInfo.id > 0 && !isTrackingInitialized) {
            console.log('Initializing design change tracking for project:', projectInfo.id);
            startTracking(designConfig);
            setLastSavedConfig(JSON.parse(JSON.stringify(designConfig)));
            setIsTrackingInitialized(true);
        }
    }, [projectInfo.id, designConfig, isTrackingInitialized, startTracking]);

    // Set document title
    useEffect(() => {
        document.title = projectInfo.title ? `${projectInfo.title} - Design Studio` : 'Design Studio - Veranda Pro';
    }, [projectInfo.title]);

    // Load current project from URL on component mount
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const projectId = params.get('projectId') || params.get('id');

        if (projectId) {
            fetchProjectData(parseInt(projectId));
        } else {
            // Redirect to project list if no project ID is provided
            window.location.href = '/design-studio';
        }
    }, []);

    // Fetch all projects for the sidebar
    useEffect(() => {
        fetchAllProjects();
    }, []);

    const fetchProjectData = async (projectId: number) => {
        try {
            setLoadingCurrentProject(true);
            const response = await apiClient.get(`/projects/${projectId}`);

            if (response.data.success && response.data.project) {
                const project = response.data.project;
                setProjectInfo({
                    id: project.id,
                    title: project.title || project.name || 'Untitled Project',
                    name: project.title || project.name || 'Untitled Project',
                    client: project.client || project.customerName || '',
                    customerName: project.client || project.customerName || '',
                    type: project.type || project.projectType || 'Residential',
                    projectType: project.type || project.projectType || 'Residential',
                    dueDate: project.dueDate || project.due_date || '',
                    progress: project.progress || 0,
                    status: project.status || 'Planning',
                    assignee: project.assignee || project.assignTo || 'Unassigned',
                    assignTo: project.assignee || project.assignTo || 'Unassigned',
                    description: project.description || '',
                    address: project.address || '',
                    lastModified: project.lastModified || project.updated_at || new Date().toISOString(),
                    image: project.image || 'images/product.png',
                    dimensions: project.dimensions,
                });

                // Load saved design configuration if available
                if (project.design_config) {
                    console.log('Loading saved design config:', project.design_config);
                    setDesignConfig(project.design_config);
                } else if (project.dimensions) {
                    // Update design config with project dimensions if available (fallback)
                    setDesignConfig(prev => ({
                        ...prev,
                        shape: {
                            ...prev.shape,
                            dimensions: {
                                length: project.dimensions.length || prev.shape.dimensions.length,
                                width: project.dimensions.width || prev.shape.dimensions.width,
                                height: project.dimensions.height || prev.shape.dimensions.height,
                                pitchAngle: project.dimensions.pitchAngle || prev.shape.dimensions.pitchAngle,
                            },
                        },
                    }));
                }
            }
        } catch (error) {
            console.error('Failed to fetch project data:', error);
            // Set default project info on error
            setProjectInfo({
                id: projectId,
                title: `Project ${projectId}`,
                name: `Project ${projectId}`,
                client: '',
                customerName: '',
                type: 'Residential',
                projectType: 'Residential',
                dueDate: '',
                progress: 0,
                status: 'Planning',
                assignee: 'Unassigned',
                assignTo: 'Unassigned',
                description: '',
                address: '',
                lastModified: new Date().toISOString(),
                image: 'images/product.png',
            });
        } finally {
            setLoadingCurrentProject(false);
        }
    };

    const fetchAllProjects = async () => {
        try {
            setLoadingProjects(true);
            const response = await apiClient.get('/project/list');

            if (response.data.success) {
                setAllProjects(response.data.projects || []);
            } else {
                setAllProjects([]);
            }
        } catch (error) {
            console.error('Failed to fetch all projects:', error);
            setAllProjects([]);
        } finally {
            setLoadingProjects(false);
        }
    };

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging || !containerRef.current) return;

        const container = containerRef.current;
        const rect = container.getBoundingClientRect();
        const containerHeight = rect.height;
        const mouseY = e.clientY - rect.top;
        const newHeight = Math.max(20, Math.min(80, (mouseY / containerHeight) * 100));

        setSplitHeight(newHeight);
    }, [isDragging]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, handleMouseMove, handleMouseUp]);

    const handleConfigChange = (newConfig: DesignConfig) => {
        setDesignConfig(newConfig);
    };

    const isValidConfig = designConfig && typeof designConfig === 'object' && designConfig.frame && designConfig.shape && designConfig.roof && designConfig.roofing;

    const handleControlsChange = (newControls: any) => {
        setCanvasControls(newControls);
    };

    const handleChange = (section: string, key: string, value: any) => {

        console.log('=== HANDLE CHANGE DEBUG ===');
        console.log('Section:', section);
        console.log('Key:', key);
        console.log('Value:', value);
        console.log('Current designConfig:', designConfig);


        const newConfig = { ...designConfig };

        if (section === 'roofing' && key === 'skylitPanels') {
            newConfig.roofing = { ...newConfig.roofing, skylitPanels: value };
        } else if (newConfig[section as keyof DesignConfig]) {
            (newConfig[section as keyof DesignConfig] as any) = {
                ...(newConfig[section as keyof DesignConfig] as any),
                [key]: value
            };
        }

        setDesignConfig(newConfig);


        // Track design changes
        if (isTracking && isTrackingInitialized) {
            updateConfig(newConfig);
        }

        console.log('=== END HANDLE CHANGE DEBUG ===');

    };

    const handleSaveDesign = async () => {
        if (!projectInfo.id || projectInfo.id === 0) {
            alert('Please select a project first before saving the design.');
            return;
        }

        try {
            // Save design configuration
            const response = await apiClient.put(`/project/update/${projectInfo.id}`, {
                design_config: designConfig
            });

            if (response.data.success) {
                // Save design changes to database
                if (hasPendingChanges) {
                    try {
                        const changesResult = await saveDesignChanges();
                        if (changesResult.success) {
                            console.log('Design changes saved:', changesResult.data);
                            alert(`Design configuration and ${pendingChanges.length} design changes saved successfully!`);
                        } else {
                            console.error('Failed to save design changes:', changesResult.message);
                            alert('Design configuration saved, but failed to save design changes.');
                        }
                    } catch (changesError) {
                        console.error('Error saving design changes:', changesError);
                        alert('Design configuration saved, but failed to save design changes.');
                    }
                } else {
                    alert('Design configuration saved successfully!');
                }
                console.log('Design saved:', designConfig);
            } else {
                alert('Failed to save design configuration.');
            }
        } catch (error) {
            console.error('Error saving design:', error);
            alert('Error saving design configuration. Please try again.');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed':
                return 'bg-green-500/20 text-green-400 border border-green-500/30';
            case 'in progress':
                return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
            case 'pending':
                return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
            case 'planning':
                return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
            default:
                return 'bg-muted text-muted-foreground border border-border';
        }
    };

    return (
        <StudioLayout>
            <div className="h-full flex flex-col bg-background">
                {/* Compact Header */}
                <div className="flex items-center justify-between p-3 bg-card border-b border-border">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-foreground dark:text-[rgb(43,127,255)]">
                                {loadingCurrentProject ? 'Loading...' : projectInfo.title}
                            </h1>
                            <div className="flex gap-4 text-xs text-muted-foreground">
                                <span><strong>Due:</strong> {projectInfo.dueDate || 'N/A'}</span>
                                <span><strong>Type:</strong> {projectInfo.type || 'N/A'}</span>
                                <span><strong>Assigned:</strong> {projectInfo.assignee || 'Unassigned'}</span>
                                <span><strong>Status:</strong>
                                    <span className={`ml-1 inline-flex rounded-full border px-1.5 py-0.5 text-xs font-medium ${getStatusColor(projectInfo.status)}`}>
                                        {projectInfo.status}
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2 items-center">
                        {/* Design Change Tracking Indicator */}
                        {isTracking && (
                            <div className="flex items-center gap-2 text-xs">
                                <div className={`w-2 h-2 rounded-full ${hasPendingChanges ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                                <span className="text-muted-foreground">
                                    {hasPendingChanges ? `${pendingChanges.length} changes pending` : 'Tracking active'}
                                </span>
                            </div>
                        )}
                        
                        <button
                            onClick={handleSaveDesign}
                            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                                hasPendingChanges 
                                    ? 'bg-orange-600 hover:bg-orange-700 text-white' 
                                    : 'bg-green-600 hover:bg-green-700 text-white'
                            }`}
                        >
                            {hasPendingChanges ? `Save Design (${pendingChanges.length})` : 'Save Design'}
                        </button>
                        <a
                            href="/design-studio"
                            className="border-border bg-background text-foreground hover:bg-accent rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors"
                        >
                            Back to Projects
                        </a>
                    </div>
                </div>

                {/* Main Content Area - Takes remaining height */}
                <div className="flex-1 flex gap-2 p-2 min-h-0">
                    {/* Canvas Area */}
                    <div className="flex-1 bg-card rounded-lg shadow-sm overflow-hidden">
                        {viewMode === 'split' ? (
                            <div ref={containerRef} className="flex flex-col h-full relative">
                                <div style={{ height: `${splitHeight}%` }}>
                                    <DesignCanvas designConfig={designConfig} onControlsChange={handleControlsChange} viewMode="model" setViewMode={setViewMode} handleChange={handleChange} />
                                </div>

                                {/* Draggable Divider */}
                                <div
                                    className="h-1 bg-gray-300 hover:bg-blue-400 cursor-ns-resize relative z-10"
                                    onMouseDown={handleMouseDown}
                                >
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-8 h-1 bg-gray-400 rounded-full"></div>
                                    </div>
                                </div>

                                <div style={{ height: `${100 - splitHeight}%` }}>
                                    <PlanView designConfig={designConfig as any} viewMode="plan" setViewMode={setViewMode} />
                                </div>
                            </div>
                        ) : viewMode === 'plan' ? (
                            <PlanView designConfig={designConfig as any} viewMode={viewMode} setViewMode={setViewMode} />
                        ) : (
                            <DesignCanvas designConfig={designConfig} onControlsChange={handleControlsChange} viewMode={viewMode} setViewMode={setViewMode} handleChange={handleChange} />
                        )}
                    </div>

                    {/* Right Sidebar: Features Panel */}
                    <div className="w-100 bg-card rounded-lg shadow-sm overflow-hidden">
                        {isValidConfig ? (
                            <DesignFeaturesPanel config={designConfig} onConfigChange={setDesignConfig} />
                        ) : (
                            <div className="p-4 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg">Error: Configuration is missing or invalid.</div>
                        )}
                    </div>
                </div>
            </div>
        </StudioLayout>
    );
}
