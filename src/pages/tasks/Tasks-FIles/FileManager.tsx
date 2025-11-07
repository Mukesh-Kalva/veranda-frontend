import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Eye, File, FilePlus, FileSpreadsheet, FileText, Image as ImageIcon, Trash2, Upload, Video } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface FileItem {
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
    thumbnail?: string;
    uploadedAt: string;
    uploadedBy: string;
}

interface FileManagerProps {
    files: FileItem[];
    onUpload: (files: File[]) => void;
    onDelete: (fileId: string) => void;
    onDownload: (fileId: string) => void;
}

export function FileManager({ files, onUpload, onDelete, onDownload }: FileManagerProps) {
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Filter files based on active tab and search query
    const filteredFiles = files.filter((file) => {
        const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());

        if (activeTab === 'all') return matchesSearch;
        if (activeTab === 'images') return matchesSearch && file.type.startsWith('image/');
        if (activeTab === 'documents')
            return (
                matchesSearch && (file.type.includes('pdf') || file.type.includes('doc') || file.type.includes('txt') || file.type.includes('xls'))
            );
        if (activeTab === 'videos') return matchesSearch && file.type.startsWith('video/');

        return matchesSearch;
    });

    // Handle file upload
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const filesToUpload = Array.from(e.target.files);

            // Simulate upload progress
            setIsUploading(true);
            setUploadProgress(0);

            const interval = setInterval(() => {
                setUploadProgress((prev) => {
                    if (prev >= 100) {
                        clearInterval(interval);
                        setIsUploading(false);
                        onUpload(filesToUpload);
                        return 0;
                    }
                    return prev + 10;
                });
            }, 300);
        }
    };

    // Get appropriate icon for file type
    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) return <ImageIcon className="h-6 w-6 text-blue-500" />;
        if (type.startsWith('video/')) return <Video className="h-6 w-6 text-purple-500" />;
        if (type.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
        if (type.includes('xls') || type.includes('sheet')) return <FileSpreadsheet className="h-6 w-6 text-green-500" />;
        return <File className="h-6 w-6 text-gray-500" />;
    };

    // Format file size
    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    // Preview content based on file type
    const renderPreview = () => {
        if (!previewFile) return null;

        if (previewFile.type.startsWith('image/')) {
            return (
                <div className="flex h-full items-center justify-center">
                    <img src={previewFile.url} alt={previewFile.name} className="max-h-[70vh] max-w-full object-contain" />
                </div>
            );
        }

        if (previewFile.type.startsWith('video/')) {
            return (
                <div className="flex h-full items-center justify-center">
                    <video src={previewFile.url} controls className="max-h-[70vh] max-w-full" />
                </div>
            );
        }

        if (previewFile.type.includes('pdf')) {
            return (
                <div className="h-[70vh] w-full">
                    <iframe src={`${previewFile.url}#view=FitH`} className="h-full w-full border-0" title={previewFile.name} />
                </div>
            );
        }

        // For other file types, show a download prompt
        return (
            <div className="flex h-[30vh] flex-col items-center justify-center">
                {getFileIcon(previewFile.type)}
                <p className="mt-4 text-lg font-medium">{previewFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(previewFile.size)}</p>
                <Button className="mt-4" onClick={() => onDownload(previewFile.id)}>
                    <Download className="mr-2 h-4 w-4" />
                    Download File
                </Button>
            </div>
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Input placeholder="Search files..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-64" />
                </div>
                <div>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" multiple />
                    <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Files
                    </Button>
                </div>
            </div>

            {isUploading && (
                <div className="space-y-2 rounded-md border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Uploading files...</span>
                        <span className="text-sm">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                </div>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All Files</TabsTrigger>
                    <TabsTrigger value="images">Images</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="videos">Videos</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-4">
                    {filteredFiles.length > 0 ? (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                            {filteredFiles.map((file) => (
                                <div key={file.id} className="group relative overflow-hidden rounded-md border border-border bg-card">
                                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                                        {file.type.startsWith('image/') ? (
                                            <img src={file.thumbnail || file.url} alt={file.name} className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center">{getFileIcon(file.type)}</div>
                                        )}
                                    </div>

                                    <div className="bg-opacity-0 group-hover:bg-opacity-50 absolute inset-0 flex items-center justify-center bg-black opacity-0 transition-all group-hover:opacity-100">
                                        <div className="flex gap-2">
                                            <Button size="icon" variant="secondary" onClick={() => setPreviewFile(file)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button size="icon" variant="secondary" onClick={() => onDownload(file.id)}>
                                                <Download className="h-4 w-4" />
                                            </Button>
                                            <Button size="icon" variant="secondary" onClick={() => onDelete(file.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="bg-opacity-90 absolute right-0 bottom-0 left-0 bg-card p-2">
                                        <p className="truncate text-sm font-medium">{file.name}</p>
                                        <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex h-40 flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50">
                            <FilePlus className="mb-2 h-10 w-10 text-gray-400" />
                            <p className="text-sm text-gray-500">No files found</p>
                            <Button variant="link" onClick={() => fileInputRef.current?.click()} className="mt-2">
                                Upload files
                            </Button>
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            {/* File Preview Dialog */}
            {previewFile && (
                <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                {getFileIcon(previewFile.type)}
                                <span className="truncate">{previewFile.name}</span>
                            </DialogTitle>
                        </DialogHeader>

                        <div className="mt-4">{renderPreview()}</div>

                        <div className="mt-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Uploaded by {previewFile.uploadedBy} on {previewFile.uploadedAt}
                                </p>
                                <p className="text-sm text-gray-500">{formatFileSize(previewFile.size)}</p>
                            </div>

                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => onDownload(previewFile.id)}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Download
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={() => {
                                        onDelete(previewFile.id);
                                        setPreviewFile(null);
                                    }}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
