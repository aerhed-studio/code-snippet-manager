import React, { useState, useEffect } from 'react';
import { useSnippet } from '../hooks/useSnippets';
import { useUpdateSnippet } from '../hooks/useSnippets';
import { useFolders } from '../hooks/useFolders';
import { Button } from '../components/ui/Button';
import { SnippetEditor } from '../components/snippets/SnippetEditor';
import { ROUTES } from '../lib/constants';
import { useNavigate, useParams } from 'react-router-dom';
import { FolderIcon, SaveIcon } from 'lucide-react';

export function EditSnippet() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [selectedFolderIds, setSelectedFolderIds] = useState<string[]>([]);
  
  const { data: snippet, isLoading } = useSnippet(id || '');
  const updateSnippetMutation = useUpdateSnippet();
  const { data: folders } = useFolders();

  useEffect(() => {
    if (snippet) {
      setTitle(snippet.title);
      setLanguage(snippet.language);
      setContent(snippet.content);
      setDescription(snippet.description || '');
      setIsPrivate(snippet.isPrivate);
      setTags(snippet.tags || []);
      
      // Set selected folders
      const folderIds = snippet.folders?.map(f => f.folder.id) || [];
      setSelectedFolderIds(folderIds);
    }
  }, [snippet]);

  const handleAddTag = () => {
    if (tagInput.trim() && tags.length < 10) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert('Title is required');
      return;
    }

    try {
      await updateSnippetMutation.mutateAsync(id || '', {
        title,
        language,
        content,
        description,
        isPrivate,
        tags,
        folderIds: selectedFolderIds,
      });
      
      navigate(ROUTES.SNIPPET_DETAIL(id || ''));
    } catch (err) {
      console.error('Failed to update snippet:', err);
      alert('Failed to update snippet');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="h-64 bg-gray-200 rounded mt-4"></div>
        </div>
      </div>
    );
  }

  if (!snippet) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">
          Snippet not found
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4">
            <h1 className="text-xl font-semibold text-gray-900">Edit Snippet</h1>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                id="title"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter snippet title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Language */}
            <div>
              <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">
                Language
              </label>
              <select
                id="language"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'html', 'css', 'scss', 'sql', 'bash', 'shell', 'yaml', 'json', 'markdown', 'dockerfile', 'plaintext'].map((lang) => (
                  <option key={lang} value={lang}>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter snippet description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Add a tag and press Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                />
                <Button 
                  type="button" 
                  variant="secondary" 
                  size="sm" 
                  onClick={handleAddTag}
                >
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                    >
                      {tag}
                      <button
                        type="button"
                        className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full text-indigo-600 hover:bg-indigo-200 focus:outline-none"
                        onClick={() => handleRemoveTag(index)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Folders */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Folders
              </label>
              {folders && folders.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {folders.map((folder) => (
                    <label key={folder.id} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        checked={selectedFolderIds.includes(folder.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFolderIds([...selectedFolderIds, folder.id]);
                          } else {
                            setSelectedFolderIds(selectedFolderIds.filter(id => id !== folder.id));
                          }
                        }}
                      />
                      <span className="flex items-center text-sm text-gray-700">
                        <FolderIcon className="w-4 h-4 mr-1" />
                        {folder.name}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No folders available</p>
              )}
            </div>

            {/* Private Toggle */}
            <div className="flex items-center">
              <input
                id="isPrivate"
                type="checkbox"
                className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
              />
              <label htmlFor="isPrivate" className="ml-2 block text-sm text-gray-700">
                Make this snippet private
              </label>
            </div>

            {/* Editor */}
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                Code Content
              </label>
              <div className="border border-gray-300 rounded-md overflow-hidden">
                <SnippetEditor 
                  value={content}
                  language={language}
                  onChange={setContent}
                  height="400px"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => navigate(ROUTES.SNIPPET_DETAIL(id || ''))}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="primary" 
                size="md"
                loading={updateSnippetMutation.isLoading}
                disabled={updateSnippetMutation.isLoading}
              >
                <SaveIcon className="w-4 h-4 mr-2" />
                Update Snippet
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}