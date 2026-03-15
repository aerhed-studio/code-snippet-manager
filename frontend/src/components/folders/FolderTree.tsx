[complete contents]
import React, { useEffect } from 'react';
import { useFolders } from '../../hooks/useFolders';
import { FolderItem } from './FolderItem';
import { Folder } from '../../types/index';

export function FolderTree() {
  const { data: folders = [], isLoading } = useFolders();

  if (isLoading) {
    return <div className="text-sm text-gray-500">Loading...</div>;
  }

  if (!folders || folders.length === 0) {
    return <div className="text-sm text-gray-500">No folders</div>;
  }

  return (
    <div className="space-y-1">
      {folders.map((folder) => (
        <FolderItem key={folder.id} folder={folder} />
      ))}
    </div>
  );
}