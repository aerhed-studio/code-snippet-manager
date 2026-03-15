[complete contents]
import { cn } from '../../lib/utils';
import { formatDate, formatRelativeDate } from '../../lib/utils';
import { Snippet } from '../../types/index';
import { Badge } from '../ui/Badge';

interface SnippetCardProps {
  snippet: Snippet;
  onClick?: () => void;
  className?: string;
}

export function SnippetCard({ snippet, onClick, className }: SnippetCardProps) {
  return (
    <div
      className={cn(
        'group relative cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="truncate text-lg font-semibold text-gray-900 group-hover:text-indigo-600">
            {snippet.title}
          </h3>
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">{snippet.description || 'No description'}</p>
          
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="primary">{snippet.language}</Badge>
            {snippet.tags?.length ? (
              snippet.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))
            ) : (
              <Badge variant="secondary">No tags</Badge>
            )}
          </div>
          
          <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
            <span>Created {formatRelativeDate(snippet.createdAt)}</span>
            <span>{formatDate(snippet.updatedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}