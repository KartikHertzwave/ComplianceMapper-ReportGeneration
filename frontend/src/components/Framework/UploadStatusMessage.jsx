import React from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const UploadStatusMessage = ({ status, message }) => {
  if (!status) return null;

  const statusConfig = {
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      descColor: 'text-green-700',
      icon: CheckCircle,
      iconColor: 'text-green-600',
      title: 'Success!'
    },
    error: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      descColor: 'text-red-700',
      icon: XCircle,
      iconColor: 'text-red-600',
      title: 'Error'
    },
    warning: {
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      descColor: 'text-yellow-700',
      icon: AlertCircle,
      iconColor: 'text-yellow-600',
      title: 'Warning'
    }
  };

  const config = statusConfig[status] || statusConfig.error;
  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-lg flex items-start gap-3 ${config.bgColor} border ${config.borderColor}`}>
      <Icon className={`${config.iconColor} flex-shrink-0 mt-0.5`} size={20} />
      <div className="flex-1">
        <p className={`font-medium ${config.textColor}`}>
          {config.title}
        </p>
        <p className={`text-sm mt-1 ${config.descColor}`}>
          {message}
        </p>
      </div>
    </div>
  );
};

export default UploadStatusMessage;

