import React, { useState, useEffect } from 'react';
import { DesignConfig } from './types';

interface BeamsConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
}

interface PostConfig {
    type: string;
    color: string;
    alignToBeams: boolean;
    cornerPostsFullHeight: boolean;
    intermediatePostsFullHeight: boolean;
}

interface BeamConfig {
    type: string;
    color: string;
}

interface PurlinConfig {
    type: string;
    color: string;
    numExtraRows: number;
}

interface RafterConfig {
    type: string;
    color: string;
    numInternalRafters: number;
    removeIntRaftersWithNoPurlinLoad: boolean;
}

const STEEL_COLORS = {
    'Bright White / Thredbo White®': '#ffffff',
    'Off White / Surf Mist®': '#e3e3d8',
    'Smooth Cream / Classic Cream®': '#e8ddbc',
    'Merino / Paperbark®': '#c9c0a7',
    'Birch / Dune®': '#b0ada3',
    'Gull Grey / Shale Grey®': '#4a4945',
    'Armour Grey / Windspray®': '#989d8b',
    'Jasmin / Jasper®': '#6a6255',
    'Wallaroo / Wallaby®': '#7d7d78',
    'Basal / Basalt®': '#6dd670',
    'Slate Grey / Woodland Grey®': '#4d4e48',
    'Monolith / Monument®': '#333334',
    'Ebony / Night Sky®': '#030000',
    'Iron Grey / Ironstone®': '#3e444b',
    'Mountain Blue / Deep Ocean®': '#394052',
    'Caulfield Green / Cottage Green®': '#364c3e',
    'Mist Green / Pale Eucalypt®': '#7d856d',
    'Heritage Red / Manor Red®': '#582115'
};

const TIMBER_COLORS = ['Timber'];

const BeamsConfig: React.FC<BeamsConfigProps> = ({ config, handleChange }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    // Auto-set default white colors for Steel frame
    useEffect(() => {
        if (config?.frame?.type === 'Steel') {
            const defaultWhiteColor = '#ffffff';
            const oldGreenColor = '#108510';

            const needsUpdate = {
                posts: config?.beams?.posts?.color === oldGreenColor,
                fascia: config?.beams?.fascia?.color === oldGreenColor,
                purlins: config?.beams?.purlins?.color === oldGreenColor,
                rafters: config?.beams?.rafters?.color === oldGreenColor,
            };

            if (needsUpdate.posts) {
                handleChange('beams', 'posts', { ...config.beams?.posts, color: defaultWhiteColor });
            }
            if (needsUpdate.fascia) {
                handleChange('beams', 'fascia', { ...config.beams?.fascia, color: defaultWhiteColor });
            }
            if (needsUpdate.purlins) {
                handleChange('beams', 'purlins', { ...config.beams?.purlins, color: defaultWhiteColor });
            }
            if (needsUpdate.rafters) {
                handleChange('beams', 'rafters', { ...config.beams?.rafters, color: defaultWhiteColor });
            }
        }
    }, [config?.frame?.type, config, handleChange]);

    const getColorOptions = () => {
        return config?.frame?.type === 'Timber' ? TIMBER_COLORS : Object.keys(STEEL_COLORS);
    };

    const getColorCode = (colorName: string) => {
        return config?.frame?.type === 'Steel' ? STEEL_COLORS[colorName as keyof typeof STEEL_COLORS] || '#ffffff' : '#ffffff';
    };

    const [postsConfig, setPostsConfig] = useState<PostConfig>({
        type: config?.frame?.type === 'Timber' ? 'Timber Post 90x90' : 'Steel SHS Post - 65x65x1.6',
        color: config?.beams?.posts?.color
            ? (config.frame.type === 'Timber'
                ? 'Timber'
                : (() => {
                    // Handle both hex codes and color names
                    const storedColor = config.beams.posts.color;
                    if (storedColor.startsWith('#')) {
                        // It's a hex code, find the corresponding color name
                        return Object.keys(STEEL_COLORS).find(
                            (key) => STEEL_COLORS[key as keyof typeof STEEL_COLORS] === storedColor
                        ) || 'Bright White / Thredbo White®';
                    } else {
                        // It's already a color name
                        return storedColor;
                    }
                })())
            : config?.frame?.type === 'Timber'
            ? 'Timber'
            : 'Bright White / Thredbo White®',
        alignToBeams: config?.beams?.posts?.alignToBeams ?? true,
        cornerPostsFullHeight: config?.beams?.posts?.cornerFullHeight ?? true,
        intermediatePostsFullHeight: config?.beams?.posts?.intermediateFullHeight ?? false,
    });

    const [fasciaBeamsConfig, setFasciaBeamsConfig] = useState<BeamConfig>({
        type: config?.frame?.type === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1',
        color: config?.beams?.fascia?.color
            ? (config.frame.type === 'Timber'
                ? 'Timber'
                : (() => {
                    // Handle both hex codes and color names
                    const storedColor = config.beams.fascia.color;
                    if (storedColor.startsWith('#')) {
                        // It's a hex code, find the corresponding color name
                        return Object.keys(STEEL_COLORS).find(
                            (key) => STEEL_COLORS[key as keyof typeof STEEL_COLORS] === storedColor
                        ) || 'Bright White / Thredbo White®';
                    } else {
                        // It's already a color name
                        return storedColor;
                    }
                })())
            : config?.frame?.type === 'Timber'
            ? 'Timber'
            : 'Bright White / Thredbo White®',
    });

    const [purlinsConfig, setPurlinsConfig] = useState<PurlinConfig>({
        type: config?.frame?.type === 'Timber' ? 'Timber Beam - 70x45' : 'Steel Beam - 100x65x1',
        color: config?.beams?.purlins?.color
            ? (config.frame.type === 'Timber'
                ? 'Timber'
                : (() => {
                    // Handle both hex codes and color names
                    const storedColor = config.beams.purlins.color;
                    if (storedColor.startsWith('#')) {
                        // It's a hex code, find the corresponding color name
                        return Object.keys(STEEL_COLORS).find(
                            (key) => STEEL_COLORS[key as keyof typeof STEEL_COLORS] === storedColor
                        ) || 'Bright White / Thredbo White®';
                    } else {
                        // It's already a color name
                        return storedColor;
                    }
                })())
            : config?.frame?.type === 'Timber'
            ? 'Timber'
            : 'Bright White / Thredbo White®',
        numExtraRows: config?.beams?.purlins?.numExtraRows ?? 0,
    });

    const [raftersConfig, setRaftersConfig] = useState<RafterConfig>({
        type: config?.frame?.type === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1',
        color: config?.beams?.rafters?.color
            ? (config.frame.type === 'Timber'
                ? 'Timber'
                : (() => {
                    // Handle both hex codes and color names
                    const storedColor = config.beams.rafters.color;
                    if (storedColor.startsWith('#')) {
                        // It's a hex code, find the corresponding color name
                        return Object.keys(STEEL_COLORS).find(
                            (key) => STEEL_COLORS[key as keyof typeof STEEL_COLORS] === storedColor
                        ) || 'Bright White / Thredbo White®';
                    } else {
                        // It's already a color name
                        return storedColor;
                    }
                })())
            : config?.frame?.type === 'Timber'
            ? 'Timber'
            : 'Bright White / Thredbo White®',
        numInternalRafters: config?.beams?.rafters?.internalCount ?? 1,
        removeIntRaftersWithNoPurlinLoad: config?.beams?.rafters?.removeIntRaftersWithNoPurlinLoad ?? false,
    });

    const steelPostTypeOptions = [
        'Aluminium SHS Post - 65x65x1.6',
        'Aluminium SHS Post - 65x65x2',
        'Aluminium SHS Post - 100x100x6',
        'Steel SHS Post - 65x65x1.6',
        'Steel SHS Post - 89x89x2',
        'Steel SHS Post - 89x89x3.5',
        'Steel SHS Post - 89x89x5',
        'Steel SHS Post - 100x100x3',
        'Steel SHS Post - 100x100x4',
        'Steel SHS Post - 100x100x5',
        'Steel SHS Post - 125x125x4',
    ];

    const timberPostTypeOptions = [
        'Timber Post 90x90',
        'Timber Post 100x100',
        'Timber Post 115x115',
        'Timber Post 125x125',
    ];

    const getPostTypeOptions = () => {
        return config?.frame?.type === 'Timber' ? timberPostTypeOptions : steelPostTypeOptions;
    };

    const steelBeamTypeOptions = [
        'Steel Beam - 100x65x1',
        'Steel Beam - 150x65x1.2',
        'Steel Beam - 200x65x1.2',
    ];

    const timberBeamTypeOptions = [
        'Timber Beam - 140x45',
        'Timber Beam - 190x45',
        'Timber Beam - 240x45',
        'Timber Beam - 290x45',
    ];

    const getBeamTypeOptions = () => {
        return config?.frame?.type === 'Timber' ? timberBeamTypeOptions : steelBeamTypeOptions;
    };

    const timberPurlinTypeOptions = [
        'Timber Beam - 70x45',
        'Timber Beam - 90x45',
    ];

    const timberRafterTypeOptions = [
        'Timber Beam - 140x45',
        'Timber Beam - 190x45',
        'Timber Beam - 240x45',
        'Timber Beam - 290x45',
    ];

    const getPurlinTypeOptions = () => {
        return config?.frame?.type === 'Timber' ? timberPurlinTypeOptions : steelBeamTypeOptions;
    };

    const getRafterTypeOptions = () => {
        return config?.frame?.type === 'Timber' ? timberRafterTypeOptions : steelBeamTypeOptions;
    };

    const handleResetPostModifications = () => {
        const defaultColor = config?.frame?.type === 'Timber' ? 'Timber' : 'Bright White / Thredbo White®';
        const defaultType = config?.frame?.type === 'Timber' ? 'Timber Post 90x90' : 'Steel SHS Post - 65x65x1.6';
        const newPostsConfig = {
            type: defaultType,
            color: defaultColor,
            alignToBeams: true,
            cornerPostsFullHeight: true,
            intermediatePostsFullHeight: false,
        };
        setPostsConfig(newPostsConfig);
        handleChange('beams', 'posts', {
            ...newPostsConfig,
            color: getColorCode(defaultColor),
            cornerFullHeight: true,
            intermediateFullHeight: false,
        });
    };

    const handleResetBeamModifications = () => {
        const defaultColor = config?.frame?.type === 'Timber' ? 'Timber' : 'Bright White / Thredbo White®';
        const defaultFasciaType = config?.frame?.type === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1';
        const defaultPurlinType = config?.frame?.type === 'Timber' ? 'Timber Beam - 70x45' : 'Steel Beam - 100x65x1';
        const defaultRafterType = config?.frame?.type === 'Timber' ? 'Timber Beam - 140x45' : 'Steel Beam - 100x65x1';
        
        const newFasciaConfig = { type: defaultFasciaType, color: defaultColor };
        const newPurlinsConfig = { type: defaultPurlinType, color: defaultColor, numExtraRows: 0 };
        const newRaftersConfig = {
            type: defaultRafterType,
            color: defaultColor,
            numInternalRafters: 1,
            removeIntRaftersWithNoPurlinLoad: false,
        };

        setFasciaBeamsConfig(newFasciaConfig);
        setPurlinsConfig(newPurlinsConfig);
        setRaftersConfig(newRaftersConfig);

        handleChange('beams', 'fascia', { ...newFasciaConfig, color: getColorCode(defaultColor) });
        handleChange('beams', 'purlins', { ...newPurlinsConfig, color: getColorCode(defaultColor), extraRows: 0 });
        handleChange('beams', 'rafters', {
            ...newRaftersConfig,
            color: getColorCode(defaultColor),
            internalCount: 1,
        });
    };

    const NumberButton: React.FC<{ number: number; isActive: boolean; onClick: () => void }> = ({ number, isActive, onClick }) => (
        <button
            onClick={onClick}
            className={`h-8 w-8 rounded text-xs font-semibold uppercase transition-colors ${
                isActive ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-accent border border-border'
            }`}
        >
            {number}
        </button>
    );

    return (
        <>
            {isExpanded && (
                <div className="space-y-5 bg-muted p-4">
                    {/* Posts Section */}
                    <div>
                        <h3 className="mb-3 text-xs font-medium text-muted-foreground">Posts</h3>
                        <select
                            value={postsConfig.type}
                            onChange={(e) => {
                                const newType = e.target.value;
                                setPostsConfig({ ...postsConfig, type: newType });
                                handleChange('beams', 'posts', { ...postsConfig, type: newType });
                            }}
                            className="mb-3 h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                        >
                            {getPostTypeOptions().map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                        <div className="mb-4">
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Colour</div>
                            <select
                                value={postsConfig.color}
                                onChange={(e) => {
                                    const selectedColor = e.target.value;
                                    const newPostsConfig = { ...postsConfig, color: selectedColor };
                                    setPostsConfig(newPostsConfig);
                                    handleChange('beams', 'posts', {
                                        ...newPostsConfig,
                                        color: getColorCode(selectedColor),
                                        alignToBeams: newPostsConfig.alignToBeams,
                                        cornerFullHeight: newPostsConfig.cornerPostsFullHeight,
                                        intermediateFullHeight: newPostsConfig.intermediatePostsFullHeight,
                                    });
                                }}
                                className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                            >
                                {getColorOptions().map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="mb-4 space-y-2">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={postsConfig.alignToBeams}
                                    onChange={(e) => {
                                        const checked = e.target.checked;
                                        setPostsConfig({ ...postsConfig, alignToBeams: checked });
                                        handleChange('beams', 'posts', { ...postsConfig, alignToBeams: checked });
                                    }}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-xs text-blue-600">Align Posts to Beams</span>
                            </label>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={postsConfig.cornerPostsFullHeight}
                                    onChange={(e) => {
                                        const checked = e.target.checked;
                                        setPostsConfig({ ...postsConfig, cornerPostsFullHeight: checked });
                                        handleChange('beams', 'posts', {
                                            ...postsConfig,
                                            cornerFullHeight: checked,
                                        });
                                    }}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-xs text-blue-600">Corner Posts Full Height</span>
                            </label>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={postsConfig.intermediatePostsFullHeight}
                                    onChange={(e) => {
                                        const checked = e.target.checked;
                                        setPostsConfig({ ...postsConfig, intermediatePostsFullHeight: checked });
                                        handleChange('beams', 'posts', {
                                            ...postsConfig,
                                            intermediateFullHeight: checked,
                                        });
                                    }}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-xs text-blue-600">Intermediate Posts Full Height</span>
                            </label>
                        </div>
                        <button
                            onClick={handleResetPostModifications}
                            className="h-10 w-full rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                        >
                            RESET POST MODIFICATIONS (AREA)
                        </button>
                    </div>

                    {/* Fascia Beams Section */}
                    <div>
                        <h3 className="mb-3 text-xs font-medium text-muted-foreground">Fascia Beams</h3>
                        <select
                            value={fasciaBeamsConfig.type}
                            onChange={(e) => {
                                const newType = e.target.value;
                                setFasciaBeamsConfig({ ...fasciaBeamsConfig, type: newType });
                                handleChange('beams', 'fascia', { ...fasciaBeamsConfig, type: newType });
                            }}
                            className="mb-3 h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                        >
                            {getBeamTypeOptions().map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                        <div className="mb-4">
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Colour</div>
                            <select
                                value={fasciaBeamsConfig.color}
                                onChange={(e) => {
                                    const selectedColor = e.target.value;
                                    const newFasciaConfig = { ...fasciaBeamsConfig, color: selectedColor };
                                    setFasciaBeamsConfig(newFasciaConfig);
                                    handleChange('beams', 'fascia', {
                                        ...newFasciaConfig,
                                        color: getColorCode(selectedColor),
                                    });
                                }}
                                className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                            >
                                {getColorOptions().map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Purlins Section */}
                    <div>
                        <h3 className="mb-3 text-xs font-medium text-muted-foreground">Purlins</h3>
                        <select
                            value={purlinsConfig.type}
                            onChange={(e) => {
                                const newType = e.target.value;
                                setPurlinsConfig({ ...purlinsConfig, type: newType });
                                handleChange('beams', 'purlins', { ...purlinsConfig, type: newType });
                            }}
                            className="mb-3 h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                        >
                            {getPurlinTypeOptions().map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                        <div className="mb-4">
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Colour</div>
                            <select
                                value={purlinsConfig.color}
                                onChange={(e) => {
                                    const selectedColor = e.target.value;
                                    const newPurlinsConfig = { ...purlinsConfig, color: selectedColor };
                                    setPurlinsConfig(newPurlinsConfig);
                                    handleChange('beams', 'purlins', {
                                        ...newPurlinsConfig,
                                        color: getColorCode(selectedColor),
                                        extraRows: newPurlinsConfig.numExtraRows, // Use new state values
                                    });
                                }}
                                className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                            >
                                {getColorOptions().map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="mb-4">
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Num Extra Purlin Rows</div>
                            <div className="grid grid-cols-9 gap-1">
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                                    <NumberButton
                                        key={num}
                                        number={num}
                                        isActive={purlinsConfig.numExtraRows === num}
                                        onClick={() => {
                                            const newPurlinsConfig = { ...purlinsConfig, numExtraRows: num };
                                            setPurlinsConfig(newPurlinsConfig);
                                            handleChange('beams', 'purlins', {
                                                ...newPurlinsConfig,
                                                extraRows: num, // Use correct property name
                                            });
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Rafters Section */}
                    <div>
                        <h3 className="mb-3 text-xs font-medium text-muted-foreground">Rafters</h3>
                        <select
                            value={raftersConfig.type}
                            onChange={(e) => {
                                const newType = e.target.value;
                                setRaftersConfig({ ...raftersConfig, type: newType });
                                handleChange('beams', 'rafters', { ...raftersConfig, type: newType });
                            }}
                            className="mb-3 h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                        >
                            {getRafterTypeOptions().map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                        <div className="mb-4">
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Colour</div>
                            <select
                                value={raftersConfig.color}
                                onChange={(e) => {
                                    const selectedColor = e.target.value;
                                    const newRaftersConfig = { ...raftersConfig, color: selectedColor };
                                    setRaftersConfig(newRaftersConfig);
                                    handleChange('beams', 'rafters', {
                                        ...newRaftersConfig,
                                        color: getColorCode(selectedColor),
                                        internalCount: newRaftersConfig.numInternalRafters, // Use new state values
                                    });
                                }}
                                className="h-10 w-full rounded border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                            >
                                {getColorOptions().map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="mb-4">
                            <div className="mb-2 text-xs font-medium text-muted-foreground">Number of Internal Rafters</div>
                            <div className="grid grid-cols-10 gap-1">
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                                    <NumberButton
                                        key={num}
                                        number={num}
                                        isActive={raftersConfig.numInternalRafters === num}
                                        onClick={() => {
                                            const newRaftersConfig = { ...raftersConfig, numInternalRafters: num };
                                            setRaftersConfig(newRaftersConfig);
                                            handleChange('beams', 'rafters', {
                                                ...newRaftersConfig,
                                                internalCount: num, // Use correct property name
                                            });
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="mb-4">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={raftersConfig.removeIntRaftersWithNoPurlinLoad}
                                    onChange={(e) => {
                                        const checked = e.target.checked;
                                        setRaftersConfig({ ...raftersConfig, removeIntRaftersWithNoPurlinLoad: checked });
                                        handleChange('beams', 'rafters', {
                                            ...raftersConfig,
                                            removeIntRaftersWithNoPurlinLoad: checked,
                                        });
                                    }}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-xs text-gray-600">Remove Int. Rafters with no purlin load</span>
                            </label>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div>
                        <button
                            onClick={handleResetBeamModifications}
                            className="mb-3 h-10 w-full rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                        >
                            RESET BEAM MODIFICATIONS (AREA)
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                            <button className="h-10 rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90">
                                ADD EXTRA BEAM
                            </button>
                            <button className="h-10 rounded bg-background text-xs font-semibold text-foreground uppercase transition-colors hover:bg-accent border border-border">
                                WIPE ALL (AREA)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default BeamsConfig;
