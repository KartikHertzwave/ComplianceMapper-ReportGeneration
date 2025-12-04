import React from 'react';
import { CheckCircle2, Trash2, XCircle } from 'lucide-react';

const FrameworkList = ({ frameworks, uploadedFrameworks, onDelete, isDeleting }) => {
  return (
    <div className="space-y-3">
      {frameworks.map((framework) => {
        const isUploaded = uploadedFrameworks.includes(framework.id);
        
        return (
          <div
            key={framework.id}
            className={`border rounded-lg p-4 transition-all ${
              isUploaded 
                ? 'bg-green-50 border-green-200' 
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              {/* Framework Info */}
              <div className="flex items-center gap-3 flex-1">
                <div className={`flex-shrink-0 ${
                  isUploaded ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {isUploaded ? (
                    <CheckCircle2 size={24} />
                  ) : (
                    <XCircle size={24} />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className={`font-semibold ${
                    isUploaded ? 'text-gray-800' : 'text-gray-600'
                  }`}>
                    {framework.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isUploaded ? 'Available' : 'Not uploaded'}
                  </p>
                </div>
              </div>

              {/* Delete Button (only for uploaded frameworks) */}
              {isUploaded && (
                <button
                  onClick={() => onDelete(framework.id)}
                  disabled={isDeleting}
                  className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all border border-red-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FrameworkList;

