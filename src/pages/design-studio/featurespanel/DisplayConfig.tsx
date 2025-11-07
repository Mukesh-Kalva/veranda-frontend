import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Box, Camera, EyeClosed, EyeOff, Grid } from 'lucide-react';
import { useState } from 'react';
import { DesignConfig } from './types';

interface DisplayConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
    handleNestedChange: (section: string, nestedSection: string, key: string, value: any) => void;
}

export default function DisplayConfig({ config, handleChange, handleNestedChange }: DisplayConfigProps) {
    const [selectedSection, setSelectedSection] = useState<string>('layers');

    const layers = [
        { name: 'Attachment Layer', key: 'attachment' },
        { name: 'Roof Sheet Layer', key: 'roofSheet' },
        { name: 'Beams and Posts Layer', key: 'beamsAndPosts' },
        { name: 'Gutters & Downpipes Layer', key: 'guttersAndDownpipes' },
        { name: 'Footings Layer', key: 'footing' },
    ];

    const handleScreenshot = () => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'design-screenshot.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
    };

    const renderContent = () => {
        switch (selectedSection) {
            case 'layers':
                return (
                    <div className="space-y-4">
                        {layers.map((layer) => (
                            <div key={layer.key}>
                                <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase">{layer.name}</h4>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { view: '3D View', icon: Box, value: '3d' },
                                        { view: 'Line View', icon: Grid, value: 'line' },
                                        { view: 'No View', icon: EyeOff, value: false },
                                    ].map((option) => (
                                        <button
                                            key={option.value.toString()}
                                            onClick={() => handleChange('layers', layer.key, option.value)}
                                            className={`flex h-8 items-center justify-center rounded text-xs font-semibold uppercase transition-colors ${
                                                config.layers[layer.key] === option.value
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            <option.icon className="h-3 w-3" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                );

            case '3dDisplay':
                return (
                    <div className="space-y-4">
                        <div>
                            <h4 className="mb-3 text-xs font-medium text-muted-foreground uppercase">3D Display Options</h4>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-foreground">Show Edge Lines</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleChange('display', 'edgeLines', true)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.edgeLines === true
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            ON
                                        </button>
                                        <button
                                            onClick={() => handleChange('display', 'edgeLines', false)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.edgeLines === false
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            OFF
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-foreground">Show Environment</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleChange('display', 'environment', true)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.environment === true
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            ON
                                        </button>
                                        <button
                                            onClick={() => handleChange('display', 'environment', false)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.environment === false
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            OFF
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 text-xs text-muted-foreground">3D Render Quality</div>
                            <div className="relative">
                                <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    step="1"
                                    value={config.display.renderQuality}
                                    onChange={(e) => handleChange('display', 'renderQuality', parseInt(e.target.value))}
                                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted border border-border"
                                    style={{
                                        background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((config.display.renderQuality - 10) / 90) * 100}%, hsl(var(--muted-foreground)) ${((config.display.renderQuality - 10) / 90) * 100}%, hsl(var(--muted-foreground)) 100%)`,
                                    }}
                                />
                                <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                                    <span>Low (fast)</span>
                                    <span>High (slow)</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 text-xs text-muted-foreground">Sun Position X</div>
                            <div className="relative">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="1"
                                    value={config.display.sunPosition?.x || 40}
                                    onChange={(e) => handleNestedChange('display', 'sunPosition', 'x', parseInt(e.target.value))}
                                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted border border-border"
                                    style={{
                                        background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((config.display.sunPosition?.x || 40) / 100) * 100}%, hsl(var(--muted-foreground)) ${((config.display.sunPosition?.x || 40) / 100) * 100}%, hsl(var(--muted-foreground)) 100%)`,
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 text-xs text-muted-foreground">Sun Position Y</div>
                            <div className="relative">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="1"
                                    value={config.display.sunPosition?.y || 60}
                                    onChange={(e) => handleNestedChange('display', 'sunPosition', 'y', parseInt(e.target.value))}
                                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted border border-border"
                                    style={{
                                        background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((config.display.sunPosition?.y || 60) / 100) * 100}%, hsl(var(--muted-foreground)) ${((config.display.sunPosition?.y || 60) / 100) * 100}%, hsl(var(--muted-foreground)) 100%)`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                );

            case '2dDisplay':
                return (
                    <div className="space-y-4">
                        <div>
                            <h4 className="mb-3 text-xs font-medium text-muted-foreground uppercase">2D Display Options</h4>

                            <div className="space-y-3">
                                <div>
                                    <div className="mb-2 text-xs text-muted-foreground">Text Size</div>
                                    <div className="relative">
                                        <input
                                            type="range"
                                            min="10"
                                            max="100"
                                            step="1"
                                            value={config.display.textSize}
                                            onChange={(e) => handleChange('display', 'textSize', parseInt(e.target.value))}
                                            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted border border-border"
                                            style={{
                                                background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((config.display.textSize - 10) / 90) * 100}%, hsl(var(--muted-foreground)) ${((config.display.textSize - 10) / 90) * 100}%, hsl(var(--muted-foreground)) 100%)`,
                                            }}
                                        />
                                        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                                            <span>Small</span>
                                            <span>Large</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-foreground">Show Beam Lengths</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleChange('display', 'showBeamLengths', true)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.showBeamLengths === true
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            ON
                                        </button>
                                        <button
                                            onClick={() => handleChange('display', 'showBeamLengths', false)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.showBeamLengths === false
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            OFF
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-foreground">Show Post Dimensions</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleChange('display', 'showPostDimensions', true)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.showPostDimensions === true
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            ON
                                        </button>
                                        <button
                                            onClick={() => handleChange('display', 'showPostDimensions', false)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.showPostDimensions === false
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            OFF
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-foreground">Show Full Layout</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleChange('display', 'showFullLayout', true)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.showFullLayout === true
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            ON
                                        </button>
                                        <button
                                            onClick={() => handleChange('display', 'showFullLayout', false)}
                                            className={`h-6 rounded px-3 text-xs font-semibold uppercase transition-colors ${
                                                config.display.showFullLayout === false
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                        >
                                            OFF
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'screenshots':
                return (
                    <div className="space-y-4">
                        <div>
                            <h4 className="mb-3 text-xs font-medium text-muted-foreground uppercase">Save Model Screenshots</h4>
                            <button
                                onClick={handleScreenshot}
                                className="flex h-10 w-full items-center justify-center gap-2 rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                            >
                                <Camera className="h-4 w-4" />
                                TAKE SCREENSHOT
                            </button>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="space-y-4 bg-muted p-4">
            <div>
                <Select value={selectedSection} onValueChange={setSelectedSection}>
                    <SelectTrigger className="h-10 w-full rounded border border-border bg-background text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring">
                        <SelectValue placeholder="Select Display Section" />
                    </SelectTrigger>
                    <SelectContent className="rounded border border-border bg-background text-sm text-foreground">
                        <SelectItem value="layers">Layers</SelectItem>
                        <SelectItem value="3dDisplay">3D Display Options</SelectItem>
                        <SelectItem value="2dDisplay">2D Display Options</SelectItem>
                        <SelectItem value="screenshots">Save Model Screenshots</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div>{renderContent()}</div>
        </div>
    );
}
