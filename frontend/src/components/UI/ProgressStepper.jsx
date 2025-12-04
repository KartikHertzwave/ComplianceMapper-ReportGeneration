import React from 'react';
import { Check } from 'lucide-react';

const steps = [
  "Select Framework",
  "Configure & Fill Data",
  "Review & Validate",
  "Preview Report",
  "Export & Download"
];

const ProgressStepper = ({ currentStep }) => {
  return (
    <div className="w-full flex justify-center items-center mb-10">
      <div className="flex items-center w-full max-w-5xl relative">
        {/* Line Background */}
        <div className="absolute top-5 left-0 w-full h-1 bg-gray-200 -z-10"></div>
        
        {steps.map((step, index) => {
            const stepNum = index + 1;
            const isCompleted = stepNum < currentStep;
            const isActive = stepNum === currentStep;
            
            return (
                <div key={index} className="flex-1 flex flex-col items-center z-0">
                    <div 
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 shadow-sm
                        ${isCompleted 
                            ? 'bg-[#2e7d32] text-white border-2 border-[#2e7d32]' 
                            : isActive 
                                ? 'bg-[#2e7d32] text-white shadow-lg ring-4 ring-green-100 border-2 border-[#2e7d32]' 
                                : 'bg-white border-2 border-gray-300 text-gray-500'
                        }`}
                    >
                        {isCompleted ? <Check size={20} strokeWidth={3} /> : stepNum}
                    </div>
                    <span className={`mt-3 text-xs font-bold tracking-wide uppercase transition-colors duration-300 ${isActive ? 'text-[#2e7d32]' : 'text-gray-400'}`}>
                        {step}
                    </span>
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default ProgressStepper;

