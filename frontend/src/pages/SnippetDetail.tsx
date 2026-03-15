import React, { useState } from 'react';
import { useSnippet } from '../hooks/useSnippets';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SnippetViewer } from '../components/snippets/SnippetViewer';
import { ROUTES } from '../lib/constants';
import { formatRelativeDate, formatDate } from '../lib/utils';
import { ShareIcon, Edit3Icon, Trash2Icon, CopyIcon } from 'lucide-react';

export function SnippetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  
  const { data: snippet, isLoading, error } = useSnippet(id || '');
  
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="h-64 bg-gray-200 rounded mt-4"></div>
        </div>
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">
          Error loading snippet
        </div>
      </div>
    );
  }

  const handleEdit = () => {
    navigate(ROUTES.SNIPPET_EDIT(snippet.id));
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this snippet?')) {
      try {
        // Delete logic would go here
        navigate(ROUTES.DASHBOARD);
      } catch (err) {
        console.error('Failed to delete snippet:', err);
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{snippet.title}</h1>
            <div className="mt-2 flex items-center space-x-4">
              <Badge variant="primary">{snippet.language}</Badge>
              {snippet.isPrivate && (
                <Badge variant="secondary">Private</Badge>
              )}
              {snippet.tags.map((tag, index) => (
                <Badge key={index} variant="default">{tag}</Badge>
              ))}
            </div>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleCopy}
              title={copied ? "Copied!" : "Copy code"}
            >
              {copied ? 'Copied!' : <CopyIcon className="w-4 h-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => window.open(ROUTES.SNIPPET_EDIT(snippet.id), '_blank')}
            >
              <ShareIcon className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleEdit}
            >
              <Edit3Icon className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleDelete}
            >
              <Trash2Icon className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Metadata */}
        <div className="px-6 py-4 border-b border-gray-200 text-sm text-gray-500">
          <div className="flex flex-wrap gap-4">
            <span>Created {formatRelativeDate(snippet.createdAt)}</span>
            <span>Updated {formatRelativeDate(snippet.updatedAt)}</span>
            {snippet.user && (
              <span>By {snippet.user.name || snippet.user.email}</span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {snippet.description && (
            <div className="mb-4 text-gray-700">
              {snippet.description}
            </div>
          )}
          
          <div className="bg-gray-900 rounded-lg overflow-hidden">
            <SnippetViewer code={snippet.content} language={snippet.language} />
          </div>

          {/* Folder Tags */}
          {snippet.folders && snippet.folders.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Folders</h3>
              <div className="flex flex-wrap gap-2">
                {snippet.folders.map((folderLink) => (
                  <Badge key={folderLink.folder.id} variant="secondary">
                    {folderLink.folder.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}