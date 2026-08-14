'use client';

import { useEffect, useState, use } from 'react';
import { api } from '@/lib/api';
import { Loader2, AlertCircle, LayoutTemplate, Star, CheckCircle, ArrowRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function SolutionPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [solution, setSolution] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [solRes, anRes] = await Promise.all([
        api.getSolution(parseInt(projectId)).catch(() => null),
        api.getAnalysis(parseInt(projectId)).catch(() => null)
      ]);
      setSolution(solRes);
      setAnalysis(anRes);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await api.generateSolution(parseInt(projectId));
      setSolution(res);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!solution && !generating) {
    return (
      <div className=" mx-auto">
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
          <LayoutTemplate className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Solution Design</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            Generate a practical application architecture based on your business discovery analysis.
          </p>
          <button
            onClick={handleGenerate}
            disabled={!analysis}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white px-6 py-3 rounded-lg font-medium shadow-sm transition-colors"
          >
            {analysis ? 'Generate Solution Design' : 'Analysis Required First'}
          </button>
          {!analysis && (
            <p className="text-sm text-amber-600 mt-4">
              You must run the Business Discovery AI before generating a solution.
            </p>
          )}
          {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
        </div>
      </div>
    );
  }

  if (generating) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-gray-600 font-medium animate-pulse">Architecting solution...</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Markdown Content */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-50 to-purple-50 opacity-50 pointer-events-none rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="p-8 prose prose-indigo max-w-none relative z-10">
          <ReactMarkdown
            components={{
              h1: ({ node, ...props }) => <h1 className="text-3xl font-bold mt-8 mb-4 text-gray-900 border-b pb-2" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-2xl font-bold mt-6 mb-3 text-gray-900" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-xl font-bold mt-4 mb-2 text-gray-800" {...props} />,
              p: ({ node, ...props }) => <p className="mb-4 text-gray-700 leading-relaxed" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 text-gray-700 space-y-1" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal pl-6 mb-4 text-gray-700 space-y-1" {...props} />,
              li: ({ node, ...props }) => <li className="" {...props} />,
              strong: ({ node, ...props }) => <strong className="font-semibold text-gray-900" {...props} />,
              blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-indigo-200 pl-4 italic text-gray-600 my-4" {...props} />,
            }}
          >
            {solution.raw_markdown || '*No markdown content available.*'}
          </ReactMarkdown>
        </div>
      </div>

    </div>
  );
}
