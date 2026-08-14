'use client';
import { useEffect, use, useState } from 'react';
import { api, Project } from '@/lib/api';
import { Loader2 } from 'lucide-react';

export default function ProjectOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params as any);
  const projectId = (resolvedParams as any).id;
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    api.getProject(parseInt(projectId)).then(setProject).catch(console.error);
  }, [projectId]);

  if (!project) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8 relative overflow-hidden hover:shadow-xl hover:-translate-y-1 hover:border-indigo-200 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50 to-transparent rounded-full -mr-10 -mt-10 blur-2xl"></div>
          
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-4 h-[1px] bg-indigo-500"></span> Client Details
            </h3>
            <p className="mt-1 text-gray-900 text-2xl font-bold">{project.client_name}</p>
          </div>
          
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Description
            </h3>
            <p className="mt-1 text-gray-700 leading-relaxed font-medium bg-gray-50/50 p-4 rounded-xl border border-gray-100/50">
              {project.description || 'No description provided.'}
            </p>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8 relative overflow-hidden hover:shadow-xl hover:-translate-y-1 hover:border-purple-200 transition-all duration-300 group">
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-50 to-transparent rounded-full -mr-10 -mb-10 blur-2xl"></div>
          
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Status
            </h3>
            <div className="mt-1 flex items-center">
               <span className={`px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-widest shadow-sm border ${
                project.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                project.status === 'in_progress' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                'bg-gray-50 text-gray-600 border-gray-200'
              }`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
          </div>
          
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Created Date
            </h3>
            <p className="mt-1 text-gray-900 font-medium bg-gray-50/50 inline-block px-4 py-2 rounded-xl border border-gray-100/50">
              {new Date(project.created_at).toLocaleString(undefined, {
                weekday: 'short', 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
