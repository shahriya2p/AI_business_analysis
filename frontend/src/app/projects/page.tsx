'use client';

import { useEffect, useState } from 'react';
import { api, Project } from '@/lib/api';
import Link from 'next/link';
import { Plus, FolderGit2, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getProjects()
      .then(data => setProjects(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-600">
        <AlertCircle className="w-12 h-12 mb-4" />
        <h2 className="text-xl font-bold">Failed to load projects</h2>
        <p className="mt-2 text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className=" mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
        <Link
          href="/projects/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center">
          <FolderGit2 className="w-16 h-16 text-gray-300 mb-4" />
          <h3 className="text-xl font-medium text-gray-900">No projects yet</h3>
          <p className="text-gray-500 mt-2 mb-6 max-w-md">Get started by creating a new AI Business Discovery project to manage clients, analyse requirements, and generate POCs.</p>
          <Link
            href="/projects/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Create Project
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)] hover:shadow-xl hover:-translate-y-1 hover:border-indigo-200 transition-all duration-300 cursor-pointer h-full flex flex-col group relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-gradient-to-br from-indigo-100/50 to-purple-100/50 blur-2xl z-0 transition-opacity opacity-0 group-hover:opacity-100"></div>
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{project.name}</h3>
                    <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-lg ${project.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                      project.status === 'in_progress' ? 'bg-blue-50 text-blue-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                    {project.client_name}
                  </p>
                  {project.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 flex-1 mb-6 leading-relaxed">{project.description}</p>
                  )}
                  <div className="text-xs text-gray-400 mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span>Created {new Date(project.created_at).toLocaleDateString()}</span>
                    <span className="text-indigo-600 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0 font-semibold flex items-center gap-1">
                      Open <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
