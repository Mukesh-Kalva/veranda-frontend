import React, { useState, useEffect } from 'react';
import { X, Download, Edit, Trash2, FileText, Image, File, Video, Music, Archive } from 'lucide-react';

interface ProjectFolder {
  id: number;
  name: string;
  description?: string;
  parent_id?: number;
  project_id: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ProjectFile {
  id: string;
  original_name: string;
  file_name: string;
  file_path: string;
  file_url?: string;
  mime_type: string;
  file_extension: string;
  file_size: number;
  file_category: string;
  file_type: string;
  description?: string;
  folder_id?: number;
  uploaded_by?: number;
  created_at: string;
  updated_at: string;
  folder?: {
    id: number;
    name: string;
  };
  uploader?: {
    id: number;
    name: string;
    email: string;
  };
}

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: ProjectFile | null;
  onEdit: (file: ProjectFile) => void;
  onDelete: (fileId: string) => void;
  onDownload: (fileId: string, fileName: string) => void;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  onClose,
  file,
  onEdit,
  onDelete,
  onDownload
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [file]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (extension: string, mimeType: string) => {
    const ext = extension.toLowerCase();
    
    if (mimeType.startsWith('image/')) {
      return <Image className="w-16 h-16 text-blue-500" />;
    } else if (mimeType.startsWith('video/')) {
      return <Video className="w-16 h-16 text-purple-500" />;
    } else if (mimeType.startsWith('audio/')) {
      return <Music className="w-16 h-16 text-green-500" />;
    } else if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
      return <Archive className="w-16 h-16 text-orange-500" />;
    } else if (['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(ext)) {
      return <FileText className="w-16 h-16 text-red-500" />;
    } else {
      return <File className="w-16 h-16 text-gray-500" />;
    }
  };

  const canPreview = (mimeType: string) => {
    return mimeType.startsWith('image/') || 
           mimeType.startsWith('video/') || 
           mimeType.startsWith('audio/') ||
           mimeType === 'application/pdf' ||
           mimeType.startsWith('text/');
  };

  const getPreviewUrl = () => {
    if (!file) return '';
    return file.file_url || `/storage/${file.file_path}`;
  };

  const handleClose = () => {
    setImageError(false);
    onClose();
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            {getFileIcon(file.file_extension, file.mime_type)}
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{file.original_name}</h2>
              <p className="text-sm text-gray-500">
                {formatFileSize(file.file_size)} • {file.file_extension.toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onDownload(file.id, file.original_name)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
            <button
              onClick={() => onEdit(file)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
              title="Edit"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button
              onClick={() => onDelete(file.id)}
              className="p-2 text-gray-400 hover:text-red-600 rounded-md hover:bg-gray-100"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={handleClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex h-96">
          {/* Preview Area */}
          <div className="flex-1 p-6 bg-gray-50 flex items-center justify-center">
            {canPreview(file.mime_type) ? (
              <div className="w-full h-full flex items-center justify-center">
                {file.mime_type.startsWith('image/') && !imageError ? (
                  <img
                    src={getPreviewUrl()}
                    alt={file.original_name}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                    onError={() => setImageError(true)}
                  />
                ) : file.mime_type.startsWith('video/') ? (
                  <video
                    src={getPreviewUrl()}
                    controls
                    className="max-w-full max-h-full rounded-lg shadow-lg"
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : file.mime_type.startsWith('audio/') ? (
                  <audio
                    src={getPreviewUrl()}
                    controls
                    className="w-full max-w-md"
                  >
                    Your browser does not support the audio tag.
                  </audio>
                ) : file.mime_type === 'application/pdf' ? (
                  <iframe
                    src={getPreviewUrl()}
                    className="w-full h-full rounded-lg shadow-lg"
                    title={file.original_name}
                  />
                ) : file.mime_type.startsWith('text/') ? (
                  <iframe
                    src={getPreviewUrl()}
                    className="w-full h-full rounded-lg shadow-lg bg-white"
                    title={file.original_name}
                  />
                ) : (
                  <div className="text-center">
                    {getFileIcon(file.file_extension, file.mime_type)}
                    <p className="mt-4 text-gray-500">Preview not available</p>
                    <p className="text-sm text-gray-400">Download to view this file</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center">
                {getFileIcon(file.file_extension, file.mime_type)}
                <p className="mt-4 text-gray-500">Preview not available</p>
                <p className="text-sm text-gray-400">Download to view this file</p>
              </div>
            )}
          </div>

          {/* File Details */}
          <div className="w-80 p-6 border-l bg-white overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">File Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <p className="mt-1 text-sm text-gray-900 break-words">{file.original_name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Size</label>
                <p className="mt-1 text-sm text-gray-900">{formatFileSize(file.file_size)}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <p className="mt-1 text-sm text-gray-900">{file.mime_type}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <p className="mt-1 text-sm text-gray-900 capitalize">{file.file_category}</p>
              </div>

              {file.folder && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Folder</label>
                  <p className="mt-1 text-sm text-gray-900">{file.folder.name}</p>
                </div>
              )}

              {file.description && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <p className="mt-1 text-sm text-gray-900">{file.description}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">Uploaded</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(file.created_at).toLocaleDateString()} at {new Date(file.created_at).toLocaleTimeString()}
                </p>
              </div>

              {file.uploader && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Uploaded by</label>
                  <p className="mt-1 text-sm text-gray-900">{file.uploader.name}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">Last Modified</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(file.updated_at).toLocaleDateString()} at {new Date(file.updated_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilePreviewModal;
