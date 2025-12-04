import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

const FrameworkStats = ({ total, uploaded }) => {
  const notUploaded = total - uploaded;
  const uploadedPercentage = ((uploaded / total) * 100).toFixed(0);

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      {/* Total Frameworks */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="text-blue-600 text-sm font-medium mb-1">Total Frameworks</div>
        <div className="text-2xl font-bold text-blue-800">{total}</div>
      </div>

      {/* Uploaded */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-green-600 text-sm font-medium mb-1">
          <CheckCircle size={16} />
          <span>Uploaded</span>
        </div>
        <div className="text-2xl font-bold text-green-800">{uploaded}</div>
      </div>

      {/* Not Uploaded */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-gray-600 text-sm font-medium mb-1">
          <XCircle size={16} />
          <span>Pending</span>
        </div>
        <div className="text-2xl font-bold text-gray-800">{notUploaded}</div>
      </div>
    </div>
  );
};

export default FrameworkStats;

