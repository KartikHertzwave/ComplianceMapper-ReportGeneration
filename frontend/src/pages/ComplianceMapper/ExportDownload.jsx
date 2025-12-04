import React, { useState } from 'react';
import { FileText, FileSpreadsheet, FileCode, Mail, Cloud, CheckCircle2, X, ChevronDown, Check } from 'lucide-react';

// Inline Custom Select for this page
const CustomSelect = ({ options }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState(options[0]);
  
    return (
      <div className="relative w-full">
        {/* Trigger */}
        <div 
            onClick={() => setIsOpen(!isOpen)}
            className={`w-full p-2.5 pr-3 flex justify-between items-center border rounded-lg bg-white cursor-pointer transition-all duration-200 pl-10 ${
                isOpen ? 'border-[#2e7d32] ring-2 ring-green-100' : 'border-gray-300 hover:border-gray-400'
            }`}
        >
            <span className="text-sm text-gray-700 truncate">{selected}</span>
            <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#2e7d32]' : ''}`} />
        </div>
  
        {/* Backdrop */}
        {isOpen && <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>}
  
        {/* Menu */}
        {isOpen && (
            <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-gray-100 rounded-lg shadow-xl animate-in fade-in zoom-in-95 duration-150">
                <div className="p-1">
                    {options.map((opt, idx) => (
                        <div 
                            key={idx}
                            onClick={() => {
                                setSelected(opt);
                                setIsOpen(false);
                            }}
                            className={`px-3 py-2 rounded-md cursor-pointer text-sm flex justify-between items-center transition-colors mb-0.5 ${
                                selected === opt 
                                    ? 'bg-green-50 text-[#2e7d32] font-medium' 
                                    : 'text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <span className="truncate">{opt}</span>
                            {selected === opt && <Check size={14} className="text-[#2e7d32]" />}
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    );
  };

const ExportDownload = ({ onBack }) => {
  const [generating, setGenerating] = useState(false);
  const [complete, setComplete] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
        setGenerating(false);
        setComplete(true);
    }, 2000);
  };

  return (
    <div className="space-y-6 relative animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Success Modal Overlay */}
      {complete && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-xl animate-in fade-in duration-300">
            <div className="bg-white p-8 rounded-xl shadow-2xl border border-green-100 max-w-md text-center relative animate-in zoom-in-95 duration-300">
                
                {/* Close Button */}
                <button 
                    onClick={() => setComplete(false)}
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
                >
                    <X size={20} />
                </button>

                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText size={32} className="text-[#2e7d32]" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Report Generated!</h3>
                <p className="text-gray-500 mb-6">Your BRSR 2024 Compliance Report has been successfully generated and sent to kamesh@acme-corp.com.</p>
                
                <button onClick={() => window.location.reload()} className="bg-[#2e7d32] text-white px-6 py-2 rounded-lg font-medium w-full hover:bg-[#1b5e20] transition-colors cursor-pointer shadow-md">
                    Back to Dashboard
                </button>
            </div>
        </div>
      )}

      {/* Loading Modal Overlay */}
      {generating && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-xl">
             <div className="bg-white p-6 rounded-lg shadow-xl border border-gray-200 flex items-center gap-4 animate-pulse">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2e7d32]"></div>
                <span className="text-gray-700 font-medium">Generating reports... This will take 3-5 seconds.</span>
             </div>
        </div>
      )}

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 min-h-[500px]">
        <div className="border-b pb-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-1">Export & Download</h2>
            <p className="text-gray-500">Generate and download your report</p>
        </div>
        
        {/* Report Summary */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8 grid grid-cols-2 gap-8 border border-gray-100">
            <div>
                <h4 className="text-sm font-bold text-gray-500 uppercase mb-3">Report Ready for Export</h4>
                <p className="text-sm text-gray-600">Your BRSR 2024 report has been validated and is ready for generation in your selected formats.</p>
            </div>
            <div className="space-y-2 text-sm">
                 <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-600">Framework:</span>
                    <span className="font-medium text-gray-800">SEBI BRSR & BRSR Core 2024</span>
                 </div>
                 <div className="flex justify-between border-b border-gray-200 pb-2 pt-1">
                    <span className="text-gray-600">Mandatory Indicators:</span>
                    <span className="font-medium text-[#2e7d32]">27/27 Complete (100%)</span>
                 </div>
                 <div className="flex justify-between pt-1">
                    <span className="text-gray-600">Data Quality Score:</span>
                    <span className="font-medium text-[#2e7d32]">Grade A (96%)</span>
                 </div>
            </div>
        </div>

        {/* Formats */}
        <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Select Export Formats</h3>
            <div className="space-y-3">
                <label className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-all group shadow-sm hover:shadow-md bg-white">
                    <input type="checkbox" defaultChecked className="w-5 h-5 text-[#2e7d32] rounded focus:ring-[#2e7d32] cursor-pointer accent-[#2e7d32]" />
                    <FileText className="text-red-500 group-hover:scale-110 transition-transform" size={24} />
                    <div>
                        <div className="font-bold text-gray-800">PDF Report (Publication-ready)</div>
                        <div className="text-xs text-gray-500 mt-0.5">Standard PDF format optimized for printing and distribution</div>
                    </div>
                </label>
                <label className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-all group shadow-sm hover:shadow-md bg-white">
                    <input type="checkbox" defaultChecked className="w-5 h-5 text-[#2e7d32] rounded focus:ring-[#2e7d32] cursor-pointer accent-[#2e7d32]" />
                    <FileSpreadsheet className="text-green-600 group-hover:scale-110 transition-transform" size={24} />
                    <div>
                        <div className="font-bold text-gray-800">Excel Workbook (Editable data)</div>
                        <div className="text-xs text-gray-500 mt-0.5">Contains all raw data and calculation sheets</div>
                    </div>
                </label>
                <label className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer opacity-70 group bg-gray-50/50">
                    <input type="checkbox" className="w-5 h-5 text-[#2e7d32] rounded focus:ring-[#2e7d32] cursor-pointer accent-[#2e7d32]" />
                    <FileCode className="text-blue-500 group-hover:scale-110 transition-transform" size={24} />
                    <div>
                        <div className="font-bold text-gray-800">XBRL / JSON (Machine-readable)</div>
                        <div className="text-xs text-gray-500 mt-0.5">Format for digital reporting platforms</div>
                    </div>
                </label>
            </div>
        </div>

        {/* Delivery */}
        <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Delivery Options</h3>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Email Report To</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input type="text" defaultValue="kamesh@acme-corp.com, sustainability@acme-corp.com" className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2e7d32] focus:outline-none text-sm shadow-sm" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Cloud Storage Location</label>
                    <div className="relative">
                        <Cloud className="absolute left-3 top-3 text-gray-400 z-10 pointer-events-none" size={18} />
                        <CustomSelect 
                            options={["Hertzwave Secure Vault", "OneDrive - Corporate", "Google Drive"]}
                        />
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="flex justify-between pt-6 pb-8">
            <button onClick={onBack} className="border border-gray-300 bg-white text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors cursor-pointer shadow-sm">
                ← Back
            </button>
            <button onClick={handleGenerate} className="bg-[#2e7d32] text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:bg-[#1b5e20] transition-colors cursor-pointer flex items-center gap-2 transform hover:-translate-y-0.5">
                <CheckCircle2 size={18}/> Generate Report
            </button>
      </div>
    </div>
  );
};

export default ExportDownload;

