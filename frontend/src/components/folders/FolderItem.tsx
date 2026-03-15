[complete contents]
import React, { useState } from 'react';
import { Folder } from '../../types/index';

interface FolderItemProps {
  folder: Folder;
  level?: number;
  onFolderClick?: (folderId: string) => void;
}

export function FolderItem({ folder, level = 0, onFolderClick }: FolderItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onFolderClick) {
      onFolderClick(folder.id);
    }
  };

  return (
    <div>
      <div 
        className="flex items-center px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer rounded-md"
        onClick={handleClick}
      >
        <button 
          onClick={(e) => { e.stopPropagation(); handleToggle(); }}
          className="mr-2 text-gray-500 focus:outline-none"
        >
          {folder.childFolders && folder.childFolders.length > 0 ? (
            isExpanded ? '▼' : '▶'
          ) : null}
        </button>
        <span className="mr-2">📁</span>
        <span className="flex-1 truncate">{folder.name}</span>
      </div>
      
      {isExpanded && folder.childFolders && folder.childFolders.length > 0 && (
        <div className="ml-4 border-l border-gray-200">
          {folder.childFolders.map((childFolder) => (
            <FolderItem 
              key={childFolder.id} 
              folder={childFolder} 
              level={level + 1}
              onFolderClick={onFolderClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}