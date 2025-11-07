import React, { useEffect } from 'react';
import { DesignConfig } from './types';

interface AttachmentConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
    handleNestedChange: (section: string, nestedSection: string, key: string, value: any) => void;
    setConfig: (config: DesignConfig) => void;
    onConfigChange: (config: DesignConfig) => void;
}

export default function AttachmentConfig({ config, handleChange, handleNestedChange, setConfig, onConfigChange }: AttachmentConfigProps) {
    const eaveWidths = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900];
    const [eaveWidthInput, setEaveWidthInput] = React.useState(config.roof.eaveWidth || 0);

    // Sync eaveWidthInput with config.roof.eaveWidth
    useEffect(() => {
        setEaveWidthInput(config.roof.eaveWidth || 0);
    }, [config.roof.eaveWidth]);

    const handleEaveWidthInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = parseInt(e.target.value) || 0;
        value = Math.round(value / 10) * 10;
        value = Math.max(0, Math.min(900, value));
        setEaveWidthInput(value);
    };

    const applyEaveWidth = () => {
        handleChange('roof', 'eaveWidth', eaveWidthInput);
    };

    const floorTextureOptions = [
        { value: 'Blank', label: 'Blank' },
        { value: 'FloorWood', label: 'Timber' },
        { value: 'Paving', label: 'Paving' },
        { value: 'Sandstone', label: 'Sandstone' },
        { value: 'Concrete', label: 'Concrete' },
    ];

    return (
        <div className="space-y-5 bg-muted p-4">
            {/* Roof Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Roof</h3>

                {/* Type and Colour in same row */}
                <div className="mb-3 grid grid-cols-2 gap-4">
                    <div>
                        <div className="mb-2 text-xs text-muted-foreground">Type</div>
                        <div className="grid grid-cols-2 gap-2">
                            {['Sheet', 'Tile'].map((type) => (
                                <button
                                    key={type}
                                    onClick={() => handleChange('roof', 'type', type)}
                                    className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${
                                        config.roof.type === type ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-accent border border-border'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="mb-2 text-xs text-muted-foreground">Colour</div>
                        <div className="relative">
                            <input
                                type="color"
                                value={config.roof.color}
                                onChange={(e) => handleChange('roof', 'color', e.target.value)}
                                className="h-8 w-full cursor-pointer rounded border border-border bg-background"
                            />
                            <div className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                                    <path d="M1 1l5 5 5-5" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pitch Section */}
                <div className="mb-3">
                    <div className="mb-2 text-xs text-muted-foreground">Pitch</div>
                    <div className="grid grid-cols-4 gap-2">
                        {[15, 17.5, 20, 22.5, 25, 27.5, 30].map((pitch) => (
                            <button
                                key={pitch}
                                onClick={() => handleChange('roof', 'pitch', pitch)}
                                className={`h-8 rounded text-xs font-semibold transition-colors ${
                                    config.roof.pitch === pitch ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-accent border border-border'
                                }`}
                            >
                                {pitch}°
                            </button>
                        ))}
                    </div>
                </div>

                {/* Eave Width Section */}
                <div className="mb-3">
                    <div className="mb-2 text-xs text-muted-foreground">Eave Width</div>
                    <div className="flex items-center gap-2 mb-2">
                        <input
                            type="number"
                            min="0"
                            max="900"
                            step="10"
                            value={eaveWidthInput}
                            onChange={handleEaveWidthInput}
                            className="h-8 w-20 rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                        />
                        <span className="text-xs text-muted-foreground">mm</span>
                        <button
                            onClick={applyEaveWidth}
                            className="h-8 rounded bg-primary px-3 text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                        >
                            Apply
                        </button>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="900"
                        step="10"
                        value={config.roof.eaveWidth || 0}
                        onChange={(e) => handleChange('roof', 'eaveWidth', parseInt(e.target.value))}
                        className="w-full"
                        list="eave-width-markers"
                    />
                    <datalist id="eave-width-markers">
                        {eaveWidths.map((width) => (
                            <option key={width} value={width} label={width.toString()} />
                        ))}
                    </datalist>
                    <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                        {eaveWidths.map((width) => (
                            <span key={width}>{width}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Frame Construction Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Frame Construction</h3>
                <div className="relative">
                    <select
                        value={config.frame.construction}
                        onChange={(e) => handleChange('frame', 'construction', e.target.value)}
                        className="h-8 w-full appearance-none rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                    >
                        <option value="Timber Frame - Lightweight Cladding">Timber Frame - Lightweight Cladding</option>
                        <option value="Timber Frame - Double Brick/Masonry">Timber Frame - Double Brick/Masonry</option>
                        <option value="Timber Frame - Brick Veneer">Timber Frame - Brick Veneer</option>
                        <option value="Steel Framed">Steel Framed</option>
                    </select>
                    <div className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
                        <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                            <path d="M1 1l5 5 5-5" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Wall Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Wall</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <div className="mb-2 text-xs text-muted-foreground">Texture</div>
                        <div className="relative">
                            <select
                                value={config.wall.texture}
                                onChange={(e) => handleChange('wall', 'texture', e.target.value)}
                                className="h-8 w-full appearance-none rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                            >
                                {['Blank', 'Timber', 'RedBrick', 'Rendered'].map((texture) => (
                                    <option key={texture} value={texture}>
                                        {texture}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                                    <path d="M1 1l5 5 5-5" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="mb-2 text-xs text-muted-foreground">Colour</div>
                        <div className="relative">
                            <input
                                type="color"
                                value={config.wall.color}
                                onChange={(e) => handleChange('wall', 'color', e.target.value)}
                                className="h-8 w-full cursor-pointer rounded border border-border bg-background"
                            />
                            <div className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                                    <path d="M1 1l5 5 5-5" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floor Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Floor</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <div className="mb-2 text-xs text-muted-foreground">Texture</div>
                        <div className="relative">
                            <select
                                value={config.floor.texture}
                                onChange={(e) => handleChange('floor', 'texture', e.target.value)}
                                className="h-8 w-full appearance-none rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                            >
                                {floorTextureOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                                    <path d="M1 1l5 5 5-5" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="mb-2 text-xs text-muted-foreground">Colour</div>
                        <div className="relative">
                            <input
                                type="color"
                                value={config.floor.color}
                                onChange={(e) => handleChange('floor', 'color', e.target.value)}
                                className="h-8 w-full cursor-pointer rounded border border-border bg-background"
                            />
                            <div className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2">
                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                                    <path d="M1 1l5 5 5-5" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Reset Button */}
            <div className="pt-2">
                <button
                    onClick={() => {
                        const newConfig = {
                            ...config,
                            frame: { ...config.frame, attachment: '' },
                            wall: { texture: 'Timber', color: '#ffffff' },
                            floor: { texture: 'Concrete', color: '#ffffff' },
                            roof: { ...config.roof, type: 'Sheet', pitch: 22.5, color: '#ffffff', eaveWidth: 0 },
                        };
                        setConfig(newConfig);
                        onConfigChange(newConfig);
                    }}
                    className="h-10 w-full rounded bg-primary text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                >
                    RESET ALL ATTACHMENTS (AREA)
                </button>
            </div>
        </div>
    );
}
