import React, { useState } from 'react';
import { X, Filter } from 'lucide-react';

const SectionModal = ({ section, onClose }) => {
  const [filter, setFilter] = useState('all'); // all, ai-assisted, unfilled, mandatory
  const [editableFields, setEditableFields] = useState({});

  if (!section) return null;

  // Calculate mandatory fields count
  const mandatoryFieldsCount = section.fields.filter(field => field.mandatory === true).length;

  // Filter fields based on selected filter
  const filteredFields = section.fields.filter(field => {
    if (filter === 'all') return true;
    if (filter === 'ai-assisted') return field.tag === 'AI-generated';
    if (filter === 'unfilled') return field.tag === 'NA';
    if (filter === 'mandatory') return field.mandatory === true;
    return true;
  });

  const handleFieldChange = (fieldName, value) => {
    setEditableFields(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const getFieldValue = (field) => {
    return editableFields[field.fieldName] !== undefined
      ? editableFields[field.fieldName]
      : field.answer;
  };

  const isFieldEditable = (field) => {
    // Allow editing for AI-generated, NA, and verified (empty tag) fields
    return field.tag === 'AI-generated' || field.tag === 'NA' || field.tag === '';
  };

  const getFieldBorderColor = (field) => {
    if (field.tag === 'NA') return 'border-red-300 bg-red-50';
    if (field.tag === 'AI-generated') return 'border-yellow-300 bg-yellow-50';
    return 'border-gray-200 bg-gray-50';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{section.sectionName}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {section.statistics.completedFields} of {section.statistics.totalFields} fields completed ({section.statistics.completionPercentage}%)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-gray-600" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <Filter size={18} className="text-gray-600" />
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'all'
                  ? 'bg-[#2e7d32] text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
              >
                All ({section.statistics.totalFields})
              </button>
              <button
                onClick={() => setFilter('ai-assisted')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'ai-assisted'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
              >
                AI-Assisted ({section.statistics.aiGeneratedCount})
              </button>
              <button
                onClick={() => setFilter('unfilled')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'unfilled'
                  ? 'bg-red-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
              >
                Unfilled ({section.statistics.naCount})
              </button>
              <button
                onClick={() => setFilter('mandatory')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'mandatory'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
              >
                Mandatory Only ({mandatoryFieldsCount})
              </button>
            </div>
          </div>
        </div>

        {/* Fields List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {filteredFields.map((field, index) => (
              <div key={index} className={`border rounded-lg p-4 ${getFieldBorderColor(field)}`}>
                <div className="flex items-start justify-between gap-4 mb-2">
                  <label className="font-semibold text-gray-800 flex-1">
                    {field.fieldName.replace(/_/g, ' ')}
                  </label>
                  <div className="flex items-center gap-2">
                    {field.tag === 'AI-generated' && (
                      <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded-full font-bold">
                        AI-Generated ({field.confidence}%)
                      </span>
                    )}
                    {field.tag === 'NA' && (
                      <span className="text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded-full font-bold">
                        Not Available
                      </span>
                    )}
                    {field.tag === '' && (
                      <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full font-bold">
                        Verified ({field.confidence}%)
                      </span>
                    )}
                  </div>
                </div>

                {isFieldEditable(field) ? (
                  <textarea
                    value={getFieldValue(field)}
                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2e7d32] focus:border-transparent focus:outline-none text-gray-700 min-h-[60px]"
                    placeholder="Enter value..."
                  />
                ) : (
                  <div className="w-full p-3 bg-white border border-gray-300 rounded-lg text-gray-700">
                    {field.answer}
                  </div>
                )}
              </div>
            ))}

            {filteredFields.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No fields match the selected filter
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-gray-800">Legend:</span>
            <span className="ml-2 text-green-700">●  Verified</span>
            <span className="ml-2 text-yellow-700">● AI-Generated</span>
            <span className="ml-2 text-red-700">● Not Available</span>
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#2e7d32] text-white rounded-lg font-medium hover:bg-[#1b5e20] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SectionModal;

