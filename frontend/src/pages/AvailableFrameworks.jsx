import React, { useState, useEffect } from 'react';
import { ArrowLeft, Library, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FRAMEWORK_OPTIONS } from '../components/Framework/FrameworkSelector';
import FrameworkList from '../components/Framework/FrameworkList';
import FrameworkStats from '../components/Framework/FrameworkStats';
import UploadStatusMessage from '../components/Framework/UploadStatusMessage';
import { getAvailableFrameworks, deleteFramework as deleteFrameworkAPI } from '../api';

const AvailableFrameworks = () => {
  const navigate = useNavigate();
  
  const [uploadedFrameworks, setUploadedFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState(null);
  const [deleteMessage, setDeleteMessage] = useState('');

  // Fetch available frameworks on mount
  useEffect(() => {
    fetchFrameworks();
  }, []);

  const fetchFrameworks = async () => {
    try {
      setLoading(true);
      const response = await getAvailableFrameworks();
      
      if (response.success) {
        // framework_name in database is now the framework ID
        const uploadedIds = response.data.map(fw => fw.framework_name);
        setUploadedFrameworks(uploadedIds);
      }
    } catch (error) {
      console.error('Error fetching frameworks:', error);
      setDeleteStatus('error');
      setDeleteMessage('Failed to load frameworks');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete framework
  const handleDelete = async (frameworkId) => {
    const framework = FRAMEWORK_OPTIONS.find(f => f.id === frameworkId);
    
    if (!framework) {
      setDeleteStatus('error');
      setDeleteMessage('Invalid framework selected');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${framework.name}"?\n\nThis will permanently delete all PDFs from Cloudinary.`)) {
      return;
    }

    setIsDeleting(true);
    setDeleteStatus(null);
    setDeleteMessage('');

    try {
      // Call delete API with framework ID
      const response = await deleteFrameworkAPI(frameworkId);

      if (response.success) {
        setDeleteStatus('success');
        setDeleteMessage(response.message || `${frameworkName} deleted successfully`);
        
        // Refresh frameworks list
        await fetchFrameworks();
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setDeleteStatus(null);
          setDeleteMessage('');
        }, 3000);
      } else {
        setDeleteStatus('error');
        setDeleteMessage(response.message || 'Failed to delete framework');
      }
      
    } catch (error) {
      console.error('Delete error:', error);
      setDeleteStatus('error');
      setDeleteMessage(error.response?.data?.message || 'Failed to delete framework. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBack = () => {
    navigate('/add-framework');
  };

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={handleBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Available Frameworks</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        
        {/* Header Section */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-200">
            <Library className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Framework Library</h2>
            <p className="text-sm text-gray-500">
              View and manage uploaded frameworks
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <FrameworkStats 
          total={FRAMEWORK_OPTIONS.length}
          uploaded={uploadedFrameworks.length}
        />

        {/* Status Messages */}
        {deleteStatus && (
          <div className="mb-6">
            <UploadStatusMessage status={deleteStatus} message={deleteMessage} />
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="mb-6 bg-gray-50 border border-gray-200 rounded-lg p-8 flex items-center justify-center gap-3">
            <Loader2 size={24} className="animate-spin text-gray-600" />
            <span className="text-gray-700 font-medium">Loading frameworks...</span>
          </div>
        ) : (
          <>
            {/* Loading Overlay */}
            {isDeleting && (
              <div className="mb-6 bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center gap-3">
                <Loader2 size={20} className="animate-spin text-gray-600" />
                <span className="text-gray-700 font-medium">Deleting framework...</span>
              </div>
            )}

            {/* Framework List */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                All Frameworks ({FRAMEWORK_OPTIONS.length})
              </h3>
              <FrameworkList 
                frameworks={FRAMEWORK_OPTIONS}
                uploadedFrameworks={uploadedFrameworks}
                onDelete={handleDelete}
                isDeleting={isDeleting}
              />
            </div>
          </>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex gap-3">
            <div className="text-amber-600 mt-0.5">⚠️</div>
            <div className="text-sm text-amber-800">
              <p className="font-semibold mb-1">Note:</p>
              <p className="text-amber-700">
                Deleting a framework will permanently remove all associated files and data. 
                This action cannot be undone. Make sure you have backups before deleting.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AvailableFrameworks;

