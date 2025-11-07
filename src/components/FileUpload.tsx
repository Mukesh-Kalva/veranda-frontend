import React, { useState, useRef, forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, X, File, Download, Trash2 } from 'lucide-react';
import axios from 'axios';

interface FileInfo {
  id: string;
  name: string;
  path: string;
  size: number;
  type: string;
  field_name: string;
  uploaded_at: string;
}

interface FileUploadProps {
  fieldName: string;
  projectId: number;
  onFileUploaded: (fileInfo: FileInfo) => void;
  onFileDeleted: (filePath: string) => void;
  existingFiles: FileInfo[];
  className?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  fieldName,
  projectId,
  onFileUploaded,
  onFileDeleted,
  existingFiles,
  className = ''
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Convert visual ID back to database ID if needed
      let dbProjectId = projectId;
      if (projectId > 1000) {
        // This is a visual ID, convert to database ID
        dbProjectId = projectId - 1000;
      }
      
      const formData = new FormData();
      formData.append('file', files[0]);
      formData.append('field_name', fieldName);
      formData.append('project_id', dbProjectId.toString());

      const response = await axios.post('/api/upload-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(progress);
          }
        }
      });

      if (response.data.success) {
        onFileUploaded(response.data.file);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('File upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteFile = async (filePath: string) => {
    try {
      const response = await axios.delete(`/api/delete-file`, {
        data: { file_path: filePath },
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      });

      if (response.data.success) {
        onFileDeleted(filePath);
      }
    } catch (error) {
      console.error('Delete failed:', error);
      alert('File deletion failed. Please try again.');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFieldDisplayName = (fieldName: string) => {
    const fieldNames: { [key: string]: string } = {
      'quote_generate': 'Quote Generate',
      'contract': 'Contract',
      'variation': 'Variation',
      'plan': 'Plan',
      'soil_report': 'Soil Report',
      'bal_certificate': 'BAL Certificate',
      'engineering': 'Engineering'
    };
    return fieldNames[fieldName] || fieldName;
  };

  return (
    <div className={`border rounded-lg p-4 bg-gray-50/50 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <Label className="text-sm font-semibold text-gray-700">{getFieldDisplayName(fieldName)} Files</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-2 bg-white hover:bg-gray-50"
        >
          <Upload className="h-4 w-4" />
          Upload File
        </Button>
      </div>

             <input
         ref={fileInputRef}
         type="file"
         onChange={handleFileSelect}
         className="hidden"
         accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
         style={{ display: 'none' }}
       />

      {isUploading && (
        <div className="space-y-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center gap-2">
            <div className="h-2 flex-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-blue-700">{uploadProgress}%</span>
          </div>
          <p className="text-sm text-blue-600 font-medium">Uploading file...</p>
        </div>
      )}

      {existingFiles.length > 0 && (
        <div className="space-y-2">
          {existingFiles.map((file) => (
            <div key={file.id} className="flex items-center justify-between p-3 bg-white border rounded-md shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-md">
                  <File className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(file.size)} • {new Date(file.uploaded_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(file.path, '_blank')}
                  className="h-8 w-8 p-0 hover:bg-blue-50"
                >
                  <Download className="h-4 w-4 text-blue-600" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteFile(file.path)}
                  className="h-8 w-8 p-0 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {existingFiles.length === 0 && !isUploading && (
        <div className="text-center py-6 text-gray-500 text-sm border-2 border-dashed border-gray-200 rounded-md bg-white">
          <File className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p>No files uploaded yet.</p>
          <p className="text-xs">Click "Upload File" to add files.</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
