import React, { useState } from 'react';
import { useSnippets } from '../hooks/useSnippets';
import { useFolders } from '../hooks/useFolders';
import { Button } from '../components/ui/Button';
import { SnippetCard } from '../components/snippets/SnippetCard';
import { FolderTree } from '../components/layout/FolderTree';
import { SearchIcon, PlusIcon, FolderIcon } from 'lucide-react';
import { ROUTES } from '../lib/constants';

export function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  
  const { data: snippets, isLoading } = useSnippets({
    q: searchQuery,
    folderId: selectedFolderId,
  });
  
  const { data: folders, isLoading: foldersLoading } = useFolders();
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex flex-1 gap-6">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0">
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Folders</h2>
          {foldersLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse h-8 bg-gray-200 rounded"></div>
              ))}
            </div>
          ) : (
            <FolderTree 
              folders={folders || []} 
              onFolderSelect={(id) => setSelectedFolderId(id)}
              selectedFolderId={selectedFolderId}
            />
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <Button 
            variant="primary" 
            size="md" 
            onClick={() => window.location.href = ROUTES.SNIPPET_NEW}
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            New Snippet
          </Button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search snippets..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>

        {/* Snippets List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6 mb-3"></div>
                <div className="flex space-x-2">
                  <div className="h-6 w-12 bg-gray-200 rounded"></div>
                  <div className="h-6 w-12 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))
          ) : snippets?.data && snippets.data.length > 0 ? (
            snippets.data.map((snippet) => (
              <SnippetCard key={snippet.id} snippet={snippet} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <FolderIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No snippets</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating a new snippet.
              </p>
              <div className="mt-6">
                <Button 
                  variant="primary" 
                  size="sm" 
                  onClick={() => window.location.href = ROUTES.SNIPPET_NEW}
                >
                  Create your first snippet
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {snippets && snippets.totalPages > 1 && (
          <div className="flex justify-center mt-6">
            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
              {Array.from({ length: snippets.totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => {}}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                    page === 1
                      ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}