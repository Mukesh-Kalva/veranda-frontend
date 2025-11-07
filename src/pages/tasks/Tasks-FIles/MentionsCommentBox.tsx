import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Image, Paperclip, Send } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role?: string;
    lastActive?: string;
}

interface MentionsCommentBoxProps {
    users: User[];
    onSubmit: (comment: string, mentions: string[], attachments: File[]) => void;
    placeholder?: string;
    initialComment?: string;
    recentlyMentioned?: string[];
    showPreview?: boolean;
}

export function MentionsCommentBox({
    users,
    onSubmit,
    placeholder = 'Write a comment... Use @ to mention someone',
    initialComment = '',
    recentlyMentioned = [],
    showPreview = false,
}: MentionsCommentBoxProps) {
    const [comment, setComment] = useState(initialComment);
    const [attachments, setAttachments] = useState<File[]>([]);
    const [mentionSearch, setMentionSearch] = useState('');
    const [showMentions, setShowMentions] = useState(false);
    const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
    const [cursorPosition, setCursorPosition] = useState(0);
    const [highlightedMentions, setHighlightedMentions] = useState<{ name: string; startPos: number; endPos: number }[]>([]);
    const [activeMentionIndex, setActiveMentionIndex] = useState(0);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mentionsDropdownRef = useRef<HTMLDivElement>(null);

    // Set up keyboard navigation for mentions dropdown
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!showMentions) return;

            const filteredUsers = filterUsers();

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveMentionIndex((prev) => (prev + 1) % filteredUsers.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveMentionIndex((prev) => (prev - 1 + filteredUsers.length) % filteredUsers.length);
            } else if (e.key === 'Enter' && filteredUsers.length > 0) {
                e.preventDefault();
                handleSelectMention(filteredUsers[activeMentionIndex]);
            } else if (e.key === 'Escape') {
                setShowMentions(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [showMentions, mentionSearch, activeMentionIndex]);

    // Update highlighted mentions when comment changes
    useEffect(() => {
        const mentions = findMentionsInText(comment);
        setHighlightedMentions(mentions);
    }, [comment]);

    // Get the current mentions in the text
    const getMentions = (text: string) => {
        const mentionRegex = /@(\w+)/g;
        const matches = text.match(mentionRegex) || [];
        return matches.map((match) => match.substring(1));
    };

    // Find all mentions with their positions
    const findMentionsInText = (text: string) => {
        const mentionRegex = /@(\w+)/g;
        const mentionsWithPositions: { name: string; startPos: number; endPos: number }[] = [];
        let match;

        while ((match = mentionRegex.exec(text)) !== null) {
            const name = match[1];
            const startPos = match.index;
            const endPos = startPos + match[0].length;

            // Check if it's a valid mention (exists in users list)
            if (users.some((user) => user.name.toLowerCase() === name.toLowerCase())) {
                mentionsWithPositions.push({ name, startPos, endPos });
            }
        }

        return mentionsWithPositions;
    };

    // Filter users based on mention search
    const filterUsers = () => {
        if (!mentionSearch) {
            // If no search, prioritize recently mentioned users first
            const recentlyMentionedUsers = users.filter((user) => recentlyMentioned.includes(user.name));

            const otherUsers = users.filter((user) => !recentlyMentioned.includes(user.name));

            return [...recentlyMentionedUsers, ...otherUsers];
        }

        return users.filter(
            (user) => user.name.toLowerCase().includes(mentionSearch.toLowerCase()) || user.email.toLowerCase().includes(mentionSearch.toLowerCase()),
        );
    };

    // Handle textarea input
    const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setComment(value);

        // Check if we're typing a mention
        const curPos = e.target.selectionStart || 0;
        setCursorPosition(curPos);

        const textBeforeCursor = value.substring(0, curPos);
        const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

        if (mentionMatch) {
            setMentionSearch(mentionMatch[1]);
            setShowMentions(true);
            setActiveMentionIndex(0);

            // Position the mention dropdown
            if (textareaRef.current) {
                const cursorCoords = getCaretCoordinates(textareaRef.current);
                setMentionPosition({
                    top: cursorCoords.top + 20,
                    left: cursorCoords.left,
                });
            }
        } else {
            setShowMentions(false);
        }
    };

    // Handle file selection
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            setAttachments((prev) => [...prev, ...newFiles]);

            // Preview if it's an image
            const imageFiles = newFiles.filter((file) => file.type.startsWith('image/'));
            if (imageFiles.length > 0 && !previewImage) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    setPreviewImage(e.target?.result as string);
                };
                reader.readAsDataURL(imageFiles[0]);
            }
        }
    };

    // Handle file removal
    const handleRemoveFile = (index: number) => {
        setAttachments((prevAttachments) => {
            const newAttachments = [...prevAttachments];
            newAttachments.splice(index, 1);

            // Update image preview if needed
            if (index === 0 && previewImage) {
                const imageFiles = newAttachments.filter((file) => file.type.startsWith('image/'));
                if (imageFiles.length > 0) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        setPreviewImage(e.target?.result as string);
                    };
                    reader.readAsDataURL(imageFiles[0]);
                } else {
                    setPreviewImage(null);
                }
            }

            return newAttachments;
        });
    };

    // Handle mention selection
    const handleSelectMention = (user: User) => {
        if (textareaRef.current) {
            const textBeforeMention = comment.substring(0, cursorPosition).replace(/@\w*$/, '');
            const textAfterMention = comment.substring(cursorPosition);

            const newComment = `${textBeforeMention}@${user.name} ${textAfterMention}`;
            setComment(newComment);

            // Focus back on textarea and position cursor after the inserted mention
            textareaRef.current.focus();
            const newCursorPos = textBeforeMention.length + user.name.length + 2; // +2 for @ and space
            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.selectionStart = newCursorPos;
                    textareaRef.current.selectionEnd = newCursorPos;
                    setCursorPosition(newCursorPos);
                }
            }, 0);

            setShowMentions(false);
        }
    };

    // Handle comment submission
    const handleSubmit = () => {
        if (comment.trim() || attachments.length > 0) {
            const mentions = getMentions(comment);
            onSubmit(comment, mentions, attachments);
            setComment('');
            setAttachments([]);
            setPreviewImage(null);
        }
    };

    // Helper function to get caret coordinates
    const getCaretCoordinates = (element: HTMLTextAreaElement) => {
        // This is a simplified version - in a real app, you'd need a more robust solution
        const { offsetLeft, offsetTop } = element;
        return {
            top: offsetTop + 20, // Approximate height of a line
            left: offsetLeft + 10, // Approximate position
        };
    };

    // Create a stylized version of the comment with highlighted mentions
    const getStylizedComment = () => {
        if (highlightedMentions.length === 0) return comment;

        let lastIndex = 0;
        const parts: React.ReactNode[] = [];

        highlightedMentions.forEach((mention, i) => {
            // Add text before the mention
            if (mention.startPos > lastIndex) {
                parts.push(<span key={`text-${i}`}>{comment.substring(lastIndex, mention.startPos)}</span>);
            }

            // Add the highlighted mention
            parts.push(
                <span key={`mention-${i}`} className="rounded bg-blue-100 px-1 text-blue-800">
                    {comment.substring(mention.startPos, mention.endPos)}
                </span>,
            );

            lastIndex = mention.endPos;
        });

        // Add any remaining text
        if (lastIndex < comment.length) {
            parts.push(<span key="text-end">{comment.substring(lastIndex)}</span>);
        }

        return <div>{parts}</div>;
    };

    const filteredUsers = filterUsers();

    return (
        <div className="space-y-3">
            <div className="relative">
                <Textarea
                    ref={textareaRef}
                    placeholder={placeholder}
                    value={comment}
                    onChange={handleCommentChange}
                    className="min-h-[100px] resize-y"
                />

                {/* Mentions dropdown */}
                {showMentions && filteredUsers.length > 0 && (
                    <div
                        ref={mentionsDropdownRef}
                        className="absolute z-10 mt-1 w-64 rounded-md border border-border bg-card shadow-lg"
                        style={{ top: mentionPosition.top, left: mentionPosition.left }}
                    >
                        <ul className="max-h-48 overflow-auto py-1">
                            {filteredUsers.map((user, index) => (
                                <li
                                    key={user.id}
                                    className={`flex cursor-pointer items-center px-3 py-2 ${
                                        index === activeMentionIndex ? 'bg-blue-50' : 'hover:bg-gray-100'
                                    }`}
                                    onClick={() => handleSelectMention(user)}
                                >
                                    <Avatar className="mr-2 h-6 w-6">
                                        {user.avatar && user.avatar.trim() !== '' ? (
                                            <AvatarImage 
                                                src={user.avatar} 
                                                alt={user.name}
                                                onError={(e) => {
                                                    // Hide the image on error to show fallback
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                }}
                                            />
                                        ) : null}
                                        <AvatarFallback>{user.name?.charAt(0) || '?'}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="flex items-center">
                                            <span className="text-sm font-medium">{user.name}</span>
                                            {recentlyMentioned.includes(user.name) && (
                                                <span className="ml-2 rounded-full bg-blue-100 px-1.5 py-0.5 text-xs text-blue-800">Recent</span>
                                            )}
                                        </div>
                                        <div className="flex items-center text-xs text-gray-500">
                                            {user.role && <span className="mr-2">{user.role}</span>}
                                            <span>{user.email}</span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Mention helper text */}
                <div className="mt-1 text-xs text-gray-500">Tip: Use @ to mention someone</div>
            </div>

            {/* Preview of stylized comment with mentions highlighted */}
            {showPreview && comment.trim() && highlightedMentions.length > 0 && (
                <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                    <p className="mb-1 text-xs font-medium text-gray-500">Preview:</p>
                    {getStylizedComment()}
                </div>
            )}

            {/* Image preview */}
            {previewImage && (
                <div className="relative overflow-hidden rounded-md border border-gray-200">
                    <img src={previewImage} alt="Preview" className="mx-auto max-h-[200px] w-auto" />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="bg-opacity-50 hover:bg-opacity-70 absolute top-2 right-2 h-8 w-8 rounded-full bg-gray-900 text-white"
                        onClick={() => setPreviewImage(null)}
                    >
                        <span className="sr-only">Remove</span>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </Button>
                </div>
            )}

            {/* Attachments preview */}
            {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                        <div key={index} className="flex items-center rounded-md border border-gray-200 bg-gray-50 px-2 py-1">
                            <Paperclip className="mr-1 h-4 w-4 text-gray-500" />
                            <span className="mr-1 text-sm">{file.name}</span>
                            <span className="mr-1 text-xs text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 p-0 text-gray-500 hover:text-red-500"
                                onClick={() => handleRemoveFile(index)}
                            >
                                <span className="sr-only">Remove</span>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </Button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex gap-2">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="icon" onClick={() => fileInputRef.current?.click()}>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                    multiple
                                    accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                />
                                <Paperclip className="h-4 w-4" />
                                <span className="sr-only">Attach files</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Attach files</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => {
                                    const imageInput = document.createElement('input');
                                    imageInput.type = 'file';
                                    imageInput.accept = 'image/*';
                                    imageInput.onchange = (e) => {
                                        // Cast to the expected type safely
                                        const event = e as unknown as React.ChangeEvent<HTMLInputElement>;
                                        handleFileChange(event);
                                    };
                                    imageInput.click();
                                }}
                            >
                                <Image className="h-4 w-4" />
                                <span className="sr-only">Upload image</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Upload image</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <Button className="ml-auto flex gap-1" onClick={handleSubmit} disabled={!comment.trim() && attachments.length === 0}>
                    <Send className="h-4 w-4" />
                    <span>Send</span>
                </Button>
            </div>
        </div>
    );
}
