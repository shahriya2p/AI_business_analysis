'use client';

import { useEffect, use, useState } from 'react';
import { api, Project } from '@/lib/api';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Loader2, ArrowLeft } from 'lucide-react';

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const pathname = usePathname();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProject(parseInt(projectId))
      .then(setProject)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900">Project not found</h2>
        <Link href="/projects" className="text-indigo-600 hover:underline mt-4 inline-block">Return to projects</Link>
      </div>
    );
  }

  const navItems = [
    { name: 'Overview', href: `/projects/${project.id}` },
    { name: 'Client Inputs', href: `/projects/${project.id}/inputs` },
    { name: 'Business Discovery', href: `/projects/${project.id}/discovery` },
    { name: 'Solution Features', href: `/projects/${project.id}/solution` },
    { name: 'POC Order', href: `/projects/${project.id}/poc` },
  ];

  return (
    <div className=" mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="mb-8">
        <Link href="/projects" className="inline-flex items-center text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-all group font-medium">
          <div className="bg-white p-1 rounded-full shadow-sm group-hover:shadow-md border border-gray-100 mr-2">
            <ArrowLeft className="w-3.5 h-3.5" />
          </div>
          Back to all projects
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-white relative overflow-hidden">
          {/* Decorative mesh gradient blob */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-gradient-to-br from-indigo-200/40 to-purple-200/40 blur-3xl -z-10"></div>

          <div className="z-10 relative">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
              {project.name}
            </h1>
            <p className="text-gray-600 flex items-center gap-2 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></span>
              {project.client_name}
            </p>
          </div>

          <div className="z-10 relative mt-4 md:mt-0">
            <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest shadow-sm border ${project.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                project.status === 'in_progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                  'bg-gradient-to-r from-gray-50 to-slate-50 text-gray-600 border-gray-200'
              }`}>
              {project.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex space-x-1 mb-10 overflow-x-auto hide-scrollbar bg-white/50 backdrop-blur-sm p-1.5 rounded-2xl shadow-sm border border-gray-100 w-fit">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`px-5 py-2.5 font-semibold text-sm transition-all rounded-xl whitespace-nowrap ${isActive
                  ? 'bg-white text-indigo-600 shadow-sm border border-gray-100/50'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50 border border-transparent'
                }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="min-h-[500px]">
        {children}
      </div>
    </div>
  );
}
