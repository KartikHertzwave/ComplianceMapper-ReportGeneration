import React from 'react';
import { ChevronDown } from 'lucide-react';

const FRAMEWORK_OPTIONS = [
  { id: 'issb-s2', name: 'ISSB S2 Climate-Related Disclosures' },
  { id: 'eu-csrd-esrs', name: 'EU CSRD / ESRS E1 (Climate)' },
  { id: 'sebi-brsr', name: 'India SEBI BRSR & BRSR Core' },
  { id: 'cdp-2025', name: 'CDP Climate Change Questionnaire 2025' },
  { id: 'uk-secr', name: 'UK SECR (Streamlined Energy & Carbon Reporting)' },
  { id: 'hkex', name: 'Hong Kong HKEX Climate Requirements' },
  { id: 'greenco', name: 'GREENCO (CII Green Company Rating)' },
  { id: 'gresb', name: 'GRESB (Real Estate / Infrastructure)' }
];

const FrameworkSelector = ({ selectedFramework, onFrameworkChange, disabled }) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-700">
        Select Framework
        <span className="text-red-500 ml-1">*</span>
      </label>
      <div className="relative">
        <select
          value={selectedFramework}
          onChange={(e) => onFrameworkChange(e.target.value)}
          disabled={disabled}
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 font-medium"
        >
          <option value="">Choose a framework...</option>
          {FRAMEWORK_OPTIONS.map((framework) => (
            <option key={framework.id} value={framework.id}>
              {framework.name}
            </option>
          ))}
        </select>
        <ChevronDown 
          className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" 
          size={20} 
        />
      </div>
      {selectedFramework && (
        <p className="text-xs text-gray-500 mt-2">
          Selected: {FRAMEWORK_OPTIONS.find(f => f.id === selectedFramework)?.name}
        </p>
      )}
    </div>
  );
};

export default FrameworkSelector;
export { FRAMEWORK_OPTIONS };

