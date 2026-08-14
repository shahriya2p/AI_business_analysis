'use client';
import { useEffect, useState, use } from 'react';
import { api } from '@/lib/api';
import { RefreshCw, Play, FileText, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function DiscoveryPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const projectId = parseInt(unwrappedParams.id);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalysis();
  }, [projectId]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAnalysis(projectId);
      setAnalysis(data);
    } catch (err: any) {
      if (!err.message.includes('404')) {
        setError(err.message || 'Failed to fetch analysis.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError(null);
      const data = await api.generateAnalysis(projectId);
      setAnalysis(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate analysis.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-indigo-50 p-4 rounded-full mb-6">
          <FileText className="h-10 w-10 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Business Discovery</h2>
        <p className="text-gray-500 max-w-lg mb-8">
          We haven't run the business discovery analysis for this project yet. Click the button below to generate a comprehensive AI-powered report based on the client inputs.
        </p>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {generating ? (
            <>
              <RefreshCw className="animate-spin -ml-1 mr-2 h-5 w-5" />
              Generating Analysis...
            </>
          ) : (
            <>
              <Play className="-ml-1 mr-2 h-5 w-5" />
              Run Business Discovery
            </>
          )}
        </button>
        {error && (
          <div className="mt-4 text-red-500 flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2" />
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-white/70 backdrop-blur-md p-6 rounded-2xl border border-gray-100 shadow-sm gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Business Analysis Report</h2>
          <p className="text-sm font-medium text-indigo-500 mt-1">AI-generated comprehensive business discovery</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center justify-center px-5 py-2.5 border border-gray-200 text-sm font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all shadow-sm"
        >
          {generating ? (
            <RefreshCw className="animate-spin mr-2 h-4 w-4" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4 text-indigo-500" />
          )}
          Regenerate Report
        </button>
      </div>
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-50 to-transparent opacity-50 pointer-events-none rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="p-8 prose prose-indigo max-w-none relative z-10">
          <ReactMarkdown
            components={{
              h1: ({node, ...props}) => <h1 className="text-2xl font-bold mt-6 mb-4 text-gray-900 border-b pb-2" {...props}/>,
              h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-6 mb-3 text-gray-900" {...props}/>,
              h3: ({node, ...props}) => <h3 className="text-lg font-bold mt-4 mb-2 text-gray-800" {...props}/>,
              p: ({node, ...props}) => <p className="mb-4 text-gray-700 leading-relaxed" {...props}/>,
              ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 text-gray-700 space-y-1" {...props}/>,
              ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-4 text-gray-700 space-y-1" {...props}/>,
              li: ({node, ...props}) => <li className="" {...props}/>,
              strong: ({node, ...props}) => <strong className="font-semibold text-gray-900" {...props}/>,
              blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-indigo-200 pl-4 italic text-gray-600 my-4" {...props}/>,
            }}
          >
            {analysis.raw_markdown || '*No markdown content available.*'}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
