import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import SectionModal from '../../components/ComplianceMapper/SectionModal';

const ReviewValidate = ({ onNext, onBack, frameworkData, previewData }) => {
  const [selectedSection, setSelectedSection] = useState(null);

  // If no preview data, show message
  if (!previewData || !previewData.sections) {
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-800 mb-1">Review & Validate</h2>
          <p className="text-sm text-gray-500 mb-6">Verify completeness and data quality</p>

          <div className="text-center py-12 text-gray-500">
            <AlertCircle size={48} className="mx-auto mb-3 text-gray-400" />
            <p>No preview data available. Please complete the configuration step first.</p>
          </div>
        </div>

        <div className="flex justify-between pt-6">
          <button onClick={onBack} className="border border-gray-300 bg-white text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors cursor-pointer">
            ← Back
          </button>
        </div>
      </div>
    );
  }

  // Calculate overall statistics
  const totalFields = previewData.sections.reduce((sum, s) => sum + s.statistics.totalFields, 0);
  const completedFields = previewData.sections.reduce((sum, s) => sum + s.statistics.completedFields, 0);
  const verifiedFields = previewData.sections.reduce((sum, s) => sum + s.statistics.verifiedFields, 0);
  const naCount = previewData.sections.reduce((sum, s) => sum + s.statistics.naCount, 0);
  const completionPercentage = totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0;

  // Calculate mandatory fields
  const totalMandatoryFields = previewData.sections.reduce((sum, s) => {
    return sum + s.fields.filter(f => f.mandatory === true).length;
  }, 0);
  const completedMandatoryFields = previewData.sections.reduce((sum, s) => {
    return sum + s.fields.filter(f => f.mandatory === true && f.tag !== 'NA').length;
  }, 0);

  return (
    <>
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-800 mb-1">Review & Validate</h2>
          <p className="text-sm text-gray-500 mb-6">Verify completeness and data quality</p>

          {/* Overall Statistics */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="text-3xl font-bold text-gray-800">{completionPercentage}%</div>
              <div className="text-xs text-gray-500 mt-1">Overall Completion</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="text-3xl font-bold text-gray-800">
                {completedFields}<span className="text-gray-400 text-xl">/{totalFields}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">Total Complete</div>
            </div>
            <div className="text-center p-4 bg-blue-50 border border-blue-100 rounded-lg">
              <div className="text-3xl font-bold text-blue-700">
                {completedMandatoryFields}<span className="text-blue-400 text-xl">/{totalMandatoryFields}</span>
              </div>
              <div className="text-xs text-blue-600 mt-1">Mandatory Fields</div>
            </div>
            <div className="text-center p-4 bg-green-50 border border-green-100 rounded-lg">
              <div className="text-3xl font-bold text-green-700">{verifiedFields}</div>
              <div className="text-xs text-green-600 mt-1">Verified Fields</div>
            </div>
            <div className="text-center p-4 bg-orange-50 border border-orange-100 rounded-lg">
              <div className="text-3xl font-bold text-orange-600">{naCount}</div>
              <div className="text-xs text-orange-600 mt-1">Need Attention</div>
            </div>
          </div>

          {completionPercentage === 100 ? (
            <div className="bg-green-50 border border-green-200 p-3 rounded-lg flex items-center gap-3 text-sm text-green-800 mb-8">
              <CheckCircle2 size={18} />
              <span>All fields are complete. Framework ready for preview.</span>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg flex items-center gap-3 text-sm text-yellow-800 mb-8">
              <AlertCircle size={18} />
              <span>{naCount} field(s) need attention. Review unfilled fields before proceeding.</span>
            </div>
          )}

          {/* Section List */}
          <div className="space-y-3">
            {previewData.sections.map((section, index) => {
              const stats = section.statistics;

              return (
                <div
                  key={index}
                  onClick={() => setSelectedSection(section)}
                  className="border border-gray-200 rounded-lg p-4 bg-white hover:bg-gray-50 cursor-pointer transition-all hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-bold text-gray-800 mb-2">{section.sectionName}</div>
                      <div className="flex gap-2">
                        {stats.verifiedFields > 0 && (
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded font-bold">
                            {stats.verifiedFields} Verified
                          </span>
                        )}
                        {stats.aiGeneratedCount > 0 && (
                          <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded font-bold">
                            {stats.aiGeneratedCount} AI-Assisted
                          </span>
                        )}
                        {stats.naCount > 0 && (
                          <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded font-bold">
                            {stats.naCount} Unfilled
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold text-lg ${stats.completionPercentage === 100 ? 'text-green-600' : 'text-orange-600'}`}>
                        {stats.completedFields}/{stats.totalFields}
                        <span className="text-xs ml-2 bg-gray-100 px-2 py-0.5 rounded">{stats.completionPercentage}%</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Click to view details</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center text-sm">
            <div className="text-gray-600">
              <span className="font-bold text-gray-800">Company:</span> {previewData.company}
              <span className="ml-4 font-bold text-gray-800">Period:</span> {previewData.period.start} to {previewData.period.end}
            </div>
          </div>
        </div>

        <div className="flex justify-between pt-6">
          <button onClick={onBack} className="border border-gray-300 bg-white text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors cursor-pointer">
            ← Back
          </button>
          <button
            onClick={onNext}
            className="px-8 py-3 rounded-lg font-semibold shadow-md transition-colors bg-[#2e7d32] text-white hover:bg-[#1b5e20] cursor-pointer"
          >
            Continue to Preview →
          </button>
        </div>
      </div>

      {/* Section Modal */}
      {selectedSection && (
        <SectionModal
          section={selectedSection}
          onClose={() => setSelectedSection(null)}
        />
      )}
    </>
  );
};

export default ReviewValidate;
