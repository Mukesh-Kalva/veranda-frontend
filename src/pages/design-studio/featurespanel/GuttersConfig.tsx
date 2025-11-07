import { DesignConfig } from './types';
import { GUTTER_SPECIFICATIONS, GUTTER_GUARD_OPTIONS } from '../canvas/GuttersAndDownpipes';

// Color mapping for gutters and downpipes
const GUTTER_COLORS = {
    'Undecided': '#D9D9D9',
    'Bright White | Thredbo White®': '#ffffff',
    'Off White | Surf Mist®': '#e3e3d8',
    'Smooth Cream | Classic Cream®': '#e8ddbc',
    'Merino | Paperbark®': '#c9c0a7',
    'Birch | Dune®': '#b0ada3',
    'Gull Grey | Shale Grey®': '#4a4945',
    'Armour Grey | Windspray®': '#989d8b',
    'Jasmin | Jasper®': '#6a6255',
    'Wallaroo | Wallaby®': '#7d7d78',
    'Basal | Basalt®': '#6dd670',
    'Slate Grey | Woodland Grey®': '#4d4e48',
    'Monolith | Monument®': '#333334',
    'Ebony | Night Sky®': '#030000',
    'Iron Grey | Ironstone®': '#3e44b',
    'Mountain Blue | Deep Ocean®': '#394052',
    'Caulfield Green | Cottage Green®': '#364c3e',
    'Mist Green | Pale Eucalypt®': '#7d856d',
    'Heritage Red | Manor Red®': '#582115'
};

interface GuttersConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
}

export default function GuttersConfig({ config, handleChange }: GuttersConfigProps) {
    const selectedGutter = GUTTER_SPECIFICATIONS[config.gutters.type as keyof typeof GUTTER_SPECIFICATIONS];

    return (
        <div className="space-y-5 bg-muted p-4">
            {/* Gutters Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">GUTTERS & DOWNPIPES</h3>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <select
                                value={config.gutters.type}
                                onChange={(e) => handleChange('gutters', 'type', e.target.value)}
                                className="h-8 w-full appearance-none rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                                    backgroundPosition: 'right 0.5rem center',
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: '1.5em 1.5em',
                                }}
                            >
                                {[
                                    'Ezifit Gutter Slotted',
                                    '125 Quad Gutter High Front Slotted',
                                    '150 Quad Gutter Low Front Unslotted',
                                    '124mm Gutter Slotted/Unslotted',
                                    '155mm Folded Gutter Unslotted',
                                ].map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <select
                                value={config.gutters.color}
                                onChange={(e) => {
                                    handleChange('gutters', 'color', e.target.value);
                                }}
                                className="h-8 w-full appearance-none rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                                    backgroundPosition: 'right 0.5rem center',
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: '1.5em 1.5em',
                                }}
                            >
                                {Object.entries(GUTTER_COLORS).map(([name, code]) => (
                                    <option key={code} value={code}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Gutter Specifications Display */}
                    {selectedGutter && (
                        <div className="rounded border border-border bg-background p-2 text-xs">
                            <div className="mb-1 font-medium">{selectedGutter.description}</div>
                            <div className="grid grid-cols-3 gap-2 text-muted-foreground">
                                <div>
                                    <span className="font-medium">Width:</span> {selectedGutter.width}mm
                                </div>
                                <div>
                                    <span className="font-medium">Height:</span> {selectedGutter.height}mm
                                </div>
                                <div>
                                    <span className="font-medium">Depth:</span> {selectedGutter.depth}mm
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Box Gutter Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">BOX GUTTER</h3>
                <div className="mb-3 grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs text-muted-foreground">Width</label>
                        <select
                            value={config.gutters.boxGutter.width}
                            onChange={(e) => handleChange('gutters', 'boxGutter', { ...config.gutters.boxGutter, width: parseInt(e.target.value) })}
                            className="h-8 w-full appearance-none rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                            style={{
                                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                                backgroundPosition: 'right 0.5rem center',
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: '1.5em 1.5em',
                            }}
                        >
                            {[100, 150, 200, 250, 300].map((width) => (
                                <option key={width} value={width}>
                                    {width} mm
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs text-muted-foreground">Colour</label>
                        <select
                            value={config.gutters.boxGutter.color}
                            onChange={(e) => handleChange('gutters', 'boxGutter', { ...config.gutters.boxGutter, color: e.target.value })}
                            className="h-8 w-full appearance-none rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                            style={{
                                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                                backgroundPosition: 'right 0.5rem center',
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: '1.5em 1.5em',
                            }}
                        >
                            {Object.entries(GUTTER_COLORS).map(([name, code]) => (
                                <option key={code} value={code}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Downpipes Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">DOWNPIPES</h3>
                <div className="mb-3">
                    <select
                        value={config.gutters.downpipe.type}
                        onChange={(e) => handleChange('gutters', 'downpipe', { ...config.gutters.downpipe, type: e.target.value })}
                        className="h-8 w-full appearance-none rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                        style={{
                            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                            backgroundPosition: 'right 0.5rem center',
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: '1.5em 1.5em',
                        }}
                    >
                        {[
                            '100mm x 75mm Square Downpipe (steel)',
                            '65mm Round Downpipe (PVC)',
                            '80mm Round Downpipe (PVC)',
                            '90mm Round Downpipe (PVC)',
                        ].map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="mb-3">
                    <select
                        value={config.gutters.downpipe.color}
                        onChange={(e) => {
                            handleChange('gutters', 'downpipe', { ...config.gutters.downpipe, color: e.target.value });
                        }}
                        className="h-8 w-full appearance-none rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                        style={{
                            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                            backgroundPosition: 'right 0.5rem center',
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: '1.5em 1.5em',
                        }}
                    >
                        {Object.entries(GUTTER_COLORS).map(([name, code]) => (
                            <option key={code} value={code}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center space-x-2">
                    <input
                        type="checkbox"
                        checked={config.gutters.downpipe.autoAdd}
                        onChange={(e) => handleChange('gutters', 'downpipe', { ...config.gutters.downpipe, autoAdd: e.target.checked })}
                        className="h-3 w-3 rounded border-border text-primary focus:ring-ring"
                    />
                    <span className="text-xs text-foreground">Automatically Add Downpipes (Recommended)</span>
                </div>
            </div>


        </div>
    );
}
