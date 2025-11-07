import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Sun, Moon } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { appearance, updateAppearance } = useAppearance();

    // Ensure we always have a controlled value
    const currentValue = appearance === 'system' ? 'light' : appearance;

    const handleValueChange = (value: string | undefined) => {
        if (value) {
            updateAppearance(value as 'light' | 'dark');
        }
    };

    return (
        <header className="border-sidebar-border/50 flex h-16 shrink-0 items-center gap-2 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2 flex-1">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <ToggleGroup 
                type="single" 
                value={currentValue}
                onValueChange={handleValueChange}
            >
                <ToggleGroupItem 
                    value="light" 
                    size="sm" 
                    className="h-8 w-8 p-0 border border-border data-[state=on]:bg-blue-100 data-[state=on]:text-blue-600" 
                    aria-label="Light mode"
                >
                    <Sun className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem 
                    value="dark" 
                    size="sm" 
                    className="h-8 w-8 p-0 border border-border data-[state=on]:bg-blue-100 data-[state=on]:text-blue-600" 
                    aria-label="Dark mode"
                >
                    <Moon className="h-4 w-4" />
                </ToggleGroupItem>
            </ToggleGroup>
        </header>
    );
}
