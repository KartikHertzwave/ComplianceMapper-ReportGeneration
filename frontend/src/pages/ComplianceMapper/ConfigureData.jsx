import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { configureReport, generatePreview } from '../../api';

const ConfigureData = ({ onNext, onBack, frameworkData, setPreviewData }) => {
    const navigate = useNavigate();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [insights, setInsights] = useState(null);
    const [generatingPreview, setGeneratingPreview] = useState(false);

    // Get full framework name from frameworkData
    const frameworkName = frameworkData?.frameworkName || 'Not Selected';

    // Get company name from localStorage or use default
    const getCompanyName = () => {
        return localStorage.getItem('companyName') || 'Acme Corporation Ltd';
    };

    // Fetch insights when both dates are selected
    useEffect(() => {
        if (startDate && endDate) {
            fetchInsights();
        } else {
            // Reset insights and error when dates are cleared
            setInsights(null);
            setError(null);
        }
    }, [startDate, endDate]);

    const fetchInsights = async () => {
        setLoading(true);
        setError(null);
        setInsights(null);

        try {
            const companyName = getCompanyName();
            console.log(`Fetching insights for ${companyName} from ${startDate} to ${endDate}`);

            const response = await configureReport(companyName, startDate, endDate);

            if (response.success) {
                setInsights(response.insights);
            } else {
                setError(response.message || 'Failed to fetch insights');
            }
        } catch (err) {
            console.error('Error fetching insights:', err);
            const errorMessage = err.response?.data?.message || err.message || 'No emissions records found for this period. Please select a different reporting period.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProgress = async () => {
        setGeneratingPreview(true);

        try {
            const companyName = getCompanyName();
            const frameworkCode = frameworkData?.frameworkId || frameworkData?.framework;

            console.log(`Generating preview for ${companyName}, framework: ${frameworkCode}`);

            const response = await generatePreview(companyName, startDate, endDate, frameworkCode);

            if (response.success) {
                // Store preview data in parent state
                if (setPreviewData) {
                    setPreviewData(response);
                }

                // Navigate to next step
                navigate('/step/3');
                window.scrollTo(0, 0);
            } else {
                setError(response.message || 'Failed to generate preview');
            }
        } catch (err) {
            console.error('Error generating preview:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to generate preview. Please try again.';
            setError(errorMessage);
        } finally {
            setGeneratingPreview(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Config Header */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Configure Report</h2>
                <p className="text-gray-500 mb-8">Set up reporting period and framework details</p>

                <div className="space-y-6">
                    {/* Report Type - Non-editable */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Report Framework
                        </label>
                        <div className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 font-medium">
                            {frameworkName}
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5">Selected framework from previous step</p>
                    </div>

                    {/* Reporting Period - Date Range */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Reporting Period
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1.5">Start Date</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2e7d32] focus:border-transparent focus:outline-none text-gray-700"
                                    placeholder="Select start date"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1.5">End Date</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2e7d32] focus:border-transparent focus:outline-none text-gray-700"
                                    placeholder="Select end date"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5">Select the date range for your sustainability report</p>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
                            <Loader2 className="animate-spin text-blue-600" size={20} />
                            <span className="text-blue-800 font-medium">Analyzing emissions data and generating insights...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="text-red-600 mt-0.5" size={20} />
                                <div>
                                    <h4 className="text-red-800 font-semibold mb-1">No Records Found</h4>
                                    <p className="text-red-700 text-sm">{error}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Insights Display */}
                    {insights && !loading && !error && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                            <div className="flex items-start gap-3 mb-4">
                                <CheckCircle2 className="text-green-600 mt-0.5" size={24} />
                                <div>
                                    <h4 className="text-green-800 font-bold text-lg mb-1">AI Insights Generated</h4>
                                    <p className="text-green-700 text-sm">Emissions data analyzed successfully for the selected period</p>
                                </div>
                            </div>

                            {/* Summary */}
                            {insights.summary && (
                                <div className="bg-white rounded-lg p-4 mb-4 border border-green-100">
                                    <h5 className="font-bold text-gray-800 mb-3">Summary</h5>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-600">Total Emissions:</span>
                                            <span className="font-bold text-gray-800 ml-2">
                                                {insights.summary.total_emissions_kg_co2e?.toLocaleString()} kg CO₂e
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Records Analyzed:</span>
                                            <span className="font-bold text-gray-800 ml-2">{insights.summary.total_records}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Emissions by Scope */}
                            {insights.emissions_by_scope && (
                                <div className="bg-white rounded-lg p-4 mb-4 border border-green-100">
                                    <h5 className="font-bold text-gray-800 mb-3">Emissions by Scope</h5>
                                    <div className="space-y-2 text-sm">
                                        {Object.entries(insights.emissions_by_scope).map(([scope, value]) => (
                                            <div key={scope} className="flex justify-between">
                                                <span className="text-gray-600 capitalize">{scope.replace('_', ' ')}:</span>
                                                <span className="font-semibold text-gray-800">{Number(value).toLocaleString()} kg CO₂e</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Top Emission Sources */}
                            {insights.top_emission_sources && insights.top_emission_sources.length > 0 && (
                                <div className="bg-white rounded-lg p-4 mb-4 border border-green-100">
                                    <h5 className="font-bold text-gray-800 mb-3">Top Emission Sources</h5>
                                    <div className="space-y-2 text-sm">
                                        {insights.top_emission_sources.map((source, idx) => (
                                            <div key={idx} className="flex justify-between items-center">
                                                <span className="text-gray-600">{source.category}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-gray-800">{source.emissions_kg_co2e?.toLocaleString()} kg CO₂e</span>
                                                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{source.percentage}%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Insights */}
                            {insights.insights && insights.insights.length > 0 && (
                                <div className="bg-white rounded-lg p-4 border border-green-100">
                                    <h5 className="font-bold text-gray-800 mb-3">Key Insights</h5>
                                    <ul className="space-y-2 text-sm">
                                        {insights.insights.map((insight, idx) => (
                                            <li key={idx} className="flex gap-2">
                                                <span className="text-green-600 mt-0.5">•</span>
                                                <span className="text-gray-700">{insight}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-between pt-6 pb-4">
                <button
                    onClick={onBack}
                    disabled={generatingPreview}
                    className="border border-gray-300 bg-white text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    ← Back
                </button>
                <button
                    onClick={handleSaveProgress}
                    disabled={loading || !insights || generatingPreview || !startDate || !endDate}
                    className={`px-8 py-3 rounded-lg font-semibold shadow-md transition-colors transform flex items-center gap-2 ${loading || !insights || generatingPreview || !startDate || !endDate
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-[#2e7d32] text-white hover:bg-[#1b5e20] hover:-translate-y-0.5 cursor-pointer'
                        }`}
                >
                    {generatingPreview && <Loader2 size={18} className="animate-spin" />}
                    {generatingPreview ? 'Generating Preview...' : 'Save Progress & Continue →'}
                </button>
            </div>

        </div>
    );
};

export default ConfigureData;

