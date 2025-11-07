import { Dispatch, SetStateAction } from 'react';
import { View, Layers, Box, ZoomIn, ZoomOut, Rotate3D } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ControlsProps {
    viewMode: string;
    setViewMode: Dispatch<SetStateAction<string>>;
    lastViewMode: string;
    onControlsChange: (controls: any) => void;
    handleZoom: (value: number) => void;
    handleReset: () => void;
}

export default function Controls({ viewMode, setViewMode, lastViewMode, onControlsChange, handleZoom, handleReset }: ControlsProps) {
    return (
        <TooltipProvider>
            <div className="flex space-x-1 justify-center">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            onClick={() => {
                                setViewMode('plan');
                                onControlsChange({ viewMode: 'plan' });
                            }}
                            className={`flex items-center justify-center bg-[rgb(73,155,237)] text-white px-3 py-1.5 rounded-md hover:bg-[rgb(60,143,225)] transition shadow-md text-sm ${viewMode === 'plan' ? 'bg-[rgb(60,143,225)]' : ''}`}
                        >
                            <View className="w-4 h-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Plan View</p>
                    </TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            onClick={() => {
                                const newViewMode = viewMode === 'split' ? lastViewMode : 'split';
                                setViewMode(newViewMode);
                                onControlsChange({ viewMode: newViewMode });
                            }}
                            className={`flex items-center justify-center bg-[rgb(73,155,237)] text-white px-3 py-1.5 rounded-md hover:bg-[rgb(60,143,225)] transition shadow-md text-sm ${viewMode === 'split' ? 'bg-[rgb(60,143,225)]' : ''}`}
                        >
                            <Box className="w-4 h-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{viewMode === 'split' ? 'Exit Split View' : 'Split View'}</p>
                    </TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            onClick={() => {
                                setViewMode('model');
                                onControlsChange({ viewMode: 'model' });
                            }}
                            className={`flex items-center justify-center bg-[rgb(73,155,237)] text-white px-3 py-1.5 rounded-md hover:bg-[rgb(60,143,225)] transition shadow-md text-sm ${viewMode === 'model' ? 'bg-[rgb(60,143,225)]' : ''}`}
                        >
                            <Rotate3D className="w-4 h-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>3D Model View</p>
                    </TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            onClick={() => handleZoom(-0.5)}
                            className="flex items-center justify-center bg-[rgb(73,155,237)] text-white px-3 py-1.5 rounded-md hover:bg-[rgb(60,143,225)] transition shadow-md text-sm"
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
                            onClick={() => handleZoom(0.5)}
                            className="flex items-center justify-center bg-[rgb(73,155,237)] text-white px-3 py-1.5 rounded-md hover:bg-[rgb(60,143,225)] transition shadow-md text-sm"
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
                            onClick={handleReset}
                            className="flex items-center justify-center bg-[rgb(73,155,237)] text-white px-3 py-1.5 rounded-md hover:bg-[rgb(60,143,225)] transition shadow-md text-sm"
                        >
                            <Rotate3D className="w-4 h-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Reset View</p>
                    </TooltipContent>
                </Tooltip>
            </div>
        </TooltipProvider>
    );
}
