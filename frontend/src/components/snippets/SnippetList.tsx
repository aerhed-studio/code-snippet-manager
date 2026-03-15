import { useEffect, useState } from 'react';
import { useSnippets } from '../../hooks/useSnippets';
import { SnippetCard } from './SnippetCard';
import { SearchSnippetsQuery } from '../../types/index';

interface SnippetListProps {
  query?: SearchSnippetsQuery;
  onSnippetClick?: (id: string) => void;
}

export function SnippetList({ query, onSnippetClick }: SnippetListProps) {
  const [searchParams, setSearchParams] = useState<SearchSnippetsQuery>(query || {});
  const { data, isLoading, isError } = useSnippets(searchParams);

  useEffect(() => {
    if (query) {
      setSearchParams(query);
    }
  }, [query]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-600">Failed to load snippets</p>
      </div>
    );
  }

  if (!data?.data.length) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-500">No snippets found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.data.map((snippet) => (
        <SnippetCard
          key={snippet.id}
          snippet={snippet}
          onClick={() => onSnippetClick?.(snippet.id)}
        />
      ))}
    </div>
  );
}