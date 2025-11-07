import { ChevronDown, ChevronUp, Columns, Download, Droplet, Home, Monitor, Ruler, Square, Wrench } from 'lucide-react';
import AttachmentConfig from './featurespanel/AttachmentConfig';
import BeamsConfig from './featurespanel/BeamsConfig';
import DisplayConfig from './featurespanel/DisplayConfig';
import ExportConfig from './featurespanel/ExportConfig';
import GuttersConfig from './featurespanel/GuttersConfig';
import RoofConfig from './featurespanel/RoofConfig';
import ShapeConfig from './featurespanel/ShapeConfig';
import ToolsConfig from './featurespanel/ToolsConfig';
import { DesignConfig } from './featurespanel/types';
import { useState } from 'react';

interface DesignFeaturesPanelProps {
    config: DesignConfig;
    onConfigChange: (config: DesignConfig) => void;
}

const sections = [
    { id: 'attachment', label: 'ATTACHMENT / HOUSE', icon: Home },
    { id: 'shape', label: 'SHAPE / DIMENSIONS', icon: Ruler },
    { id: 'roof', label: 'ROOF SHEETING & FLASHINGS', icon: Square },
    { id: 'gutters', label: 'GUTTERS & DOWNPIPES', icon: Droplet },
    { id: 'beams', label: 'BEAMS & POSTS', icon: Columns },
    { id: 'tools', label: 'OTHER TOOLS', icon: Wrench },
    { id: 'export', label: 'EXPORT', icon: Download },
    { id: 'display', label: 'DISPLAY OPTIONS', icon: Monitor },
];

export default function DesignFeaturesPanel({ config, onConfigChange }: DesignFeaturesPanelProps) {
    // Only keep local state for UI (expanded sections, etc.)
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['shape']));
    const [showAttachmentOptions, setShowAttachmentOptions] = useState(false);

    const handleChange = (section: string, key: string, value: any) => {
        if (key === '') {
            // Replace the whole section
            const newConfig = { ...config, [section]: value } as DesignConfig;
            onConfigChange(newConfig);
        } else {
            const newConfig = { ...config, [section]: { ...(config[section as keyof DesignConfig] as any), [key]: value } } as DesignConfig;
            onConfigChange(newConfig);
        }
    };

    const handleNestedChange = (section: string, nestedSection: string, key: string, value: any) => {
        if (!config[section as keyof DesignConfig] || typeof config[section as keyof DesignConfig] !== 'object') {
            console.error('Section does not exist on config:', section);
            return;
        }
        const sectionObj = config[section as keyof DesignConfig] as any;
        if (!sectionObj[nestedSection] || typeof sectionObj[nestedSection] !== 'object') {
            console.error('Nested section does not exist on config:', nestedSection);
            return;
        }
        const newConfig = {
            ...config,
            [section]: {
                ...sectionObj,
                [nestedSection]: { ...sectionObj[nestedSection], [key]: value },
            },
        };
        onConfigChange(newConfig);
    };

    const handleFrameTypeSelect = (type: 'Timber' | 'Steel') => {
        const newConfig = { ...config, frame: { ...config.frame, type, structure: '' } };
        onConfigChange(newConfig);
    };

    const handleReset = () => {
        const newConfig = { ...config, frame: { type: '', structure: '', attachment: '', construction: '' } };
        onConfigChange(newConfig);
    };

    const toggleSection = (sectionId: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(sectionId)) {
            newExpanded.delete(sectionId);
        } else {
            newExpanded.add(sectionId);
        }
        setExpandedSections(newExpanded);
    };

    const renderSectionContent = (sectionId: string) => {
        switch (sectionId) {
            case 'attachment':
                return (
                    <AttachmentConfig  config={config}  handleChange={handleChange} handleNestedChange={handleNestedChange} setConfig={() => {}} // no-op
                        onConfigChange={onConfigChange}
                    />
                );
            case 'shape':
                return <ShapeConfig config={config} handleChange={handleChange} handleNestedChange={handleNestedChange} />;
            case 'roof':
                return <RoofConfig config={config} handleChange={handleChange} handleNestedChange={handleNestedChange} />;
            case 'gutters':
                return <GuttersConfig config={config} handleChange={handleChange} />;
            case 'beams':
                return <BeamsConfig config={config} handleChange={handleChange} />;
            case 'tools':
                return <ToolsConfig config={config} handleChange={handleChange} handleNestedChange={handleNestedChange} />;
            case 'export':
                return <ExportConfig config={config} />;
            case 'display':
                return <DisplayConfig config={config} handleChange={handleChange} handleNestedChange={handleNestedChange} />;
            default:
                return null;
        }
    };

    return (
        <div className="h-full flex flex-col rounded-lg shadow-sm">
            {/* Compact Header */}
            <div className="flex items-center justify-between rounded-t-lg border-b border-border bg-card px-3 py-2">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tracking-wide text-foreground dark:text-[rgb(43,127,255)]">DESIGN CONFIGURATION</span>
                </div>
                <button className="rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase transition-all hover:bg-blue-700 hover:shadow-md active:bg-blue-800">
                    ADD AREA
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
                {!config.frame.type ? (
                    <div className="space-y-4 p-4">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-foreground dark:text-[rgb(43,127,255)]">Select Frame Type</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => handleFrameTypeSelect('Timber')}
                                    className="flex-1 rounded-lg border-2 border-border bg-background px-4 py-3 font-medium text-foreground transition-all hover:border-blue-400 hover:bg-accent hover:shadow-md active:border-blue-500 active:bg-blue-500/20"
                                >
                                    Timber
                                </button>
                                <button
                                    onClick={() => handleFrameTypeSelect('Steel')}
                                    className="flex-1 rounded-lg border-2 border-border bg-background px-4 py-3 font-medium text-foreground transition-all hover:border-blue-400 hover:bg-accent hover:shadow-md active:border-blue-500 active:bg-blue-500/20"
                                >
                                    Steel
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-border bg-card">
                        {/* Attachment Section - Special Selection UI */}
                        <div className="border-b border-border">
                            <button
                                onClick={() => setShowAttachmentOptions(!showAttachmentOptions)}
                                className="group flex w-full items-center justify-between bg-card px-3 py-2.5 transition-all hover:bg-accent active:bg-muted"
                            >
                                <span className="text-xs font-semibold tracking-wide text-blue-600 uppercase group-hover:text-blue-700 dark:text-blue-400 dark:group-hover:text-blue-300">
                                    ATTACHMENT / HOUSE
                                </span>
                                {showAttachmentOptions ? (
                                    <ChevronUp className="h-3 w-3 text-muted-foreground transition-transform group-hover:text-foreground" />
                                ) : (
                                    <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-hover:text-foreground" />
                                )}
                            </button>

                            {showAttachmentOptions && (
                                <div className="border-t border-border bg-muted px-3 pb-3">
                                    <AttachmentConfig
                                        config={config}
                                        handleChange={handleChange}
                                        handleNestedChange={handleNestedChange}
                                        setConfig={() => {}} // no-op
                                        onConfigChange={onConfigChange}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Other sections with accordion */}
                        {sections
                            .filter((section) => section.id !== 'attachment')
                            .map((section) => (
                                <div key={section.id} className="border-b border-border last:border-b-0">
                                    <button
                                        onClick={() => toggleSection(section.id)}
                                        className="group flex w-full items-center justify-between bg-card px-3 py-2.5 transition-all hover:bg-accent active:bg-muted"
                                    >
                                        <span className="text-xs font-semibold tracking-wide text-blue-600 uppercase group-hover:text-blue-700 dark:text-blue-400 dark:group-hover:text-blue-300">
                                            {section.label}
                                        </span>
                                        {expandedSections.has(section.id) ? (
                                            <ChevronUp className="h-3 w-3 text-muted-foreground transition-transform group-hover:text-foreground" />
                                        ) : (
                                            <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-hover:text-foreground" />
                                        )}
                                    </button>

                                    {expandedSections.has(section.id) && (
                                        <div className="border-t border-border bg-muted px-3 pb-3">{renderSectionContent(section.id)}</div>
                                    )}
                                </div>
                            ))}
                    </div>
                )}

                {config.frame.type && (
                    <div className="border-t border-gray-200 bg-gray-100 p-3">
                        <button
                            onClick={handleReset}
                            className="rounded-lg border-2 border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-all hover:border-red-300 hover:bg-red-100 hover:shadow-md active:border-red-400 active:bg-red-200"
                        >
                            Reset Configuration
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
