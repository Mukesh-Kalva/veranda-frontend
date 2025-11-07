import { DesignConfig } from './types';

interface ToolsConfigProps {
    config: DesignConfig;
    handleChange: (section: string, key: string, value: any) => void;
    handleNestedChange: (section: string, nestedSection: string, key: string, value: any) => void;
}

export default function ToolsConfig({ config, handleChange, handleNestedChange }: ToolsConfigProps) {
    return (
        <div className="space-y-4 bg-muted p-4">
            {/* Drawing Notes Row */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => handleChange('tools', 'drawingNotes', 'Add Drawing Notes')}
                    className="h-10 rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                >
                    ADD DRAWING NOTES
                </button>
                <button
                    onClick={() => handleChange('tools', 'drawingNotes', '')}
                    className="h-10 rounded border border-primary bg-background text-xs font-semibold text-foreground uppercase transition-colors hover:bg-accent"
                >
                    WIPE ALL (AREA)
                </button>
            </div>

            {/* Slats Row */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => handleChange('tools', 'slats', true)}
                    className="h-10 rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                >
                    ADD SLATS
                </button>
                <button
                    onClick={() => handleChange('tools', 'slats', false)}
                    className="h-10 rounded border border-primary bg-background text-xs font-semibold text-foreground uppercase transition-colors hover:bg-accent"
                >
                    WIPE ALL (AREA)
                </button>
            </div>

            {/* Labels Row */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => handleNestedChange('tools', 'labels', 'size', 12)}
                    className="h-10 rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                >
                    ADJUST LABELS
                </button>
                <button
                    onClick={() => handleNestedChange('tools', 'labels', 'size', 12)}
                    className="h-10 rounded border border-primary bg-background text-xs font-semibold text-foreground uppercase transition-colors hover:bg-accent"
                >
                    RESET ALL LABELS
                </button>
            </div>
        </div>
    );
}
