import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Paperclip, Star, Trash, RefreshCw, Link2, Mail, FileText, FileSpreadsheet, FileImage, Archive, Eye } from 'lucide-react';
import { type Email } from '../dashboard';

interface EmailDetailProps {
    email: Email;
    onBack: () => void;
    onStarToggle: (id: number) => void;
    onDelete: (id: number) => void;
    onRetrySend?: (id: number) => void;
}

export function EmailDetail({ email, onBack, onStarToggle, onDelete, onRetrySend }: EmailDetailProps) {
    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf':
                return <FileText className="h-4 w-4 text-red-500" />;
            case 'xlsx':
            case 'xls':
            case 'csv':
                return <FileSpreadsheet className="h-4 w-4 text-green-500" />;
            case 'docx':
            case 'doc':
                return <FileText className="h-4 w-4 text-blue-500" />;
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif':
            case 'bmp':
                return <FileImage className="h-4 w-4 text-purple-500" />;
            case 'zip':
            case 'rar':
            case '7z':
                return <Archive className="h-4 w-4 text-orange-500" />;
            default:
                return <Paperclip className="h-4 w-4 text-gray-500" />;
        }
    };

    const handleDownload = async (attachmentId: number) => {
        try {
            // Create a direct link to the download URL
            const downloadUrl = `/emails/${email.id}/attachments/${attachmentId}/download`;
            
            // Create a temporary link element and trigger download
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = email.attachments?.find(att => att.id === attachmentId)?.name || 'download';
            a.target = '_blank';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
        }
    };

    const handleView = (attachmentId: number) => {
        try {
            // Create a direct link to the view URL
            const viewUrl = `/emails/${email.id}/attachments/${attachmentId}/view`;
            
            // Open in new tab
            window.open(viewUrl, '_blank');
        } catch (error) {
            console.error('View error:', error);
        }
    };

    const isFileViewable = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        const viewableExtensions = [
            'pdf', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg',
            'txt', 'html', 'css', 'js', 'json', 'xml',
            'mp4', 'webm', 'ogg', 'mp3', 'wav', 'ogg',
            'docx', 'xlsx', 'pptx'
        ];
        return viewableExtensions.includes(extension || '');
    };

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={onBack}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h2 className="text-xl font-semibold">{email.subject}</h2>
                </div>

                <div className="flex items-center gap-2">
                    {email.is_sent === false && onRetrySend && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onRetrySend(email.id)}
                            title="Retry Send"
                        >
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onStarToggle(email.id)}
                    >
                        <Star
                            className={`h-4 w-4 ${
                                email.starred ? 'fill-yellow-400 text-yellow-400' : ''
                            }`}
                        />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(email.id)}
                        title={email.deleted ? "Restore from Trash" : "Move to Trash"}
                    >
                        <Trash className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="mb-6">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <p className="font-medium">{email.sender}</p>
                        <p className="text-muted-foreground text-sm">{email.email}</p>
                        {email.deleted && (
                            <span className="text-xs text-red-500 bg-red-100 px-2 py-0.5 rounded mt-1 inline-block">
                                Trash
                            </span>
                        )}
                    </div>
                    <p className="text-muted-foreground text-sm">{email.date}</p>
                </div>

                {/* Labels */}
                {email.labels && email.labels.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-2">
                        {email.labels.map((label) => (
                            <span
                                key={label}
                                className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800"
                            >
                                {label}
                            </span>
                        ))}
                    </div>
                )}

                {/* Attachments */}
                {email.attachments && email.attachments.length > 0 && (
                    <div className="mb-6">
                        <div className="mb-2 flex items-center gap-2">
                            <Paperclip className="text-muted-foreground h-4 w-4" />
                            <span className="text-muted-foreground text-sm">
                                {email.attachments.length} attachment{email.attachments.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <div className="grid gap-2">
                            {email.attachments.map((attachment) => (
                                <div
                                    key={attachment.id}
                                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        {getFileIcon(attachment.name)}
                                        <div>
                                            <p className="text-sm font-medium">
                                                {attachment.name}
                                            </p>
                                            <p className="text-muted-foreground text-xs">
                                                {formatFileSize(attachment.size)}
                                            </p>
                                            <p className="text-muted-foreground text-xs uppercase">
                                                {attachment.name.split('.').pop()?.toUpperCase()} File
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isFileViewable(attachment.name) && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleView(attachment.id)}
                                                className="text-muted-foreground hover:text-foreground hover:bg-green-50"
                                                title="View in browser"
                                            >
                                                <Eye className="h-4 w-4 mr-1" />
                                                View
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleDownload(attachment.id)}
                                            className="text-muted-foreground hover:text-foreground hover:bg-blue-50"
                                            title="Download file"
                                        >
                                            <Download className="h-4 w-4 mr-1" />
                                            Download
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Links */}
                {email.links && email.links.length > 0 && (
                    <div className="mb-6">
                        <div className="mb-2 flex items-center gap-2">
                            <Link2 className="text-muted-foreground h-4 w-4" />
                            <span className="text-muted-foreground text-sm">
                                {email.links.length} link{email.links.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <div className="grid gap-2">
                            {email.links.map((link) => (
                                <div
                                    key={link.id}
                                    className="flex items-center justify-between rounded-lg border p-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <Link2 className="text-muted-foreground h-4 w-4" />
                                        <div>
                                            <p className="text-sm font-medium">
                                                {link.text}
                                            </p>
                                            <p className="text-muted-foreground text-xs">
                                                {link.url}
                                            </p>
                                        </div>
                                    </div>
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-muted-foreground hover:text-foreground"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Link2 className="h-4 w-4" />
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Email Body */}
                <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap">{email.body}</div>
                </div>
            </div>
        </div>
    );
}
