import React, { useState, useRef, useCallback } from 'react';
import { X, Upload, Folder, FileText, AlertCircle, CheckCircle } from 'lucide-react';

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

interface ProjectTask {
  id: number;
  title: string;
  status: string;
}

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: number;
  onFilesUploaded: (files: ProjectFile[]) => void;
  folders?: ProjectFolder[];
  tasks?: ProjectTask[];
  onFolderCreated?: (folder: ProjectFolder) => void;
}

interface UploadProgress {
  file: File;
  progress: number;
  status: 'uploading' | 'success' | 'error';
  error?: string;
}

const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  projectId,
  onFilesUploaded,
  folders = [],
  tasks = [],
  onFolderCreated
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [folder, setFolder] = useState<string>('');
  const [relatedTask, setRelatedTask] = useState<string>('');
  const [fileCategory, setFileCategory] = useState<string>('other');
  const [description, setDescription] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [showCreateFolder, setShowCreateFolder] = useState<boolean>(false);
  const [newFolderName, setNewFolderName] = useState<string>('');
  const [newFolderDescription, setNewFolderDescription] = useState<string>('');
  const [isCreatingFolder, setIsCreatingFolder] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileCategories = [
    { value: 'documents', label: 'Documents' },
    { value: 'designs', label: 'Designs' },
    { value: 'contracts', label: 'Contracts' },
    { value: 'photos', label: 'Photos' },
    { value: 'reports', label: 'Reports' },
    { value: 'other', label: 'Other' }
  ];

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
    setUploadErrors([]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(prev => [...prev, ...files]);
    setUploadErrors([]);
  }, []);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      setUploadErrors(['Please enter a folder name.']);
      return;
    }

    setIsCreatingFolder(true);
    setUploadErrors([]);

    try {
      const response = await fetch(`/api/projects/${projectId}/files/folders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          name: newFolderName.trim(),
          description: newFolderDescription.trim() || null,
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Call the callback with the new folder
        if (onFolderCreated) {
          onFolderCreated(result.data);
        }

        // Set the new folder as selected
        setFolder(result.data.id.toString());

        // Reset form
        setNewFolderName('');
        setNewFolderDescription('');
        setShowCreateFolder(false);
      } else {
        throw new Error(result.message || 'Failed to create folder');
      }
    } catch (error) {
      console.error('Create folder error:', error);
      setUploadErrors([error instanceof Error ? error.message : 'Failed to create folder']);
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setUploadErrors(['Please select at least one file to upload.']);
      return;
    }

    setIsUploading(true);
    setUploadProgress([]);
    setUploadErrors([]);

    const formData = new FormData();
    
    // Add files
    selectedFiles.forEach(file => {
      formData.append('files[]', file);
    });

    // Add metadata
    if (folder) formData.append('folder_id', folder);
    if (relatedTask) formData.append('related_task_id', relatedTask);
    if (fileCategory) formData.append('file_category', fileCategory);
    if (description) formData.append('description', description);

    try {
      // Initialize progress tracking
      const progressItems: UploadProgress[] = selectedFiles.map(file => ({
        file,
        progress: 0,
        status: 'uploading'
      }));
      setUploadProgress(progressItems);

      const response = await fetch(`/api/projects/${projectId}/files/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload failed:', response.status, errorText);
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        // Update progress to success
        setUploadProgress(prev => prev.map(item => ({
          ...item,
          progress: 100,
          status: 'success'
        })));

        // Call the callback with uploaded files
        onFilesUploaded(result.data);

        // Reset form
        setSelectedFiles([]);
        setFolder('');
        setRelatedTask('');
        setFileCategory('other');
        setDescription('');

        // Close modal after a short delay
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        throw new Error(result.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      
      // Update progress to error
      setUploadProgress(prev => prev.map(item => ({
        ...item,
        progress: 0,
        status: 'error',
        error: error instanceof Error ? error.message : 'Upload failed'
      })));

      setUploadErrors([error instanceof Error ? error.message : 'Upload failed']);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading && !isCreatingFolder) {
      setSelectedFiles([]);
      setFolder('');
      setRelatedTask('');
      setFileCategory('other');
      setDescription('');
      setUploadProgress([]);
      setUploadErrors([]);
      setShowCreateFolder(false);
      setNewFolderName('');
      setNewFolderDescription('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Upload Files</h2>
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* File Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Files
            </label>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                accept="*/*"
              />
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 mb-2">
                Drag and drop files here, or{' '}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  choose files
                </button>
              </p>
              <p className="text-sm text-gray-500">
                {selectedFiles.length > 0 ? `${selectedFiles.length} file(s) selected` : 'No file chosen'}
              </p>
            </div>

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      disabled={isUploading}
                      className="text-red-500 hover:text-red-700 disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload Progress */}
          {uploadProgress.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700">Upload Progress</h3>
              {uploadProgress.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{item.file.name}</span>
                    <div className="flex items-center space-x-2">
                      {item.status === 'uploading' && (
                        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      )}
                      {item.status === 'success' && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                      {item.status === 'error' && (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                  {item.status === 'uploading' && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                  {item.status === 'error' && item.error && (
                    <p className="text-xs text-red-600">{item.error}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Folder */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Folder className="w-4 h-4 inline mr-1" />
                Folder
              </label>
              <div className="space-y-2">
                <select
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isUploading || isCreatingFolder}
                >
                  <option value="">Select a folder</option>
                  {folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
                
                <button
                  type="button"
                  onClick={() => setShowCreateFolder(!showCreateFolder)}
                  disabled={isUploading || isCreatingFolder}
                  className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  + Create New Folder
                </button>
                
                {showCreateFolder && (
                  <div className="mt-3 p-3 border border-gray-200 rounded-md bg-gray-50">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Folder Name *
                        </label>
                        <input
                          type="text"
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          placeholder="Enter folder name..."
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          disabled={isCreatingFolder}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Description (Optional)
                        </label>
                        <input
                          type="text"
                          value={newFolderDescription}
                          onChange={(e) => setNewFolderDescription(e.target.value)}
                          placeholder="Enter folder description..."
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          disabled={isCreatingFolder}
                        />
                      </div>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={handleCreateFolder}
                          disabled={isCreatingFolder || !newFolderName.trim()}
                          className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCreatingFolder ? 'Creating...' : 'Create Folder'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCreateFolder(false);
                            setNewFolderName('');
                            setNewFolderDescription('');
                          }}
                          disabled={isCreatingFolder}
                          className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Related Task */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Related Task
              </label>
              <select
                value={relatedTask}
                onChange={(e) => setRelatedTask(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isUploading}
              >
                <option value="">Select a task</option>
                {tasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* File Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              File Category
            </label>
            <select
              value={fileCategory}
              onChange={(e) => setFileCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isUploading}
            >
              {fileCategories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description for the files..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isUploading}
            />
          </div>

          {/* Error Messages */}
          {uploadErrors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">Upload Errors</h3>
                  <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                    {uploadErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleClose}
            disabled={isUploading || isCreatingFolder}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={isUploading || isCreatingFolder || selectedFiles.length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? 'Uploading...' : `Upload ${selectedFiles.length} File${selectedFiles.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUploadModal;
