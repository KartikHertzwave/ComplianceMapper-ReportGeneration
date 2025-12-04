import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronDown, Check, Loader2, AlertCircle } from 'lucide-react';
import { getFrameworkDetails } from '../../api';

// Custom Dropdown Component
const CustomSelect = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(opt => opt.id === value);

  return (
    <div className="relative w-full">
      {/* Trigger */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3.5 flex justify-between items-center border rounded-xl bg-white cursor-pointer transition-all duration-200 ${
            isOpen ? 'border-[#2e7d32] ring-4 ring-green-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <span className="text-gray-700 font-medium truncate pr-4">
            {selectedOption ? selectedOption.name : "Select Option"}
        </span>
        <ChevronDown size={20} className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#2e7d32]' : ''}`} />
      </div>

      {/* Invisible Backdrop to handle click outside */}
      {isOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-20 top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl max-h-64 overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="p-1.5">
                {options.map((opt) => (
                    <div 
                        key={opt.id}
                        onClick={() => {
                            onChange(opt.id);
                            setIsOpen(false);
                        }}
                        className={`px-4 py-3 rounded-lg cursor-pointer flex justify-between items-center transition-colors mb-1 last:mb-0 ${
                            value === opt.id 
                                ? 'bg-green-50 text-[#2e7d32] font-semibold' 
                                : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                        <span className="truncate">{opt.name}</span>
                        {value === opt.id && <Check size={18} className="text-[#2e7d32]" />}
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

const frameworkOptions = [
  { id: 'issb-s2', name: 'ISSB S2 Climate-Related Disclosures' },
  { id: 'eu-csrd-esrs', name: 'EU CSRD / ESRS E1 (Climate)' },
  { id: 'sebi-brsr', name: 'India SEBI BRSR & BRSR Core' },
  { id: 'cdp-2025', name: 'CDP Climate Change Questionnaire 2025' },
  { id: 'uk-secr', name: 'UK SECR (Streamlined Energy & Carbon Reporting)' },
  { id: 'hkex', name: 'Hong Kong HKEX Climate Requirements' },
  { id: 'greenco', name: 'GREENCO (CII Green Company Rating)' },
  { id: 'gresb', name: 'GRESB (Real Estate / Infrastructure)' }
];

const frameworkStaticDetails = {
  'issb-s2': {
    logo: <span className="text-2xl font-bold text-blue-600">ISSB</span>,
    title: 'ISSB S2 Climate-Related Disclosures',
    type: 'Voluntary',
    jurisdiction: 'Global'
  },
  'eu-csrd-esrs': {
    logo: <span className="text-2xl font-bold text-blue-600">EU</span>,
    title: 'EU CSRD / ESRS E1 (Climate)',
    type: 'Mandatory',
    jurisdiction: 'European Union'
  },
  'sebi-brsr': {
    logo: <span className="text-2xl font-bold text-[#2e7d32]">SEBI</span>,
    title: 'India SEBI BRSR & BRSR Core',
    type: 'Mandatory',
    jurisdiction: 'India (SEBI Listed Companies)'
  },
  'cdp-2025': {
    logo: <span className="text-2xl font-bold text-purple-600">CDP</span>,
    title: 'CDP Climate Change Questionnaire 2025',
    type: 'Voluntary',
    jurisdiction: 'Global'
  },
  'uk-secr': {
    logo: <span className="text-2xl font-bold text-red-600">UK</span>,
    title: 'UK SECR (Streamlined Energy & Carbon Reporting)',
    type: 'Mandatory',
    jurisdiction: 'United Kingdom'
  },
  'hkex': {
    logo: <span className="text-2xl font-bold text-orange-600">HKEX</span>,
    title: 'Hong Kong HKEX Climate Requirements',
    type: 'Mandatory',
    jurisdiction: 'Hong Kong'
  },
  'greenco': {
    logo: <span className="text-2xl font-bold text-green-600">CII</span>,
    title: 'GREENCO (CII Green Company Rating)',
    type: 'Voluntary',
    jurisdiction: 'India'
  },
  'gresb': {
    logo: <span className="text-2xl font-bold text-teal-600">GRESB</span>,
    title: 'GRESB (Real Estate / Infrastructure)',
    type: 'Voluntary',
    jurisdiction: 'Global'
  }
};

const SelectFramework = ({ onNext, setFrameworkData }) => {
  const [selectedId, setSelectedId] = useState(null);
  const [frameworkDetails, setFrameworkDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedId) {
      fetchFrameworkDetails(selectedId);
    } else {
      setFrameworkDetails(null);
      setError(null);
    }
  }, [selectedId]);

  const fetchFrameworkDetails = async (frameworkId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getFrameworkDetails(frameworkId);
      setFrameworkDetails(data);
      
      // Get the full framework name from frameworkOptions
      const selectedFrameworkInfo = frameworkOptions.find(f => f.id === frameworkId);
      
      // Pass data to parent component for ReviewValidate step with enhanced info
      if (setFrameworkData) {
        setFrameworkData({
          ...data,
          frameworkName: selectedFrameworkInfo?.name || data.framework,
          frameworkId: frameworkId
        });
      }
    } catch (err) {
      console.error('Error fetching framework details:', err);
      setError(err.response?.data?.message || 'Framework not found');
      setFrameworkDetails(null);
      if (setFrameworkData) {
        setFrameworkData(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (frameworkDetails && !error) {
      onNext();
    }
  };

  const currentFrameworkStatic = selectedId ? frameworkStaticDetails[selectedId] : null;

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Select Framework</h2>
      <p className="text-gray-500 mb-8">Choose your reporting framework to begin</p>

      <div className="mb-8 max-w-2xl">
        <label className="block text-sm font-bold text-gray-700 mb-2">Select Reporting Framework</label>
        <CustomSelect 
            options={frameworkOptions}
            value={selectedId}
            onChange={setSelectedId}
        />
      </div>

      {/* Dynamic Details Card - Only show when something is selected */}
      {selectedId && (
        <>
          {loading && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-8 shadow-sm flex items-center justify-center">
              <Loader2 className="animate-spin text-[#2e7d32] mr-2" size={24} />
              <span className="text-gray-600">Loading framework details...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8 shadow-sm">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-red-600 mt-1" size={24} />
                <div>
                  <h3 className="text-lg font-bold text-red-800 mb-1">Framework Not Available</h3>
                  <p className="text-red-600">{error}</p>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && frameworkDetails && currentFrameworkStatic && (
            <div className="bg-green-50 border border-green-100 rounded-xl p-6 mb-8 shadow-sm">
              <div className="flex items-start gap-6">
                <div className="bg-white w-20 h-20 rounded-full shadow-sm flex items-center justify-center border border-gray-100 shrink-0">
                  {currentFrameworkStatic.logo}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-3">{currentFrameworkStatic.title}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3 text-sm text-gray-600">
                        <p className="flex items-center gap-2">
                          <span className="font-semibold min-w-[120px]">Framework Type:</span> 
                          <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase tracking-wide ${currentFrameworkStatic.type === 'Mandatory' ? 'bg-green-200 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                            {currentFrameworkStatic.type}
                          </span>
                        </p>
                        <p className="flex items-center gap-2">
                          <span className="font-semibold min-w-[100px]">Jurisdiction:</span> 
                          <span>{currentFrameworkStatic.jurisdiction}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <span className="font-semibold min-w-[120px]">Total Indicators:</span> 
                          <span className="font-bold text-gray-800">{frameworkDetails.totalIndicators}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <span className="font-semibold min-w-[100px]">Mandatory:</span> 
                          <span className="text-orange-600 font-bold">{frameworkDetails.totalMandatoryIndicators}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <div className="flex justify-end mt-12">
        <button 
            onClick={handleNext} 
            disabled={!selectedId || loading || error || !frameworkDetails}
            className={`px-8 py-3 rounded-lg font-semibold shadow-md transition-all transform flex items-center gap-2 ${
              selectedId && !loading && !error && frameworkDetails
                ? 'bg-[#2e7d32] text-white hover:bg-[#1b5e20] hover:-translate-y-0.5 cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
        >
            Continue to Configuration →
        </button>
      </div>
    </div>
  );
};

export default SelectFramework;

