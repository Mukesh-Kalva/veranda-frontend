import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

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

interface FileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: ProjectFile | null;
  folders: {
    id: number;
    name: string;
  }[];
  onFileUpdated: (updatedFile: ProjectFile) => void;
}

const FileEditModal: React.FC<FileEditModalProps> = ({
  isOpen,
  onClose,
  file,
  folders,
  onFileUpdated
}) => {
  const [formData, setFormData] = useState({
    original_name: '',
    file_category: '',
    file_type: '',
    description: '',
    folder_id: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const fileCategories = [
    { value: 'documents', label: 'Documents' },
    { value: 'designs', label: 'Designs' },
    { value: 'contracts', label: 'Contracts' },
    { value: 'photos', label: 'Photos' },
    { value: 'reports', label: 'Reports' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    if (file) {
      setFormData({
        original_name: file.original_name,
        file_category: file.file_category,
        file_type: file.file_type,
        description: file.description || '',
        folder_id: file.folder_id?.toString() || ''
      });
    }
  }, [file]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsLoading(true);
    setErrors([]);

    try {
      const response = await fetch(`/api/projects/${file.project_id}/files/${file.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          file_category: formData.file_category,
          file_type: formData.file_type,
          description: formData.description,
          folder_id: formData.folder_id ? parseInt(formData.folder_id) : null,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Update failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        onFileUpdated(result.data);
        onClose();
      } else {
        throw new Error(result.message || 'Update failed');
      }
    } catch (error) {
      console.error('Update error:', error);
      setErrors([error instanceof Error ? error.message : 'Update failed']);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setFormData({
        original_name: '',
        file_category: '',
        file_type: '',
        description: '',
        folder_id: ''
      });
      setErrors([]);
      onClose();
    }
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Edit File</h2>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* File Name (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              File Name
            </label>
            <input
              type="text"
              value={formData.original_name}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
            />
          </div>

          {/* File Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              File Category
            </label>
            <select
              value={formData.file_category}
              onChange={(e) => handleInputChange('file_category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            >
              {fileCategories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          {/* File Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              File Type
            </label>
            <input
              type="text"
              value={formData.file_type}
              onChange={(e) => handleInputChange('file_type', e.target.value)}
              placeholder="e.g., PDF, Image, Document"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          {/* Folder */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Folder
            </label>
            <select
              value={formData.folder_id}
              onChange={(e) => handleInputChange('folder_id', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            >
              <option value="">No Folder</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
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
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter file description..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          {/* Error Messages */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">Update Errors</h3>
                  <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Update File
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FileEditModal;
