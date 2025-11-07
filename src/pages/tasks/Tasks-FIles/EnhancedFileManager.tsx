import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Upload, 
    File, 
    FileText, 
    Image, 
    Video, 
    Music, 
    Archive, 
    Download, 
    Trash2, 
    Edit3, 
    Eye, 
    Share2, 
    FolderOpen,
    Plus,
    X,
    Check,
    AlertCircle,
    Info,
    Grid3X3,
    List
} from 'lucide-react';
import { format } from 'date-fns';

export interface FileItem {
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
    thumbnail?: string;
    uploadedAt: string;
    uploadedBy: string;
    description?: string;
    tags?: string[];
    category?: string;
    projectId?: string;
    roomId?: string;
    isEditing?: boolean;
    originalName?: string;
}

interface EnhancedFileManagerProps {
    files: FileItem[];
    defaultProjectId?: string; // Add this prop for auto-selecting project
    onUpload: (files: File[], metadata: {
        category?: string;
        tags?: string[];
        projectId?: string;
        roomId?: string;
        description?: string;
    }) => Promise<void>;
    onDelete: (fileId: string) => Promise<void>;
    onDownload: (fileId: string) => void;
    onShare: (fileId: string, recipients: string[]) => void;
    onUpdate: (fileId: string, updates: Partial<FileItem>) => Promise<void>;
    projects: Array<{ id: string; name: string }>;
    rooms: Array<{ id: string; name: string }>;
}

export const EnhancedFileManager: React.FC<EnhancedFileManagerProps> = ({
    files,
    defaultProjectId,
    onUpload,
    onDelete,
    onDownload,
    onShare,
    onUpdate,
    projects,
    rooms
}) => {
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
    const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
    const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
    const [uploadMetadata, setUploadMetadata] = useState({
        category: '',
        tags: [] as string[],
        projectId: defaultProjectId || '',
        roomId: '',
        description: ''
    });
    const [editForm, setEditForm] = useState({
        name: '',
        description: '',
        category: '',
        tags: [] as string[],
        projectId: '',
        roomId: ''
    });
    const [newTag, setNewTag] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('date');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
    const [bulkAction, setBulkAction] = useState<'delete' | 'download' | 'share' | ''>('');
    const [shareDialogOpen, setShareDialogOpen] = useState(false);
    const [shareRecipients, setShareRecipients] = useState<string[]>([]);
    const [deleteConfirmDialogOpen, setDeleteConfirmDialogOpen] = useState(false);
    const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Update uploadMetadata when defaultProjectId changes
    useEffect(() => {
        if (defaultProjectId) {
            setUploadMetadata(prev => ({
                ...prev,
                projectId: defaultProjectId
            }));
        }
    }, [defaultProjectId]);

    // File type categories
    const fileCategories = {
        'image': ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
        'video': ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv'],
        'audio': ['audio/mp3', 'audio/wav', 'audio/flac', 'audio/aac'],
        'document': ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
        'spreadsheet': ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
        'presentation': ['application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
        'archive': ['application/zip', 'application/rar', 'application/7z', 'application/tar', 'application/gz']
    };

    const getFileIcon = (type: string) => {
        if (fileCategories.image.includes(type)) return <Image className="h-8 w-8 text-blue-500" />;
        if (fileCategories.video.includes(type)) return <Video className="h-8 w-8 text-red-500" />;
        if (fileCategories.audio.includes(type)) return <Music className="h-8 w-8 text-green-500" />;
        if (fileCategories.document.includes(type)) return <FileText className="h-8 w-8 text-orange-500" />;
        if (fileCategories.spreadsheet.includes(type)) return <FileText className="h-8 w-8 text-green-600" />;
        if (fileCategories.presentation.includes(type)) return <FileText className="h-8 w-8 text-red-600" />;
        if (fileCategories.archive.includes(type)) return <Archive className="h-8 w-8 text-purple-500" />;
        return <File className="h-8 w-8 text-gray-500" />;
    };

    const getFileCategory = (type: string) => {
        if (fileCategories.image.includes(type)) return 'image';
        if (fileCategories.video.includes(type)) return 'video';
        if (fileCategories.audio.includes(type)) return 'audio';
        if (fileCategories.document.includes(type)) return 'document';
        if (fileCategories.spreadsheet.includes(type)) return 'spreadsheet';
        if (fileCategories.presentation.includes(type)) return 'presentation';
        if (fileCategories.archive.includes(type)) return 'archive';
        return 'other';
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(event.target.files || []);
        setUploadingFiles(selectedFiles);
        setUploadDialogOpen(true);
    };

    const handleEditFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(event.target.files || []);
        if (selectedFiles.length > 0) {
            setUploadingFiles(selectedFiles);
            // Use the same metadata as the current file being edited
            setUploadMetadata({
                category: editForm.category,
                tags: editForm.tags,
                projectId: editForm.projectId,
                roomId: editForm.roomId,
                description: editForm.description
            });
            // Upload files immediately
            handleUploadFiles(selectedFiles);
        }
    };

    const handleUpload = async () => {
        if (uploadingFiles.length === 0) return;

        try {
            // Simulate upload progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => {
                    const newProgress = { ...prev };
                    uploadingFiles.forEach(file => {
                        if (!newProgress[file.name]) {
                            newProgress[file.name] = 0;
                        }
                        if (newProgress[file.name] < 90) {
                            newProgress[file.name] += Math.random() * 10;
                        }
                    });
                    return newProgress;
                });
            }, 200);

            await onUpload(uploadingFiles, uploadMetadata);

            clearInterval(progressInterval);
            setUploadProgress({});
            setUploadingFiles([]);
            setUploadMetadata({
                category: '',
                tags: [],
                projectId: '',
                roomId: '',
                description: ''
            });
            setUploadDialogOpen(false);

            // Show success message
            setSuccessMessage(`${uploadingFiles.length} file(s) uploaded successfully`);
            setShowSuccessMessage(true);
            
            // Hide success message after 3 seconds
            setTimeout(() => {
                setShowSuccessMessage(false);
                setSuccessMessage('');
            }, 3000);

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            
            // Force a small delay to ensure the upload is processed
            setTimeout(() => {
                console.log('File upload completed, files should now be visible');
            }, 1000);
        } catch (error) {
            console.error('Upload failed:', error);
        }
    };

    const handleUploadFiles = async (files: File[]) => {
        if (files.length === 0) return;

        try {
            // Simulate upload progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => {
                    const newProgress = { ...prev };
                    files.forEach(file => {
                        if (!newProgress[file.name]) {
                            newProgress[file.name] = 0;
                        }
                        if (newProgress[file.name] < 90) {
                            newProgress[file.name] += Math.random() * 10;
                        }
                    });
                    return newProgress;
                });
            }, 200);

            await onUpload(files, uploadMetadata);

            clearInterval(progressInterval);
            setUploadProgress({});
            setUploadingFiles([]);

            // Show success message
            setSuccessMessage(`${files.length} file(s) uploaded successfully`);
            setShowSuccessMessage(true);
            
            // Hide success message after 3 seconds
            setTimeout(() => {
                setShowSuccessMessage(false);
                setSuccessMessage('');
            }, 3000);

        } catch (error) {
            console.error('Upload error:', error);
            setShowSuccessMessage(false);
        }
    };

    const handleEditFile = (file: FileItem) => {
        setSelectedFile(file);
        setEditForm({
            name: file.name,
            description: file.description || '',
            category: file.category || '',
            tags: file.tags || [],
            projectId: file.projectId || '',
            roomId: file.roomId || ''
        });
        setEditDialogOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!selectedFile) return;

        try {
            await onUpdate(selectedFile.id, {
                name: editForm.name,
                description: editForm.description,
                category: editForm.category,
                tags: editForm.tags,
                projectId: editForm.projectId,
                roomId: editForm.roomId
            });

            setEditDialogOpen(false);
            setSelectedFile(null);
            setEditForm({
                name: '',
                description: '',
                category: '',
                tags: [],
                projectId: '',
                roomId: ''
            });
            
            // Show success message
            setSuccessMessage(`"${selectedFile.name}" updated successfully`);
            setShowSuccessMessage(true);
            
            // Hide success message after 3 seconds
            setTimeout(() => {
                setShowSuccessMessage(false);
                setSuccessMessage('');
            }, 3000);
        } catch (error) {
            console.error('Update failed:', error);
        }
    };

    const handleAddTag = () => {
        if (newTag.trim() && !editForm.tags.includes(newTag.trim())) {
            setEditForm(prev => ({
                ...prev,
                tags: [...prev.tags, newTag.trim()]
            }));
            setNewTag('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setEditForm(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const handleBulkAction = async () => {
        if (bulkAction === 'delete') {
            for (const fileId of selectedFiles) {
                await onDelete(fileId);
            }
        } else if (bulkAction === 'download') {
            for (const fileId of selectedFiles) {
                onDownload(fileId);
            }
        } else if (bulkAction === 'share') {
            setShareDialogOpen(true);
            return;
        }

        setSelectedFiles(new Set());
        setBulkAction('');
    };

    const handleShare = async () => {
        if (selectedFiles.size === 0) return;

        for (const fileId of selectedFiles) {
            await onShare(fileId, shareRecipients);
        }

        setShareDialogOpen(false);
        setShareRecipients([]);
        setSelectedFiles(new Set());
        setBulkAction('');
        
        // Show success message
        setSuccessMessage(`${selectedFiles.size} file(s) shared successfully`);
        setShowSuccessMessage(true);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
            setShowSuccessMessage(false);
            setSuccessMessage('');
        }, 3000);
    };

    const toggleFileSelection = (fileId: string) => {
        const newSelected = new Set(selectedFiles);
        if (newSelected.has(fileId)) {
            newSelected.delete(fileId);
        } else {
            newSelected.add(fileId);
        }
        setSelectedFiles(newSelected);
    };

    const selectAllFiles = () => {
        const filteredFiles = getFilteredAndSortedFiles();
        setSelectedFiles(new Set(filteredFiles.map(f => f.id)));
    };

    const clearSelection = () => {
        setSelectedFiles(new Set());
    };

    const getFilteredAndSortedFiles = () => {
        let filtered = files;

        // Filter by search query
        if (searchQuery) {
            filtered = filtered.filter(file =>
                file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                file.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                file.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        // Filter by category tab
        if (activeTab !== 'all') {
            filtered = filtered.filter(file => getFileCategory(file.type) === activeTab);
        }

        // Sort files
        filtered.sort((a, b) => {
            let aValue: any, bValue: any;

            switch (sortBy) {
                case 'name':
                    aValue = a.name.toLowerCase();
                    bValue = b.name.toLowerCase();
                    break;
                case 'date':
                    aValue = new Date(a.uploadedAt);
                    bValue = new Date(b.uploadedAt);
                    break;
                case 'size':
                    aValue = a.size;
                    bValue = b.size;
                    break;
                case 'type':
                    aValue = a.type;
                    bValue = b.type;
                    break;
                default:
                    return 0;
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        return filtered;
    };

    const filteredFiles = getFilteredAndSortedFiles();

    return (
        <div className="space-y-6">
            {/* Success Message */}
            {showSuccessMessage && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    <span>{successMessage}</span>
                </div>
            )}
            
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold">Files & Documents</h3>
                    <p className="text-sm text-muted-foreground">
                        {files.length} files • {formatFileSize(files.reduce((sum, file) => sum + file.size, 0))}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                        accept="*/*"
                    />
                    <Button onClick={() => fileInputRef.current?.click()}>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Files
                    </Button>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center gap-4">
                <div className="flex-1">
                    <Input
                        placeholder="Search files..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="w-40">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                        <SelectItem value="size">Size</SelectItem>
                        <SelectItem value="type">Type</SelectItem>
                    </SelectContent>
                </Select>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                    {sortOrder === 'asc' ? '↑' : '↓'}
                </Button>
                
                {/* View Toggle */}
                <div className="flex items-center border rounded-md">
                    <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('grid')}
                        className="rounded-r-none"
                    >
                        <Grid3X3 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className="rounded-l-none"
                    >
                        <List className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Bulk Actions */}
            {selectedFiles.size > 0 && (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <span className="text-sm font-medium">
                        {selectedFiles.size} file(s) selected
                    </span>
                    <Select value={bulkAction} onValueChange={(value: any) => setBulkAction(value)}>
                        <SelectTrigger className="w-32">
                            <SelectValue placeholder="Actions" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="download">Download</SelectItem>
                            <SelectItem value="share">Share</SelectItem>
                            <SelectItem value="delete">Delete</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button size="sm" onClick={handleBulkAction} disabled={!bulkAction}>
                        Apply
                    </Button>
                    <Button size="sm" variant="outline" onClick={clearSelection}>
                        Clear
                    </Button>
                </div>
            )}

            {/* Category Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="all">All Files</TabsTrigger>
                    <TabsTrigger value="image">Images</TabsTrigger>
                    <TabsTrigger value="video">Videos</TabsTrigger>
                    <TabsTrigger value="document">Documents</TabsTrigger>
                    <TabsTrigger value="audio">Audio</TabsTrigger>
                    <TabsTrigger value="archive">Archives</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-4">
                    {viewMode === 'grid' ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredFiles.map((file) => (
                            <Card key={file.id} className="relative group">
                                <div className="absolute top-2 left-2 z-10">
                                    <input
                                        type="checkbox"
                                        checked={selectedFiles.has(file.id)}
                                        onChange={() => toggleFileSelection(file.id)}
                                        className="rounded border-gray-300"
                                    />
                                </div>
                                
                                <CardHeader className="pb-2">
                                    <div className="flex items-center justify-center h-32 bg-muted rounded-lg">
                                        {file.thumbnail ? (
                                            <img
                                                src={file.thumbnail}
                                                alt={file.name}
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        ) : (
                                            getFileIcon(file.type)
                                        )}
                                    </div>
                                </CardHeader>
                                
                                <CardContent className="pt-0">
                                    <div className="space-y-2">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-medium truncate" title={file.name}>
                                                    {file.name}
                                                </h4>
                                                <p className="text-xs text-muted-foreground">
                                                    {formatFileSize(file.size)}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {file.description && (
                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                {file.description}
                                            </p>
                                        )}
                                        
                                        {file.tags && file.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {file.tags.slice(0, 2).map((tag, index) => (
                                                    <Badge key={index} variant="secondary" className="text-xs">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                                {file.tags.length > 2 && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        +{file.tags.length - 2}
                                                    </Badge>
                                                )}
                                            </div>
                                        )}
                                        
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span>{format(new Date(file.uploadedAt), 'MMM dd, yyyy')}</span>
                                            <span>{file.uploadedBy}</span>
                                        </div>
                                    </div>
                                    
                                    {/* Action Buttons */}
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="flex items-center gap-1">
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => onDownload(file.id)}
                                            >
                                                <Download className="h-3 w-3" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => handleEditFile(file)}
                                            >
                                                <Edit3 className="h-3 w-3" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => {
                                                    setFileToDelete(file);
                                                    setDeleteConfirmDialogOpen(true);
                                                }}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                    ) : (
                        /* List View */
                        <div className="space-y-2">
                            {filteredFiles.map((file) => (
                                <Card key={file.id} className="relative group">
                                    <div className="flex items-center p-4 space-x-4">
                                        <div className="flex items-center space-x-3">
                                            <input
                                                type="checkbox"
                                                checked={selectedFiles.has(file.id)}
                                                onChange={() => toggleFileSelection(file.id)}
                                                className="rounded border-gray-300"
                                            />
                                            <div className="flex items-center justify-center w-12 h-12 bg-muted rounded-lg">
                                                {file.thumbnail ? (
                                                    <img
                                                        src={file.thumbnail}
                                                        alt={file.name}
                                                        className="max-h-full max-w-full object-contain"
                                                    />
                                                ) : (
                                                    getFileIcon(file.type)
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-sm font-medium truncate" title={file.name}>
                                                        {file.name}
                                                    </h4>
                                                    <div className="flex items-center space-x-4 text-xs text-muted-foreground mt-1">
                                                        <span>{formatFileSize(file.size)}</span>
                                                        <span>{file.type}</span>
                                                        <span>{format(new Date(file.uploadedAt), 'MMM dd, yyyy')}</span>
                                                        <span>by {file.uploadedBy}</span>
                                                    </div>
                                                </div>
                                                
                                                {file.description && (
                                                    <p className="text-xs text-muted-foreground max-w-xs truncate ml-4">
                                                        {file.description}
                                                    </p>
                                                )}
                                                
                                                {file.tags && file.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 ml-4">
                                                        {file.tags.slice(0, 3).map((tag, index) => (
                                                            <Badge key={index} variant="secondary" className="text-xs">
                                                                {tag}
                                                            </Badge>
                                                        ))}
                                                        {file.tags.length > 3 && (
                                                            <Badge variant="secondary" className="text-xs">
                                                                +{file.tags.length - 3}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        
                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => onDownload(file.id)}
                                            >
                                                <Download className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleEditFile(file)}
                                            >
                                                <Edit3 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => onShare(file.id, [])}
                                            >
                                                <Share2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => {
                                                    setFileToDelete(file);
                                                    setDeleteConfirmDialogOpen(true);
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                    
                    {filteredFiles.length === 0 && (
                        <div className="text-center py-12">
                            <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-medium text-muted-foreground mb-2">
                                {files.length === 0 ? 'No files uploaded yet' : 'No files found'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {searchQuery ? 'Try adjusting your search terms' : files.length === 0 ? 'Upload your first file to get started' : 'No files match the current filter'}
                            </p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            {/* Upload Dialog */}
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogContent 
                    className="max-w-2xl" 
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle>Upload Files</DialogTitle>
                        <DialogDescription>
                            Upload files and add metadata to organize them better
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        {/* File List */}
                        <div className="space-y-2">
                            {uploadingFiles.map((file) => (
                                <div key={file.name} className="flex items-center justify-between p-3 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                        {getFileIcon(file.type)}
                                        <div>
                                            <p className="font-medium">{file.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatFileSize(file.size)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {uploadProgress[file.name] && (
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                    style={{ width: `${uploadProgress[file.name]}%` }}
                                                />
                                            </div>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setUploadingFiles(files => files.filter(f => f.name !== file.name))}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Metadata Form */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Category</Label>
                                <Select value={uploadMetadata.category} onValueChange={(value) => setUploadMetadata(prev => ({ ...prev, category: value }))}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="design">Design</SelectItem>
                                        <SelectItem value="documentation">Documentation</SelectItem>
                                        <SelectItem value="reference">Reference</SelectItem>
                                        <SelectItem value="presentation">Presentation</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div>
                                <Label>Project</Label>
                                <Select value={uploadMetadata.projectId} onValueChange={(value) => setUploadMetadata(prev => ({ ...prev, projectId: value }))}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select project" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projects.map((project) => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div>
                            <Label>Description</Label>
                            <Textarea
                                placeholder="Add a description for these files..."
                                value={uploadMetadata.description}
                                onChange={(e) => setUploadMetadata(prev => ({ ...prev, description: e.target.value }))}
                            />
                        </div>

                        <div>
                            <Label>Tags</Label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Add tags..."
                                    value={uploadMetadata.tags.join(', ')}
                                    onChange={(e) => setUploadMetadata(prev => ({ 
                                        ...prev, 
                                        tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                                    }))}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpload} disabled={uploadingFiles.length === 0}>
                            Upload {uploadingFiles.length} file(s)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit File Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent 
                    className="max-w-2xl" 
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle>Edit File</DialogTitle>
                        <DialogDescription>
                            Update file information and metadata
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        <div>
                            <Label>File Name</Label>
                            <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Category</Label>
                                <Select value={editForm.category} onValueChange={(value) => setEditForm(prev => ({ ...prev, category: value }))}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="design">Design</SelectItem>
                                        <SelectItem value="documentation">Documentation</SelectItem>
                                        <SelectItem value="reference">Reference</SelectItem>
                                        <SelectItem value="presentation">Presentation</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div>
                                <Label>Project</Label>
                                <Select value={editForm.projectId} onValueChange={(value) => setEditForm(prev => ({ ...prev, projectId: value }))}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select project" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projects.map((project) => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div>
                            <Label>Description</Label>
                            <Textarea
                                value={editForm.description}
                                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Add a description..."
                            />
                        </div>

                        <div>
                            <Label>Tags</Label>
                            <div className="space-y-2">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Add a tag..."
                                        value={newTag}
                                        onChange={(e) => setNewTag(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                                    />
                                    <Button size="sm" onClick={handleAddTag}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {editForm.tags.map((tag, index) => (
                                        <Badge key={index} variant="secondary" className="gap-1">
                                            {tag}
                                            <button
                                                onClick={() => handleRemoveTag(tag)}
                                                className="ml-1 hover:bg-red-100 rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* File Upload Section */}
                        <div className="border-t pt-4">
                            <Label className="text-base font-semibold">Upload Additional Files</Label>
                            <p className="text-sm text-gray-600 mb-3">Add more files to this task/project</p>
                            
                            <div className="space-y-3">
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        multiple
                                        onChange={handleEditFileSelect}
                                        className="hidden"
                                        accept="*/*"
                                    />
                                    <div className="flex flex-col items-center space-y-2">
                                        <Upload className="h-8 w-8 text-gray-400" />
                                        <div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="mb-2"
                                            >
                                                <Upload className="h-4 w-4 mr-2" />
                                                Choose Files
                                            </Button>
                                            <p className="text-sm text-gray-500">
                                                or drag and drop files here
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {uploadingFiles.length > 0 && (
                                    <div className="space-y-2">
                                        <Label>Uploading Files:</Label>
                                        {uploadingFiles.map((file, index) => (
                                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                <span className="text-sm truncate flex-1">{file.name}</span>
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-16 bg-gray-200 rounded-full h-2">
                                                        <div 
                                                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                            style={{ width: `${uploadProgress[file.name] || 0}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        {uploadProgress[file.name] || 0}%
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveEdit}>
                            <Check className="h-4 w-4 mr-2" />
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Share Dialog */}
            <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
                <DialogContent 
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle>Share Files</DialogTitle>
                        <DialogDescription>
                            Share {selectedFiles.size} file(s) with team members
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        <div>
                            <Label>Recipients</Label>
                            <Input
                                placeholder="Enter email addresses separated by commas..."
                                value={shareRecipients.join(', ')}
                                onChange={(e) => setShareRecipients(e.target.value.split(',').map(email => email.trim()).filter(email => email))}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShareDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleShare}>
                            <Share2 className="h-4 w-4 mr-2" />
                            Share Files
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmDialogOpen} onOpenChange={setDeleteConfirmDialogOpen}>
                <DialogContent 
                    className="max-w-md" 
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle>Delete File</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{fileToDelete?.name}"? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirmDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={async () => {
                                if (fileToDelete) {
                                    try {
                                        await onDelete(fileToDelete.id);
                                        setDeleteConfirmDialogOpen(false);
                                        setFileToDelete(null);
                                        
                                        // Show success message
                                        setSuccessMessage(`"${fileToDelete.name}" deleted successfully`);
                                        setShowSuccessMessage(true);
                                        
                                        // Hide success message after 3 seconds
                                        setTimeout(() => {
                                            setShowSuccessMessage(false);
                                            setSuccessMessage('');
                                        }, 3000);
                                    } catch (error) {
                                        console.error('Error deleting file:', error);
                                    }
                                }
                            }}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};
