import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import { DesignConfig } from './types';

interface ShapeConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
    handleNestedChange: (section: string, nestedSection: string, key: string, value: any) => void;
}

export default function ShapeConfig({ config, handleChange, handleNestedChange }: ShapeConfigProps) {
    const [showCutoutForm, setShowCutoutForm] = useState(false);
    const [selectedCutout, setSelectedCutout] = useState('backMid');
    const [showPitchTooltip, setShowPitchTooltip] = useState(false);
    const [cutoutConfig, setCutoutConfig] = useState(
        config.shape.cutouts || {
            backMid: { type: 'None', length: 4000, depth: 2000, corner: 0, offset: 1000, overhang: 0 },
            backLeft: { type: 'None', length: 1000, depth: 1000, corner: 700, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
            backRight: { type: 'None', length: 1000, depth: 1000, corner: 700, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
            frontLeft: { type: 'None', length: 1000, depth: 1000, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
            frontRight: { type: 'None', length: 1000, depth: 1000, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
        },
    );

    const handleCutoutChange = (section: string, key: string, value: any) => {
        setCutoutConfig((prev) => {
            const updated = {
                ...prev,
                [section]: { ...prev[section], [key]: value },
            };
            // Update designConfig in real-time for live preview
            handleChange('shape', 'cutouts', updated);
            return updated;
        });
    };

    const handleSaveCutouts = () => {
        // Since changes are already applied in real-time, just close the form
        setShowCutoutForm(false);
    };

    const handleResetCutouts = () => {
        const defaultCutouts = {
            backMid: { type: 'None', length: 4000, depth: 2000, corner: 0, offset: 1000, overhang: 0 },
            backLeft: { type: 'None', length: 1000, depth: 1000, corner: 700, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
            backRight: { type: 'None', length: 1000, depth: 1000, corner: 700, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
            frontLeft: { type: 'None', length: 1000, depth: 1000, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
            frontRight: { type: 'None', length: 1000, depth: 1000, overhang: 0, point1: { x: 300, y: 100 }, point2: { x: 300, y: 200 }, numSegments: 3, cornerBayType: 'Standard', innerRadius: 500, outerRadius: 1000, bayAngle: 45 },
        };
        setCutoutConfig(defaultCutouts);
        handleChange('shape', 'cutouts', defaultCutouts);
        setShowCutoutForm(false);
    };

    const cutoutOptions: Record<string, string[]> = {
        backMid: ['None', 'Angle', 'Step', 'Corner Bay', 'Custom'],
        backLeft: ['None', 'Angle', 'Step', 'Corner Bay', 'Custom'],
        backRight: ['None', 'Angle', 'Step', 'Corner Bay', 'Custom'],
        frontLeft: ['None', 'Angle', 'Step', 'Corner Bay', 'Custom'],
        frontRight: ['None', 'Angle', 'Step', 'Corner Bay', 'Custom'],
    };

    if (showCutoutForm) {
        return (
            <div className="space-y-6 p-4">
                <h3 className="text-sm font-medium tracking-wide text-foreground uppercase">Edit Cutouts for Area 1</h3>

                <div className="space-y-4">
                    <Select value={selectedCutout} onValueChange={setSelectedCutout}>
                        <SelectTrigger className="h-10 w-full rounded border border-border bg-background text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring">
                            <SelectValue placeholder="Select Cutout" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="backMid">Back Mid Cutout</SelectItem>
                            <SelectItem value="backLeft">Back Left Cutout</SelectItem>
                            <SelectItem value="backRight">Back Right Cutout</SelectItem>
                            <SelectItem value="frontLeft">Front Left Cutout</SelectItem>
                            <SelectItem value="frontRight">Front Right Cutout</SelectItem>
                        </SelectContent>
                    </Select>

                    <div className="space-y-4">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-muted-foreground">Type</label>
                            <select
                                value={cutoutConfig[selectedCutout].type}
                                onChange={(e) => handleCutoutChange(selectedCutout, 'type', e.target.value)}
                                className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                            >
                                {cutoutOptions[selectedCutout]?.map((option: string) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted-foreground">Length</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={cutoutConfig[selectedCutout].length}
                                        onChange={(e) => handleCutoutChange(selectedCutout, 'length', parseInt(e.target.value))}
                                        className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                    />
                                    <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted-foreground">Depth</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={cutoutConfig[selectedCutout].depth}
                                        onChange={(e) => handleCutoutChange(selectedCutout, 'depth', parseInt(e.target.value))}
                                        className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                    />
                                    <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                </div>
                            </div>

                            {['backMid', 'backLeft', 'backRight'].includes(selectedCutout) && (
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Corner</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={cutoutConfig[selectedCutout].corner}
                                            onChange={(e) => handleCutoutChange(selectedCutout, 'corner', parseInt(e.target.value))}
                                            className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                        />
                                        <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                    </div>
                                </div>
                            )}

                            {selectedCutout === 'backMid' && (
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Offset</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={cutoutConfig.backMid.offset}
                                            onChange={(e) => handleCutoutChange('backMid', 'offset', parseInt(e.target.value))}
                                            className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                        />
                                        <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="mb-1 block text-xs font-medium text-muted-foreground">Overhang</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={cutoutConfig[selectedCutout].overhang}
                                        onChange={(e) => handleCutoutChange(selectedCutout, 'overhang', parseInt(e.target.value))}
                                        className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                    />
                                    <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                </div>
                            </div>
                        </div>

                        {/* Corner Bay Cutout Inputs - Only show when Corner Bay is selected */}
                        {cutoutConfig[selectedCutout].type === 'Corner Bay' && (
                            <div className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Corner Bay Type</label>
                                    <select
                                        value={cutoutConfig[selectedCutout].cornerBayType || 'Standard'}
                                        onChange={(e) => handleCutoutChange(selectedCutout, 'cornerBayType', e.target.value)}
                                        className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                    >
                                        <option value="Standard">Standard Corner Bay</option>
                                        <option value="Angled">Angled Corner Bay</option>
                                        <option value="Curved">Curved Corner Bay</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-muted-foreground">Inner Radius</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={cutoutConfig[selectedCutout].innerRadius || 500}
                                                onChange={(e) => handleCutoutChange(selectedCutout, 'innerRadius', parseInt(e.target.value))}
                                                className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                            />
                                            <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-muted-foreground">Outer Radius</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={cutoutConfig[selectedCutout].outerRadius || 1000}
                                                onChange={(e) => handleCutoutChange(selectedCutout, 'outerRadius', parseInt(e.target.value))}
                                                className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                            />
                                            <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">mm</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Bay Angle</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="0"
                                            max="90"
                                            value={cutoutConfig[selectedCutout].bayAngle || 45}
                                            onChange={(e) => handleCutoutChange(selectedCutout, 'bayAngle', parseInt(e.target.value))}
                                            className="h-10 w-full rounded border border-border bg-background px-3 pr-10 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring"
                                        />
                                        <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-xs text-muted-foreground">°</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Custom Cutout Inputs - Only show when Custom is selected */}
                        {cutoutConfig[selectedCutout].type === 'Custom' && (
                            <div className="space-y-4">
                                <div>
                                    <label className="mb-2 block text-xs font-medium text-muted-foreground">Point 1</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="mb-1 block text-xs text-muted-foreground">X</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={cutoutConfig[selectedCutout].point1?.x || 300}
                                                    onChange={(e) => handleCutoutChange(selectedCutout, 'point1', {
                                                        ...cutoutConfig[selectedCutout].point1,
                                                        x: parseInt(e.target.value)
                                                    })}
                                                    className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                                                />
                                                <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs text-muted-foreground">Y</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={cutoutConfig[selectedCutout].point1?.y || 100}
                                                    onChange={(e) => handleCutoutChange(selectedCutout, 'point1', {
                                                        ...cutoutConfig[selectedCutout].point1,
                                                        y: parseInt(e.target.value)
                                                    })}
                                                    className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                                                />
                                                <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-medium text-muted-foreground">Point 2</label>
                                    <div className="space-y-2">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-xs text-muted-foreground">from P1</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="mb-1 block text-xs text-muted-foreground">X</label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={cutoutConfig[selectedCutout].point2?.x || 300}
                                                        onChange={(e) => handleCutoutChange(selectedCutout, 'point2', {
                                                            ...cutoutConfig[selectedCutout].point2,
                                                            x: parseInt(e.target.value)
                                                        })}
                                                        className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                                                    />
                                                    <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs text-muted-foreground">Y</label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={cutoutConfig[selectedCutout].point2?.y || 200}
                                                        onChange={(e) => handleCutoutChange(selectedCutout, 'point2', {
                                                            ...cutoutConfig[selectedCutout].point2,
                                                            y: parseInt(e.target.value)
                                                        })}
                                                        className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                                                    />
                                                    <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Num Segments</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="1"
                                            max="10"
                                            value={cutoutConfig[selectedCutout].numSegments || 3}
                                            onChange={(e) => handleCutoutChange(selectedCutout, 'numSegments', parseInt(e.target.value))}
                                            className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                                        />
                                        <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">segments</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <button
                            onClick={handleSaveCutouts}
                            className="h-10 rounded bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                            Done
                        </button>
                        <button
                            onClick={handleResetCutouts}
                            className="h-10 rounded bg-secondary text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
                        >
                            Reset & Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 bg-muted p-4">
            {/* Design Types Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Design Types</h3>
                <div className="mb-3 grid grid-cols-2 gap-2">
                    {['Flat Roof', 'Gable Roof'].map((type) => (
                        <button
                            key={type}
                            onClick={() => handleChange('shape', 'roofType', type)}
                            className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${config.shape.roofType === type ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-accent border border-border'
                                }`}
                        >
                            {type.replace(' Roof', '')}
                        </button>
                    ))}
                </div>

                {config.shape.roofType === 'Flat Roof' && (
                    <div className="grid grid-cols-3 gap-2">
                        {['Projection', 'Parallel Left', 'Parallel Right'].map((orientation) => (
                            <button
                                key={orientation}
                                onClick={() => handleChange('shape', 'orientation', orientation)}
                                className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${config.shape.orientation === orientation
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-background text-foreground hover:bg-accent border border-border'
                                    }`}
                            >
                                {orientation.replace(' ', '\n')}
                            </button>
                        ))}
                    </div>
                )}

                {config.shape.roofType === 'Gable Roof' && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                            {['Projection', 'Parallel'].map((orientation) => (
                                <button
                                    key={orientation}
                                    onClick={() => handleChange('shape', 'orientation', orientation)}
                                    className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${config.shape.orientation === orientation
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-background text-foreground hover:bg-accent border border-border'
                                        }`}
                                >
                                    {orientation}
                                </button>
                            ))}
                        </div>


                        <div>
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Left Gable End Type</div>
                            <div className="grid grid-cols-3 gap-2">
                                {['Gable', 'Hip', 'Dutch'].map((style) => (
                                    <button
                                        key={style}
                                        onClick={() => {
                                            if (style === 'Dutch') {
                                                alert('Dutch Gable End feature is currently under development. Coming soon!');
                                            } else {
                                                handleNestedChange('shape', 'gableStyles', 'left', style);
                                            }
                                        }}
                                        className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${
                                            style === 'Dutch' 
                                                ? 'bg-muted text-muted-foreground cursor-not-allowed opacity-50' 
                                                : config.shape.gableStyles?.left === style
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                        }`}
                                        disabled={style === 'Dutch'}
                                    >
                                        {style}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Right Gable End Type</div>
                            <div className="grid grid-cols-3 gap-2">
                                {['Gable', 'Hip', 'Dutch'].map((style) => (
                                    <button
                                        key={style}
                                        onClick={() => {
                                            if (style === 'Dutch') {
                                                alert('Dutch Gable End feature is currently under development. Coming soon!');
                                            } else {
                                                handleNestedChange('shape', 'gableStyles', 'right', style);
                                            }
                                        }}
                                        className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${
                                            style === 'Dutch' 
                                                ? 'bg-muted text-muted-foreground cursor-not-allowed opacity-50' 
                                                : config.shape.gableStyles?.right === style
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-background text-foreground hover:bg-accent border border-border'
                                        }`}
                                        disabled={style === 'Dutch'}
                                    >
                                        {style}
                                    </button>
                                ))}
                            </div>
                        </div>

                           <div>
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Roof Pitch</div>
                            <div className="grid grid-cols-4 gap-1.5">
                                {[10, 15,17,  20, 22, 22.5, 25, 30].map((pitch) => (
                                    <button
                                        key={pitch}
                                        onClick={() => handleNestedChange('shape', 'dimensions', 'pitchAngle', pitch)}
                                        className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${config.shape.dimensions.pitchAngle === pitch
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-background text-foreground hover:bg-accent border border-border'
                                            }`}
                                    >
                                        {pitch}°
                                    </button>
                                ))}
                            </div>
                        </div>


                    </div>
                )}
            </div>

            {/* Frame Dimensions Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Frame Dimensions</h3>
                <div className="mb-4 grid grid-cols-3 gap-3">
                    <div>
                        <label className="mb-1 block text-xs text-muted-foreground">Frame Length</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={config.shape.dimensions.length}
                                onChange={(e) => handleNestedChange('shape', 'dimensions', 'length', parseInt(e.target.value))}
                                className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-muted-foreground">Frame Width</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={config.shape.dimensions.width}
                                onChange={(e) => handleNestedChange('shape', 'dimensions', 'width', parseInt(e.target.value))}
                                className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-muted-foreground">Pitching Height</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={config.shape.dimensions.height}
                                onChange={(e) => handleNestedChange('shape', 'dimensions', 'height', parseInt(e.target.value))}
                                className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                        </div>
                    </div>
                </div>

                {config.shape.roofType === 'Flat Roof' && (
                    <div className="mb-4">
                        <div className="mb-2 text-xs text-muted-foreground">FFL to Sheet Underside</div>
                        <div className="space-y-3">
                            <div className="text-xs font-medium text-foreground">Roof Pitch</div>
                            <div className="relative">
                                <input
                                    type="range"
                                    min="0"
                                    max="25"
                                    step="1"
                                    value={config.shape.dimensions.pitchAngle}
                                    onChange={(e) => handleNestedChange('shape', 'dimensions', 'pitchAngle', parseInt(e.target.value))}
                                    onFocus={() => setShowPitchTooltip(true)}
                                    onBlur={() => setShowPitchTooltip(false)}
                                    onMouseDown={() => setShowPitchTooltip(true)}
                                    onMouseUp={() => setShowPitchTooltip(false)}
                                    onMouseEnter={() => setShowPitchTooltip(true)}
                                    onMouseLeave={() => setShowPitchTooltip(false)}
                                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted border border-border"
                                    style={{
                                        background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${(config.shape.dimensions.pitchAngle / 25) * 100}%, hsl(var(--muted-foreground)) ${(config.shape.dimensions.pitchAngle / 25) * 100}%, hsl(var(--muted-foreground)) 100%)`,
                                    }}
                                />
                                <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                                    <span>0°</span>
                                    <span>5°</span>
                                    <span>10°</span>
                                    <span>15°</span>
                                    <span>20°</span>
                                    <span>25°</span>
                                </div>
                                {/* Floating tooltip showing current value - only visible when interacting */}
                                {showPitchTooltip && (
                                    <div
                                        className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded shadow-lg pointer-events-none transition-opacity duration-200"
                                        style={{
                                            left: `${(config.shape.dimensions.pitchAngle / 25) * 100}%`,
                                            transform: 'translateX(-50%)',
                                        }}
                                    >
                                        {config.shape.dimensions.pitchAngle}°
                                    </div>
                                )}
                            </div>
                            {/* <div className="text-xs text-muted-foreground">minimum - 2° for Corro 310 Deck</div> */}
                        </div>

                        {/* Reverse Fall checkbox - Only show for Projection orientation */}
                        {config.shape.orientation === 'Projection' && (
                            <div className="mt-3 flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        checked={config.shape.reverseFall === true}
                                        onChange={(e) => handleChange('shape', 'reverseFall', e.target.checked)}
                                        className="h-3 w-3 rounded border-border text-primary focus:ring-ring"
                                    />
                                    <span className="text-xs text-foreground">Reverse Fall</span>
                                </div>
                            </div>
                        )}
                    </div>


                )}


            </div>

            {/* Cutouts Section - Only show for Flat Roof */}
            {config.shape.roofType === 'Flat Roof' && (
                <div>
                    <h3 className="mb-3 text-xs font-medium text-muted-foreground">Cutouts</h3>
                    <button
                        onClick={() => setShowCutoutForm(true)}
                        className="h-10 w-full rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                    >
                        ADD / MODIFY CUTOUTS
                    </button>
                </div>
            )}
        </div>
    );
}
