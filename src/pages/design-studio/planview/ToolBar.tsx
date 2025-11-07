import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
    Download,
    Eye,
    EyeOff,
    Move,
    Pointer,
    Printer,
    RotateCcw,
    Ruler,
    Save,
    Share2,
    Split,
    StickyNote,
    View,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import React from 'react';
import { ToolOption } from './Types';

interface ToolBarProps {
    selectedTool: string;
    setSelectedTool: (tool: string) => void;
    showLabels: boolean;
    toggleLabels: () => void;
    handleZoomIn: () => void;
    handleZoomOut: () => void;
    handleReset: () => void;
    splitView: boolean;
    toggleSplitView: () => void;
    toggleSplitDirection: () => void;
    viewMode: string;
    handlePlanViewToggle: () => void;
}

export const ToolBar: React.FC<ToolBarProps> = ({
    selectedTool,
    setSelectedTool,
    showLabels,
    toggleLabels,
    handleZoomIn,
    handleZoomOut,
    handleReset,
    splitView,
    toggleSplitView,
    toggleSplitDirection,
    viewMode,
    handlePlanViewToggle,
}) => {
    const tools: ToolOption[] = [
        {
            id: 'pan',
            name: 'Pan',
            icon: 'move',
            description: 'Pan the view',
        },
        {
            id: 'measure',
            name: 'Measure',
            icon: 'ruler',
            description: 'Take measurements',
        },
        {
            id: 'annotate',
            name: 'Annotate',
            icon: 'sticky-note',
            description: 'Add annotations',
        },
        {
            id: 'select',
            name: 'Select',
            icon: 'pointer',
            description: 'Select elements',
        },
    ];

    const renderIcon = (iconName: string) => {
        switch (iconName) {
            case 'move':
                return <Move className="h-5 w-5" />;
            case 'ruler':
                return <Ruler className="h-5 w-5" />;
            case 'sticky-note':
                return <StickyNote className="h-5 w-5" />;
            case 'pointer':
                return <Pointer className="h-5 w-5" />;
            default:
                return null;
        }
    };

    return (
        <TooltipProvider>
            <div className="flex flex-col space-y-4">
                {/* Main toolset */}
                <div className="flex space-x-2">
                    {tools.map((tool) => (
                        <Tooltip key={tool.id}>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={() => setSelectedTool(tool.id)}
                                    className={`flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)] ${
                                        selectedTool === tool.id ? 'bg-[rgb(60,143,225)]' : ''
                                    }`}
                                >
                                    {renderIcon(tool.icon)}
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{tool.description}</p>
                            </TooltipContent>
                        </Tooltip>
                    ))}
                </div>

                {/* View controls */}
                <div className="flex space-x-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                onClick={handlePlanViewToggle}
                                className={`flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)] ${
                                    viewMode === 'plan' ? 'bg-[rgb(60,143,225)]' : ''
                                }`}
                            >
                                <View className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Switch to 3D Model View</p>
                        </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                onClick={toggleSplitView}
                                className={`flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)] ${
                                    splitView ? 'bg-[rgb(60,143,225)]' : ''
                                }`}
                            >
                                <Split className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{splitView ? 'Exit Split View' : 'Split View'}</p>
                        </TooltipContent>
                    </Tooltip>

                    {splitView && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={toggleSplitDirection}
                                    className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]"
                                >
                                    <Split className="h-5 w-5 rotate-90" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Toggle Split Direction</p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>

                {/* Zoom controls */}
                <div className="flex space-x-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                onClick={handleZoomIn}
                                className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]"
                            >
                                <ZoomIn className="h-5 w-5" />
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
                                className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]"
                            >
                                <ZoomOut className="h-5 w-5" />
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
                                className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]"
                            >
                                <RotateCcw className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Reset View</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                onClick={toggleLabels}
                                className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]"
                            >
                                {showLabels ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{showLabels ? 'Hide Labels' : 'Show Labels'}</p>
                        </TooltipContent>
                    </Tooltip>
                </div>

                {/* Export options */}
                <div className="flex space-x-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]">
                                <Save className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Save Design</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]">
                                <Printer className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Print Design</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]">
                                <Download className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Export as Image</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button className="flex items-center justify-center rounded-md bg-[rgb(73,155,237)] px-4 py-2 text-white shadow-md transition hover:bg-[rgb(60,143,225)]">
                                <Share2 className="h-5 w-5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Share Design</p>
                        </TooltipContent>
                    </Tooltip>
                </div>
            </div>
        </TooltipProvider>
    );
};

export default ToolBar;
