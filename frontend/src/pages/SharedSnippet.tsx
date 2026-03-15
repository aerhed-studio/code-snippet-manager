import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { shareApi } from '../lib/api';
import { SnippetViewer } from '../components/snippets/SnippetViewer';
import { formatRelativeDate } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { ROUTES } from '../lib/constants';
import { useNavigate, useParams } from 'react-router-dom';
import { CopyIcon, ArrowLeftIcon } from 'lucide-react';

export function SharedSnippet() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  
  const { data: snippet, isLoading, error } = useQuery({
    queryKey: ['share', token],
    queryFn: () => shareApi.getByToken(token || ''),
    enabled: !!token,
  });

  useEffect(() => {
    if (error) {
      console.error('Failed to fetch shared snippet:', error);
    }
  }, [error]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-64 bg-gray-200 rounded mt-4"></div>
        </div>
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow p-8 max-w-md text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Snippet Not Found</h1>
          <p className="text-gray-600 mb-4">
            This snippet might have been deleted or the share link has expired.
          </p>
          <Button 
            variant="primary" 
            onClick={() => navigate(ROUTES.HOME)}
          >
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet.content);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Header */}
          <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{snippet.title}</h1>
              <div className="mt-2 text-sm text-gray-500">
                Shared {formatRelativeDate(snippet.createdAt)}
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleCopy}
              >
                <CopyIcon className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate(ROUTES.HOME)}
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </Button>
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

            {/* Author Info */}
            {snippet.user && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Shared by <span className="font-medium">{snippet.user.name || snippet.user.email}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}