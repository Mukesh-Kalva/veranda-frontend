import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Archive, Inbox, Plus, Send, Star, Tag, Trash } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

interface SidebarNavItem {
    icon: React.ElementType;
    label: string;
    count?: number;
    value: string;
}

interface LabelDefinition {
    color: string;
    description: string;
}

interface EmailSidebarProps {
    onComposeClick: () => void;
    onFilterChange: (filter: string) => void;
    currentFilter: string;
    counts: {
        inbox: number;
        sent: number;
        starred: number;
        archive: number;
        trash: number;
        labels: Record<string, number>;
    };
    labelDefinitions: Record<string, LabelDefinition>;
}

export function EmailSidebar({ 
    onComposeClick, 
    onFilterChange, 
    currentFilter, 
    counts,
    labelDefinitions 
}: EmailSidebarProps) {
    // Navigation items for the sidebar
    const navItems: SidebarNavItem[] = [
        { icon: Inbox, label: 'Inbox', count: counts.inbox, value: 'inbox' },
        { icon: Star, label: 'Starred', count: counts.starred, value: 'starred' },
        { icon: Send, label: 'Sent', count: counts.sent, value: 'sent' },
        { icon: Archive, label: 'Archive', count: counts.archive, value: 'archive' },
        { icon: Trash, label: 'Trash', count: counts.trash, value: 'trash' },
    ];

    const handleFilterClick = (filterValue: string) => {
        onFilterChange(filterValue);
    };

    return (
        <Card className="p-4 lg:col-span-1">
            <div className="flex flex-col space-y-2">
                <Button className="w-full justify-start gap-2" onClick={onComposeClick}>
                    <Plus size={18} />
                    Compose
                </Button>

                <div className="mt-4 space-y-1">
                    {navItems.map((item) => (
                        <div
                            key={item.value}
                            className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-2 ${
                                currentFilter === item.value ? 'bg-muted hover:bg-muted/80' : 'hover:bg-muted'
                            }`}
                            onClick={() => handleFilterClick(item.value)}
                        >
                            <div className="flex items-center gap-2">
                                <item.icon size={18} />
                                <span>{item.label}</span>
                            </div>
                            {item.count !== undefined && item.count > 0 && (
                                <Badge variant="secondary" className="ml-auto">
                                    {item.count}
                                </Badge>
                            )}
                        </div>
                    ))}
                </div>

                <div className="pt-6 pb-2">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-muted-foreground text-sm font-medium">Labels</h3>
                        <span className="text-muted-foreground text-xs">
                            {Object.values(counts.labels).reduce((a, b) => a + b, 0)} total
                        </span>
                    </div>
                    <div className="space-y-1">
                        {Object.entries(labelDefinitions).map(([label, definition]) => (
                            <TooltipProvider key={label}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div
                                            className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-2 ${
                                                currentFilter === label ? 'bg-muted hover:bg-muted/80' : 'hover:bg-muted'
                                            }`}
                                            onClick={() => handleFilterClick(label)}
                                        >
                                            <div className="flex items-center gap-2">
                                                <Tag size={16} className={definition.color.split(' ')[1]} />
                                                <span className="truncate">{label}</span>
                                            </div>
                                            {counts.labels[label] > 0 && (
                                                <Badge className={definition.color}>
                                                    {counts.labels[label]}
                                                </Badge>
                                            )}
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{definition.description}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {counts.labels[label]} email{counts.labels[label] !== 1 ? 's' : ''}
                                        </p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ))}
                    </div>
                </div>
            </div>
        </Card>
    );
}
