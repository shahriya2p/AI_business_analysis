'use client';

import { useState, use, useRef, useEffect } from 'react';
import { api, ClientInput } from '@/lib/api';
import { Loader2, UploadCloud, FileText, Image as ImageIcon, Music, CheckCircle2, AlertCircle, PlayCircle, Eye, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

export default function InputsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params as any);
  const projectId = (resolvedParams as any).id;
  const [inputs, setInputs] = useState<ClientInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<{ name: string, progress: number, error?: string }[]>([]);
  const [transcribingIds, setTranscribingIds] = useState<Set<number>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  const loadInputs = () => {
    api.getInputs(parseInt(projectId))
      .then(setInputs)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInputs();
  }, [projectId]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      await handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files: FileList) => {
    const newUploads = Array.from(files).map(file => ({ name: file.name, progress: 0 }));
    setUploadingFiles(prev => [...prev, ...newUploads]);

    for (const file of Array.from(files)) {
      try {
        setUploadingFiles(prev => prev.map(u => u.name === file.name ? { ...u, progress: 50 } : u));
        await api.uploadInput(parseInt(projectId), file);
        setUploadingFiles(prev => prev.map(u => u.name === file.name ? { ...u, progress: 100 } : u));
        loadInputs();
      } catch (err: any) {
        setUploadingFiles(prev => prev.map(u => u.name === file.name ? { ...u, error: err.message } : u));
      }
    }

    setTimeout(() => {
      setUploadingFiles(prev => prev.filter(u => u.error || u.progress < 100));
    }, 4000);
  };

  const handleTranscribe = async (input: ClientInput) => {
    setTranscribingIds(prev => new Set(prev).add(input.id));
    try {
      await api.transcribeAudio(input.id);
      toast.success("Audio transcribed successfully");
    } catch (err: any) {
      toast.error(`Transcription error: ${err.message}`);
    } finally {
      setTranscribingIds(prev => {
        const next = new Set(prev);
        next.delete(input.id);
        return next;
      });
      loadInputs();
    }
  };

  const handleAnalyzeImage = async (input: ClientInput) => {
    setTranscribingIds(prev => new Set(prev).add(input.id));
    try {
      await api.analyzeImage(input.id);
      toast.success("Image analyzed successfully");
    } catch (err: any) {
      toast.error(`Analysis error: ${err.message}`);
    } finally {
      setTranscribingIds(prev => {
        const next = new Set(prev);
        next.delete(input.id);
        return next;
      });
      loadInputs();
    }
  };

  const handleDeleteInput = async (inputId: number) => {
    if (!window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) return;

    setDeletingIds(prev => new Set(prev).add(inputId));
    try {
      await api.deleteInput(inputId);
      setInputs(prev => prev.filter(input => input.id !== inputId));
      toast.success("Input deleted successfully");
    } catch (err: any) {
      toast.error(`Delete error: ${err.message}`);
    } finally {
      setDeletingIds(prev => {
        const next = new Set(prev);
        next.delete(inputId);
        return next;
      });
    }
  };

  const getFileIcon = (mime: string) => {
    if (mime.includes('image')) return <ImageIcon className="w-5 h-5 text-blue-500" />;
    if (mime.includes('audio')) return <Music className="w-5 h-5 text-purple-500" />;
    return <FileText className="w-5 h-5 text-gray-500" />;
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Client Inputs</h2>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-colors ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
          }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleChange}
        />
        <div className="bg-white p-4 rounded-full shadow-sm border border-gray-100 inline-flex items-center justify-center mb-4">
          <UploadCloud className="w-8 h-8 text-indigo-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-900">Drag and drop files here</h3>
        <p className="text-sm text-gray-500 mt-2 mb-6 font-medium">Support TXT, PDF, DOCX, PNG, JPG, MP3, WAV</p>
        <button
          onClick={() => inputRef.current?.click()}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-sm hover:shadow"
        >
          Select Files
        </button>
      </div>

      {uploadingFiles.length > 0 && (
        <div className="mt-8 space-y-3">
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Uploading</h3>
          {uploadingFiles.map((file, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-900">{file.name}</span>
              </div>
              <div className="flex items-center space-x-3">
                {file.error ? (
                  <span className="text-sm text-red-600 flex items-center"><AlertCircle className="w-4 h-4 mr-1" /> {file.error}</span>
                ) : file.progress === 100 ? (
                  <span className="text-sm text-green-600 flex items-center"><CheckCircle2 className="w-4 h-4 mr-1" /> Done</span>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                    <span className="text-sm text-gray-500">{file.progress}%</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Uploaded Files ({inputs.length})</h3>
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-indigo-600" /></div>
        ) : inputs.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
            <p className="text-gray-500 text-sm">No files uploaded yet.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <ul className="divide-y divide-gray-200">
              {inputs.map((input) => (
                <li key={input.id} className="p-4 hover:bg-gray-50 w-full relative transition-colors flex items-center justify-between">
                  <div className="flex items-start space-x-4 ">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      {getFileIcon(input.mime_type)}
                    </div>
                    <div className='flex flex-col w-[calc(100%-55px)]'>
                      <a
                        href={`http://localhost:8000/${input.file_path.replace(/\\/g, '/')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:underline break-all"
                      >
                        {input.file_name}
                      </a>
                      <p className="text-xs text-gray-500">
                        {new Date(input.created_at).toLocaleString()} &bull; {input.input_type}
                      </p>

                      {(input.input_type === 'audio' || input.input_type === 'image') && input.processing_status === 'completed' && input.extracted_text && (
                        <details className="mt-3 text-sm text-gray-600 bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                          <summary className="font-medium cursor-pointer flex items-center gap-1.5 outline-none select-none text-indigo-700">
                            <Eye className="w-4 h-4" /> View {input.input_type === 'audio' ? 'Transcript' : 'Analysis'}
                          </summary>
                          <div className="mt-3 text-xs leading-relaxed max-h-48 overflow-y-auto pr-4">
                            <ReactMarkdown
                              components={{
                                h1: ({ node, ...props }) => <h1 className="text-lg font-bold mt-4 mb-2 text-gray-900" {...props} />,
                                h2: ({ node, ...props }) => <h2 className="text-base font-bold mt-4 mb-2 text-gray-900" {...props} />,
                                h3: ({ node, ...props }) => <h3 className="text-sm font-bold mt-3 mb-1 text-gray-900" {...props} />,
                                p: ({ node, ...props }) => <p className="mb-2" {...props} />,
                                ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                                ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                                li: ({ node, ...props }) => <li className="" {...props} />,
                                strong: ({ node, ...props }) => <strong className="font-bold text-gray-900" {...props} />,
                                table: ({ node, ...props }) => <table className="w-full text-left border-collapse my-2" {...props} />,
                                th: ({ node, ...props }) => <th className="border-b border-gray-200 py-1 font-semibold" {...props} />,
                                td: ({ node, ...props }) => <td className="border-b border-gray-100 py-1" {...props} />,
                              }}
                            >
                              {input.extracted_text || ''}
                            </ReactMarkdown>
                          </div>
                        </details>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 absolute top-4.5 right-4">
                    {input.input_type === 'audio' &&
                      (input.processing_status === 'pending' || input.processing_status === 'uploaded' || input.processing_status === 'failed') &&
                      !transcribingIds.has(input.id) && (
                        <button
                          onClick={() => handleTranscribe(input)}
                          className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-full font-medium transition-colors flex items-center gap-1.5 border border-indigo-100"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          {input.processing_status === 'failed' ? 'Retry Transcribe' : 'Transcribe Audio'}
                        </button>
                      )}

                    {input.input_type === 'image' &&
                      (input.processing_status === 'pending' || input.processing_status === 'uploaded' || input.processing_status === 'failed') &&
                      !transcribingIds.has(input.id) && (
                        <button
                          onClick={() => handleAnalyzeImage(input)}
                          className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-full font-medium transition-colors flex items-center gap-1.5 border border-indigo-100"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          {input.processing_status === 'failed' ? 'Retry Analysis' : 'Analyze Image'}
                        </button>
                      )}

                    {transcribingIds.has(input.id) || input.processing_status === 'processing' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                        <Loader2 className="w-3 h-3 mr-1.5 animate-spin" /> Processing
                      </span>
                    ) : input.processing_status === 'completed' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                        <CheckCircle2 className="w-3 h-3 mr-1.5" />
                        {input.input_type === 'audio' ? 'Transcribed' : input.input_type === 'image' ? 'Analyzed' : 'Extracted'}
                      </span>
                    ) : input.processing_status === 'failed' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                        <AlertCircle className="w-3 h-3 mr-1.5" /> Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                        Pending
                      </span>
                    )}

                    <button
                      onClick={() => handleDeleteInput(input.id)}
                      disabled={deletingIds.has(input.id)}
                      className="ml-2 text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors disabled:opacity-50"
                      title="Delete Input"
                    >
                      {deletingIds.has(input.id) ? (
                        <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
