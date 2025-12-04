import React, { useState, useRef, useEffect } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import FrameworkSelector, { FRAMEWORK_OPTIONS } from '../components/Framework/FrameworkSelector';
import FolderUploadZone from '../components/Framework/FolderUploadZone';
import UploadStatusMessage from '../components/Framework/UploadStatusMessage';
import { uploadFrameworkFolder, getAvailableFrameworks } from '../api';

const AddFramework = () => {
  const [selectedFramework, setSelectedFramework] = useState('');
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [message, setMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [availableCount, setAvailableCount] = useState(0);
  const folderInputRef = useRef(null);

  // Fetch available frameworks count on mount
  useEffect(() => {
    fetchAvailableCount();
  }, []);

  const fetchAvailableCount = async () => {
    try {
      const response = await getAvailableFrameworks();
      if (response.success) {
        setAvailableCount(response.count);
      }
    } catch (error) {
      console.error('Error fetching available frameworks:', error);
    }
  };

  // Handle folder selection
  const handleFolderSelect = (files) => {
    if (files.length === 0) {
      setUploadStatus('error');
      setMessage('No files selected. Please select a folder.');
      return;
    }

    // Validate total folder size (50MB limit)
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const totalSizeMB = totalSize / (1024 * 1024);

    if (totalSizeMB > 50) {
      setUploadStatus('error');
      setMessage(`Folder size (${totalSizeMB.toFixed(2)} MB) exceeds 50 MB limit`);
      return;
    }

    setSelectedFolder(files);
    setUploadStatus(null);
    setMessage('');
  };

  // Handle drag events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const items = Array.from(e.dataTransfer.items);
    const files = Array.from(e.dataTransfer.files);
    
    if (files.length > 0) {
      handleFolderSelect(files);
    }
  };

  // Clear folder selection
  const handleClearFolder = () => {
    setSelectedFolder(null);
    setUploadStatus(null);
    setMessage('');
    // Reset the file input value to allow re-selecting the same folder
    if (folderInputRef.current) {
      folderInputRef.current.value = '';
    }
  };

  // Handle framework upload
  const handleUpload = async () => {
    // Validation
    if (!selectedFramework) {
      setUploadStatus('error');
      setMessage('Please select a framework from the dropdown');
      return;
    }

    if (!selectedFolder || selectedFolder.length === 0) {
      setUploadStatus('error');
      setMessage('Please select a folder to upload');
      return;
    }

    setUploading(true);
    setUploadStatus(null);
    setMessage('');

    try {
      // Use framework ID as the framework name
      if (!selectedFramework) {
        throw new Error('Invalid framework selection');
      }

      // Filter and sort PDF files only
      const pdfFiles = Array.from(selectedFolder)
        .filter(file => file.name.toLowerCase().endsWith('.pdf'))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

      if (pdfFiles.length === 0) {
        setUploadStatus('error');
        setMessage('No PDF files found in the selected folder');
        return;
      }

      // Create FormData
      const formData = new FormData();
      formData.append('framework_name', selectedFramework);
      
      // Append all PDF files
      pdfFiles.forEach((file) => {
        formData.append('files', file);
      });

      // Call API
      const response = await uploadFrameworkFolder(formData);

      if (response.success) {
        setUploadStatus('success');
        setMessage(`${response.message}. Total files uploaded: ${pdfFiles.length}`);
        
        // Reset form
        setSelectedFramework('');
        setSelectedFolder(null);
        
        // Reset file input to allow new uploads
        if (folderInputRef.current) {
          folderInputRef.current.value = '';
        }

        // Refresh available count
        fetchAvailableCount();
      } else {
        setUploadStatus('error');
        setMessage(response.message || 'Upload failed');
      }
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
      setMessage(error.response?.data?.message || error.message || 'Failed to upload framework. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Check if form is valid
  const isFormValid = selectedFramework && selectedFolder && selectedFolder.length > 0;

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header with Button */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Framework Management</h1>
        <button
          onClick={() => window.location.href = '/add-framework/available-frameworks'}
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all shadow-sm flex items-center gap-2"
        >
          <span>Available Frameworks</span>
          <span className="text-xs bg-blue-500 px-2 py-0.5 rounded-full">
            {availableCount}
          </span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        
        {/* Header Section */}
        <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center shadow-lg shadow-purple-200">
            <Upload className="text-white" size={24} />
            </div>
            <div>
            <h2 className="text-xl font-bold text-gray-800">Upload Framework Folder</h2>
            <p className="text-sm text-gray-500">Select framework and upload folder containing documents</p>
            </div>
        </div>

        {/* Framework Selector */}
        <div className="mb-6">
          <FrameworkSelector 
            selectedFramework={selectedFramework}
            onFrameworkChange={setSelectedFramework}
            disabled={uploading}
          />
        </div>

        {/* Folder Upload Zone */}
        <FolderUploadZone 
          selectedFolder={selectedFolder}
          onFolderSelect={handleFolderSelect}
          onClear={handleClearFolder}
          isDragging={isDragging}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          disabled={uploading}
          inputRef={folderInputRef}
        />

        {/* Upload Button */}
          <div className="mt-6 flex gap-3">
            <button 
              onClick={handleUpload}
            disabled={!isFormValid || uploading}
              className="flex-1 px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-all shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                <Upload size={20} />
                  Upload Framework
                </>
              )}
            </button>
            <button 
              onClick={() => {
              setSelectedFramework('');
              handleClearFolder();
              }}
            disabled={uploading || (!selectedFramework && !selectedFolder)}
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
            Reset
            </button>
          </div>

        {/* Status Messages */}
        {uploadStatus && (
          <div className="mt-6">
            <UploadStatusMessage status={uploadStatus} message={message} />
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4">
          <div className="flex gap-3">
            <div className="text-blue-600 mt-0.5">ℹ️</div>
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Upload Guidelines:</p>
              <ul className="space-y-1 text-blue-700">
                <li>• Select a framework from the dropdown before uploading</li>
                <li>• Upload a folder containing all framework documents</li>
                <li>• Maximum folder size: 50 MB</li>
              </ul>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default AddFramework;