'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, FolderGit2, Settings, Zap, X } from 'lucide-react';

export default function Sidebar({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (val: boolean) => void }) {
  const pathname = usePathname();
  
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50
        w-64 bg-white border-r border-gray-100 shadow-2xl 
        h-screen flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 pb-2 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 group" onClick={() => setIsOpen(false)}>
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-sm group-hover:shadow-md transition-all">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              Nexus AI
            </h1>
          </Link>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="px-6 py-4">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Main Menu</div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <Link onClick={() => setIsOpen(false)} href="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${pathname === '/' ? 'bg-indigo-50/80 text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}>
            <Home className={`w-5 h-5 ${pathname === '/' ? 'text-indigo-600' : 'text-gray-400'}`} />
            Dashboard
          </Link>
          <Link onClick={() => setIsOpen(false)} href="/projects" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${pathname.startsWith('/projects') ? 'bg-indigo-50/80 text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}>
            <FolderGit2 className={`w-5 h-5 ${pathname.startsWith('/projects') ? 'text-indigo-600' : 'text-gray-400'}`} />
            Projects
          </Link>
          <Link onClick={() => setIsOpen(false)} href="/settings" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${pathname.startsWith('/settings') ? 'bg-indigo-50/80 text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}>
            <Settings className={`w-5 h-5 ${pathname.startsWith('/settings') ? 'text-indigo-600' : 'text-gray-400'}`} />
            Settings
          </Link>
        </nav>
        
        <div className="p-4 mt-auto">
          <div className="bg-gradient-to-b from-gray-50 to-white border border-gray-100 rounded-xl p-4 shadow-sm text-center">
            <p className="text-xs font-medium text-gray-600">Enterprise Plan</p>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '45%' }}></div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2">450 / 1000 AI Credits</p>
          </div>
        </div>
      </aside>
    </>
  );
}
