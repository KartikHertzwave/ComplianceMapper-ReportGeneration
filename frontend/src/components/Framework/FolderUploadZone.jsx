import React from 'react';
import { FolderOpen, Upload, X } from 'lucide-react';

const FolderUploadZone = ({ 
  selectedFolder, 
  onFolderSelect, 
  onClear, 
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  disabled,
  inputRef
}) => {
  const folderInputRef = inputRef || React.useRef(null);

  const handleBrowseClick = () => {
    if (!disabled) {
      folderInputRef.current?.click();
    }
  };

  const handleFolderChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onFolderSelect(files);
    }
    // Don't reset here - let parent handle it
  };

  const getTotalSize = (files) => {
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    return (totalBytes / (1024 * 1024)).toFixed(2); // Convert to MB
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        Upload Framework Folder
        <span className="text-red-500 ml-1">*</span>
      </label>
      
      {/* Drop Zone */}
      <div 
        className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center transition-all ${
          disabled 
            ? 'bg-gray-100 border-gray-200 cursor-not-allowed' 
            : isDragging 
            ? 'border-purple-500 bg-purple-50 cursor-pointer' 
            : selectedFolder 
            ? 'border-green-400 bg-green-50/50 cursor-pointer' 
            : 'border-gray-300 bg-gray-50/50 hover:bg-gray-50 hover:border-purple-400 cursor-pointer group'
        }`}
        onDragOver={disabled ? undefined : onDragOver}
        onDragLeave={disabled ? undefined : onDragLeave}
        onDrop={disabled ? undefined : onDrop}
        onClick={handleBrowseClick}
      >
        {selectedFolder ? (
          <>
            <div className="w-16 h-16 mb-4 text-green-500">
              <FolderOpen size={64} strokeWidth={1} />
            </div>
            <p className="text-gray-700 font-medium text-lg">
              {selectedFolder.length} file{selectedFolder.length > 1 ? 's' : ''} selected
            </p>
            <p className="text-gray-500 text-sm mt-1">
              Total size: {getTotalSize(selectedFolder)} MB
            </p>
            <p className="text-gray-600 text-xs mt-2">
              Click to change folder
            </p>
          </>
        ) : (
          <>
            <div className={`w-16 h-16 mb-4 transition-colors ${
              isDragging ? 'text-purple-500' : 'text-gray-300 group-hover:text-purple-400'
            }`}>
              <FolderOpen size={64} strokeWidth={1} />
            </div>
            <p className="text-gray-600 font-medium text-lg">
              Drag and drop folder here or <span className="text-purple-600 underline underline-offset-2">Browse</span>
            </p>
            <p className="text-gray-400 text-sm mt-2">
              Select a folder containing framework documents
            </p>
          </>
        )}
      </div>

      {/* Hidden Folder Input */}
      <input 
        ref={folderInputRef}
        type="file" 
        webkitdirectory=""
        directory=""
        multiple
        onChange={handleFolderChange}
        className="hidden"
        disabled={disabled}
      />

      {/* File List */}
      {selectedFolder && selectedFolder.length > 0 && (
        <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-48 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-700">
              Files in folder ({selectedFolder.length})
            </h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              disabled={disabled}
              className="text-red-500 hover:text-red-700 transition-colors text-xs font-medium flex items-center gap-1"
            >
              <X size={14} />
              Clear
            </button>
          </div>
          <div className="space-y-1">
            {selectedFolder.slice(0, 10).map((file, index) => (
              <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <span className="truncate flex-1">{file.webkitRelativePath || file.name}</span>
                <span className="text-gray-400">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ))}
            {selectedFolder.length > 10 && (
              <p className="text-xs text-gray-500 mt-2 italic">
                + {selectedFolder.length - 10} more files...
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FolderUploadZone;

