[complete contents]
import { prisma } from '../lib/prisma.js';
import { Folder } from '../types/index.js';

export class FolderService {
  static async list(userId: string) {
    const folders = await prisma.folder.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });

    return this.buildFolderTree(folders);
  }

  static buildFolderTree(folders: Folder[]): Folder[] {
    const folderMap: Record<string, Folder> = {};
    const rootFolders: Folder[] = [];

    // Create map of all folders
    for (const folder of folders) {
      folderMap[folder.id] = { ...folder, childFolders: [] };
    }

    // Build tree structure
    for (const folder of folders) {
      if (folder.parentFolderId === null || folder.parentFolderId === undefined) {
        rootFolders.push(folderMap[folder.id]);
      } else {
        const parent = folderMap[folder.parentFolderId];
        if (parent) {
          parent.childFolders = parent.childFolders || [];
          parent.childFolders.push(folderMap[folder.id]);
        }
      }
    }

    return rootFolders;
  }

  static async create(userId: string, data: any) {
    const folder = await prisma.folder.create({
      data: {
        ...data,
        userId,
      },
    });

    return folder;
  }

  static async update(id: string, userId: string, data: any) {
    const existingFolder = await prisma.folder.findUnique({ where: { id } });
    if (!existingFolder) {
      throw new Error('Folder not found');
    }

    if (existingFolder.userId !== userId) {
      throw new Error('FORBIDDEN');
    }

    const folder = await prisma.folder.update({
      where: { id },
      data,
    });

    return folder;
  }

  static async delete(id: string, userId: string) {
    const existingFolder = await prisma.folder.findUnique({ where: { id } });
    if (!existingFolder) {
      throw new Error('Folder not found');
    }

    if (existingFolder.userId !== userId) {
      throw new Error('FORBIDDEN');
    }

    // Check for child folders
    const hasChildren = await prisma.folder.count({
      where: { parentFolderId: id },
    });

    if (hasChildren > 0) {
      throw new Error('Cannot delete folder with subfolders');
    }

    await prisma.folder.delete({ where: { id } });
  }
}