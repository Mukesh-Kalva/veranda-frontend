import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CheckIcon, PlusIcon, Tag, X } from 'lucide-react';
import { useState } from 'react';

interface ColorTagSelectorProps {
    selectedTags: string[];
    onChange: (tags: string[]) => void;
    availableTags?: string[];
    categoryGroups?: Record<string, string[]>;
}

type ColorOption = {
    name: string;
    value: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
};

// Predefined color options
const colorOptions: ColorOption[] = [
    { name: 'Red', value: 'red', bgClass: 'bg-red-100', textClass: 'text-red-800', borderClass: 'border-red-200' },
    { name: 'Blue', value: 'blue', bgClass: 'bg-blue-100', textClass: 'text-blue-800', borderClass: 'border-blue-200' },
    { name: 'Green', value: 'green', bgClass: 'bg-green-100', textClass: 'text-green-800', borderClass: 'border-green-200' },
    { name: 'Yellow', value: 'yellow', bgClass: 'bg-yellow-100', textClass: 'text-yellow-800', borderClass: 'border-yellow-200' },
    { name: 'Purple', value: 'purple', bgClass: 'bg-purple-100', textClass: 'text-purple-800', borderClass: 'border-purple-200' },
    { name: 'Orange', value: 'orange', bgClass: 'bg-orange-100', textClass: 'text-orange-800', borderClass: 'border-orange-200' },
    { name: 'Teal', value: 'teal', bgClass: 'bg-teal-100', textClass: 'text-teal-800', borderClass: 'border-teal-200' },
    { name: 'Gray', value: 'gray', bgClass: 'bg-gray-100', textClass: 'text-gray-800', borderClass: 'border-gray-200' },
    { name: 'Indigo', value: 'indigo', bgClass: 'bg-indigo-100', textClass: 'text-indigo-800', borderClass: 'border-indigo-200' },
    { name: 'Pink', value: 'pink', bgClass: 'bg-pink-100', textClass: 'text-pink-800', borderClass: 'border-pink-200' },
];

// Default category groups for construction projects
const defaultCategoryGroups: Record<string, string[]> = {
   
    Priority: ['Critical', 'High', 'Medium', 'Low'],
    Status: ['On Track', 'At Risk', 'Blocked', 'Completed', 'Not Started'],
};

export function ColorTagSelector({ selectedTags, onChange, availableTags = [], categoryGroups = defaultCategoryGroups }: ColorTagSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [newTagName, setNewTagName] = useState('');
    const [selectedColor, setSelectedColor] = useState<ColorOption>(colorOptions[0]);
    const [isAddingCustomTag, setIsAddingCustomTag] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Parse selected tags into name and color
    const parseTag = (tag: string): { name: string; color: string } => {
        const parts = tag.split(':');
        return {
            name: parts[0],
            color: parts.length > 1 ? parts[1] : 'gray',
        };
    };

    // Get color option object from color name
    const getColorOption = (colorName: string): ColorOption => {
        return colorOptions.find((opt) => opt.value === colorName) || colorOptions[7]; // Default to gray
    };

    // Create a formatted tag string
    const formatTag = (name: string, color: string): string => {
        return `${name}:${color}`;
    };

    // Remove a tag
    const removeTag = (tag: string) => {
        onChange(selectedTags.filter((t) => t !== tag));
    };

    // Add a tag
    const addTag = (name: string, color: string) => {
        const newTag = formatTag(name, color);
        if (!selectedTags.includes(newTag)) {
            onChange([...selectedTags, newTag]);
        }
    };

    // Add a custom tag
    const addCustomTag = () => {
        if (newTagName.trim()) {
            addTag(newTagName.trim(), selectedColor.value);
            setNewTagName('');
            setIsAddingCustomTag(false);
        }
    };

    return (
        <div className="space-y-3">
            {/* Selected tags display */}
            <div className="flex flex-wrap gap-2">
                {selectedTags.map((tag) => {
                    const { name, color } = parseTag(tag);
                    const colorOption = getColorOption(color);
                    return (
                        <div
                            key={tag}
                            className={cn(
                                'flex items-center gap-1 rounded-full border px-2 py-1 text-xs',
                                colorOption.bgClass,
                                colorOption.textClass,
                                colorOption.borderClass,
                            )}
                        >
                            <span>{name}</span>
                            <button type="button" onClick={() => removeTag(tag)} className="hover:bg-opacity-50 ml-1 rounded-full hover:bg-gray-200">
                                <X className="h-3 w-3" />
                                <span className="sr-only">Remove</span>
                            </button>
                        </div>
                    );
                })}
                {selectedTags.length === 0 && <div className="text-sm text-gray-500">No tags selected. Click below to add tags.</div>}
            </div>

            {/* Tag selector */}
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                        <Tag className="h-4 w-4" />
                        <span>Add Tag</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                    {!isAddingCustomTag ? (
                        <Command>
                            <CommandInput placeholder="Search tags..." onValueChange={setSearchQuery} />
                            <CommandEmpty>
                                <div className="flex flex-col items-center justify-center p-4 text-center">
                                    <p className="mb-2 text-sm text-gray-500">No tags found</p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setIsAddingCustomTag(true);
                                            setNewTagName(searchQuery);
                                        }}
                                    >
                                        <PlusIcon className="mr-1 h-3 w-3" />
                                        Create "{searchQuery}"
                                    </Button>
                                </div>
                            </CommandEmpty>

                            {Object.entries(categoryGroups).map(([category, tags]) => {
                                const filtered = tags.filter((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

                                if (filtered.length === 0) return null;

                                return (
                                    <CommandGroup key={category} heading={category}>
                                        {filtered.map((tag) => {
                                            const isSelected = selectedTags.some((t) => parseTag(t).name === tag);
                                            return (
                                                <CommandItem
                                                    key={tag}
                                                    onSelect={() => {
                                                        if (isSelected) {
                                                            // Find and remove the tag
                                                            const tagToRemove = selectedTags.find((t) => parseTag(t).name === tag);
                                                            if (tagToRemove) removeTag(tagToRemove);
                                                        } else {
                                                            // Add with a default color based on category
                                                            let defaultColor = 'gray';
                                                            if (category === 'Priority') defaultColor = 'red';
                                                            if (category === 'Status') defaultColor = 'purple';

                                                            addTag(tag, defaultColor);
                                                        }
                                                    }}
                                                    className="flex items-center justify-between"
                                                >
                                                    <span>{tag}</span>
                                                    {isSelected && <CheckIcon className="h-4 w-4" />}
                                                </CommandItem>
                                            );
                                        })}
                                    </CommandGroup>
                                );
                            })}

                            {/* Other available tags not in categories */}
                            {availableTags.length > 0 && (
                                <CommandGroup heading="Custom Tags">
                                    {availableTags
                                        .filter((tag) => !Object.values(categoryGroups).flat().includes(tag))
                                        .filter((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
                                        .map((tag) => {
                                            const isSelected = selectedTags.some((t) => parseTag(t).name === tag);
                                            return (
                                                <CommandItem
                                                    key={tag}
                                                    onSelect={() => {
                                                        if (isSelected) {
                                                            // Find and remove the tag
                                                            const tagToRemove = selectedTags.find((t) => parseTag(t).name === tag);
                                                            if (tagToRemove) removeTag(tagToRemove);
                                                        } else {
                                                            // Add with the first available color
                                                            addTag(tag, 'teal');
                                                        }
                                                    }}
                                                    className="flex items-center justify-between"
                                                >
                                                    <span>{tag}</span>
                                                    {isSelected && <CheckIcon className="h-4 w-4" />}
                                                </CommandItem>
                                            );
                                        })}
                                </CommandGroup>
                            )}

                            <div className="border-t p-2">
                                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => setIsAddingCustomTag(true)}>
                                    <PlusIcon className="mr-1 h-4 w-4" />
                                    <span>Create custom tag</span>
                                </Button>
                            </div>
                        </Command>
                    ) : (
                        <div className="space-y-4 p-4">
                            <h3 className="font-medium">Create Custom Tag</h3>
                            <div className="space-y-2">
                                <label className="text-sm text-gray-500">Tag Name</label>
                                <input
                                    type="text"
                                    value={newTagName}
                                    onChange={(e) => setNewTagName(e.target.value)}
                                    className="w-full rounded-md border border-gray-300 p-2 text-sm"
                                    placeholder="Enter tag name"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-gray-500">Tag Color</label>
                                <div className="grid grid-cols-5 gap-2">
                                    {colorOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setSelectedColor(option)}
                                            className={cn(
                                                'h-8 w-8 rounded-full border-2',
                                                option.bgClass,
                                                selectedColor.value === option.value ? 'ring-2 ring-offset-2' : '',
                                            )}
                                            aria-label={`Select ${option.name} color`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-between pt-2">
                                <Button variant="outline" size="sm" onClick={() => setIsAddingCustomTag(false)}>
                                    Cancel
                                </Button>
                                <Button variant="default" size="sm" onClick={addCustomTag} disabled={!newTagName.trim()}>
                                    Add Tag
                                </Button>
                            </div>
                        </div>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}
