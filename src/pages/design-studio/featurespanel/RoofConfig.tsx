import { DesignConfig } from './types';

interface RoofConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
    handleNestedChange: (section: string, nestedSection: string, key: string, value: any) => void;
}

export default function RoofConfig({ config, handleChange, handleNestedChange }: RoofConfigProps) {
    const colors = [
        'UNDECIDED',
        'Bright White / Thredbo White',
        'Off White / Surf Mist',
        'Smooth Cream / Classic Cream',
        'Merino / Paperbark',
        'Birch / Dune',
        'Gull Grey / Shale Grey',
        'Armour Grey / Windspray',
        'Jasmin / Jasper',
        'Wallaroo / Wallaby',
        'Basal / Basalt',
        'Slate Grey / Woodland Grey',
        'Monolith / Monument',
        'Ebony / Night Sky',
        'Iron Grey / Ironstone',
        'Mountain Blue / Deep Ocean',
        'Caulfield Green / Cottage Green',
        'Mist Green / Pale Eucalypt',
        'Heritage Red / Manor Red',
    ];

    const getSkylightOptions = () => {
        switch (config.roofing.material) {
            case 'Ribbed Insulated Roofing 50MM':
            case 'Ribbed Insulated Roofing 75MM':
            case 'Ribbed Insulated Roofing 100MM':
            case 'Ribbed Insulated Roofing 125MM':
            case 'Ribbed Insulated Roofing 150MM':
            case 'Corrugated Insulated Roofing 50MM':
            case 'Corrugated Insulated Roofing 75MM':
            case 'Corrugated Insulated Roofing 100MM':
            case 'Corrugated Insulated Roofing 125MM':
            case 'Corrugated Insulated Roofing 150MM':
                return ['Insulated - Skylight Strip'];
            case 'V-Line 0.42':
            case 'V-Line 0.48':
                return ['(width) - Single Skin - Skylight Strip 100 & 300'];
            case 'Corrugated Colorbond 0.42':
            case 'Corrugated Colorbond 0.48':
                return ['Corrugated Polycarbonate Skylight 762'];
            case 'Trimdek 0.42':
            case 'Trimdek 0.48':
                return ['Trimdek Polycarbonate Skylight 762'];
            case 'Corrugated Polycarbonate':
            case 'Trimdek Polycarbonate':
                return ['No Skylight Option'];
            default:
                return ['Cent 310 Deck Polycarbonate'];
        }
    };

    // Roofsheet categories
    const roofsheetCategories = [
        'Insulated Roofing',
        'Single Skin Metal Roofing',
        'Single Skin Polycarbonate Roofing',
    ];
    // Roofsheet types by category
    const roofsheetTypes: Record<string, string[]> = {
        'Insulated Roofing': [
            'Ribbed Insulated Roofing 50MM',
            'Ribbed Insulated Roofing 75MM',
            'Ribbed Insulated Roofing 100MM',
            'Ribbed Insulated Roofing 125MM',
            'Ribbed Insulated Roofing 150MM',
            'Corrugated Insulated Roofing 50MM',
            'Corrugated Insulated Roofing 75MM',
            'Corrugated Insulated Roofing 100MM',
            'Corrugated Insulated Roofing 125MM',
            'Corrugated Insulated Roofing 150MM',
        ],
        'Single Skin Metal Roofing': [
            'V-Line 0.42',
            'V-Line 0.48',
            'Corrugated Colorbond 0.42',
            'Corrugated Colorbond 0.48',
            'Trimdek 0.42',
            'Trimdek 0.48',
        ],
        'Single Skin Polycarbonate Roofing': [
            'Corrugated Polycarbonate',
            'Trimdek Polycarbonate',
        ],
    };

    const handleRoofSheetingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const roofsheet = e.target.value;
        const firstRoofsheetType = roofsheetTypes[roofsheet][0];
        // Batch update both values at once
        handleChange('roofing', '', { ...config.roofing, roofsheet, roofsheetType: firstRoofsheetType });
    };

    const handleRoofsheetTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const roofsheetType = e.target.value;
        handleChange('roofing', 'roofsheetType', roofsheetType);
    };

    const getRoofType = () => {
        for (const [type, options] of Object.entries(roofsheetTypes)) {
            if (options.includes(config.roofing.roofsheetType)) return type;
        }
        return config.roofing.roofsheet || 'Insulated Roofing';
    };

    return (
        <div className="space-y-5 bg-muted p-4">
            {/* Roof Sheeting Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Roof Sheeting</h3>
                {/* Roofsheet Dropdown */}
                <div>
                    <div className="mb-2 text-xs font-medium text-muted-foreground">Roof Sheet</div>
                    <select
                        value={config.roofing.roofsheet}
                        onChange={handleRoofSheetingChange}
                        className="h-8 w-full rounded border border-border bg-background px-2 text-xs text-foreground"
                    >
                        {roofsheetCategories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Roofsheet Type Dropdown */}
                <div>
                    <div className="mb-2 text-xs font-medium text-muted-foreground">Roof Sheet Type</div>
                    <select
                        value={config.roofing.roofsheetType}
                        onChange={handleRoofsheetTypeChange}
                        className="h-8 w-full rounded border border-border bg-background px-2 text-xs text-foreground"
                    >
                        {roofsheetTypes[config.roofing.roofsheet]?.map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Material and Span Allowance Row */}
                {/* <div className="mb-4 grid grid-cols-2 gap-3">
                    <div>
                        <div className="mb-2 text-xs font-medium text-muted-foreground">Material</div>
                        <button className="h-8 w-full rounded bg-primary text-xs font-semibold text-primary-foreground uppercase">COLORBOND 0.42</button>
                    </div>
                    <div>
                        <div className="mb-2 text-xs font-medium text-muted-foreground">Span Allowance</div>
                        <select
                            value={config.roofing.span}
                            onChange={(e) => handleChange('roofing', 'span', e.target.value)}
                            className="h-8 w-full rounded border border-border bg-background px-2 text-xs text-foreground focus:border-ring focus:outline-none"
                        >
                            <option value="No Foot Traffic">NO FOOT TRAFFIC</option>
                            <option value="Non-Trafficable">NON-TRAFFICABLE</option>
                        </select>
                        <div className="mt-1 grid grid-cols-3 gap-1 text-xs text-muted-foreground">
                            <div className="text-center">
                                <div className="font-medium">END SPAN</div>
                                <div>4000mm</div>
                            </div>
                            <div className="text-center">
                                <div className="font-medium">INTERNAL</div>
                                <div>4000mm</div>
                            </div>
                            <div className="text-center">
                                <div className="font-medium">O/H</div>
                                <div>600mm</div>
                            </div>
                        </div>
                    </div>
                </div> */}

                {/* Color Section */}
                <div className="mb-4">
                    <div className="mb-2 text-xs font-medium text-muted-foreground">Colour</div>
                    <select
                        value={config.roofing.color}
                        onChange={(e) => handleChange('roofing', 'color', e.target.value)}
                        className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                    >
                        {colors.map((color) => (
                            <option key={color} value={color}>
                                {color}
                            </option>
                        ))}
                        {/* <option value="undefined">Note defined</option> */}
                    </select>
                </div>

                {/* Sheet Laying Section */}
                <div className="mb-4">
                    <div className="mb-2 text-xs font-medium text-muted-foreground">Sheet Laying</div>
                    <div className="grid grid-cols-4 gap-2">
                        {['Auto', 'Left', 'Right', 'Offset'].map((laying) => (
                            <button
                                key={laying}
                                onClick={() => handleChange('roofing', 'laying', laying)}
                                className={`h-8 rounded text-xs font-semibold uppercase transition-colors ${
                                    config.roofing.laying === laying ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-accent border border-border'
                                }`}
                            >
                                {laying}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Sheet Overhangs Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Sheet Overhangs</h3>
                <div className="grid grid-cols-4 gap-3">
                    {[
                        { key: 'front', label: 'Front' },
                        { key: 'back', label: 'Back' },
                        { key: 'left', label: 'Left' },
                        { key: 'right', label: 'Right' },
                    ].map(({ key, label }) => (
                        <div key={key}>
                            <label className="mb-1 block text-xs text-muted-foreground">{label}</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={config.roofing.overhangs[key as keyof typeof config.roofing.overhangs]}
                                    onChange={(e) => handleNestedChange('roofing', 'overhangs', key, parseInt(e.target.value))}
                                    className="h-8 w-full rounded border border-border bg-background px-2 pr-8 text-xs text-foreground focus:border-ring focus:outline-none"
                                />
                                <span className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">mm</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Skylight Section */}
            <div>
                <h3 className="mb-3 text-xs font-medium text-muted-foreground">Skylight</h3>
                <div className="flex space-y-3">
                    <select
                        value={(config.roofing as any).skylight || getSkylightOptions()[0]}
                        onChange={(e) => handleChange('roofing', 'skylight', e.target.value)}
                        className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                    >
                        {getSkylightOptions().map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>

                    <select
                        value="Opal"
                        onChange={(e) => handleChange('roofing', 'color', e.target.value)}
                        className="ml-2 h-10 w-3/12 rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                    >
                        <option value="Opal">Opal</option>
                    </select>
                </div>
                <button
                    onClick={() => handleChange('roof', 'skylight', false)}
                    className="h-10 w-full rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                >
                    REMOVE SKYLIGHTS
                </button>
            </div>
        </div>
    );
}
