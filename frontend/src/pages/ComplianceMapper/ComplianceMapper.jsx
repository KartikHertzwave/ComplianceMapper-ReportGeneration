import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProgressStepper from '../../components/UI/ProgressStepper';
import SelectFramework from './SelectFramework';
import ConfigureData from './ConfigureData';
import ReviewValidate from './ReviewValidate';
import PreviewReport from './PreviewReport';
import ExportDownload from './ExportDownload';

const ComplianceMapper = () => {
  const { stepId } = useParams();
  const navigate = useNavigate();
  const [frameworkData, setFrameworkData] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  
  // Ensure step is a number, default to 1
  const currentStep = parseInt(stepId) || 1;

  // Navigation Handlers
  const nextStep = () => {
    if (currentStep < 5) {
      navigate(`/step/${currentStep + 1}`);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      navigate(`/step/${currentStep - 1}`);
      window.scrollTo(0, 0);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <ProgressStepper currentStep={currentStep} />
      
      <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {currentStep === 1 && <SelectFramework onNext={nextStep} setFrameworkData={setFrameworkData} />}
        {currentStep === 2 && <ConfigureData onNext={nextStep} onBack={prevStep} frameworkData={frameworkData} setPreviewData={setPreviewData} />}
        {currentStep === 3 && <ReviewValidate onNext={nextStep} onBack={prevStep} frameworkData={frameworkData} previewData={previewData} />}
        {currentStep === 4 && <PreviewReport onNext={nextStep} onBack={prevStep} />}
        {currentStep === 5 && <ExportDownload onBack={prevStep} />}
      </div>
    </div>
  );
};

export default ComplianceMapper;
