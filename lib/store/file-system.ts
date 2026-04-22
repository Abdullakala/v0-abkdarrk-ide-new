import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  language?: string;
  children?: FileNode[];
  parentId?: string;
}

export interface FileSystemState {
  files: FileNode[];
  currentFileId: string | null;
  openFiles: string[];
  
  // File operations
  createFile: (parentId: string | null, name: string, content?: string) => void;
  createFolder: (parentId: string | null, name: string) => void;
  deleteFile: (id: string) => void;
  updateFileContent: (id: string, content: string) => void;
  renameFile: (id: string, newName: string) => void;
  
  // Tab management
  openFile: (id: string) => void;
  closeFile: (id: string) => void;
  setCurrentFile: (id: string) => void;
  
  // Get operations
  getFileById: (id: string) => FileNode | undefined;
  getFilesByParent: (parentId: string | null) => FileNode[];
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const createDefaultFiles = (): FileNode[] => [
  {
    id: 'root-src',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: 'file-1',
        name: 'App.tsx',
        type: 'file',
        language: 'typescript',
        content: `import React from 'react';

export default function App() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Welcome to v0 IDE</h1>
      <p className="text-gray-600 mt-2">Start coding here...</p>
    </div>
  );
}`,
        parentId: 'root-src',
      },
      {
        id: 'file-2',
        name: 'index.css',
        type: 'file',
        language: 'css',
        content: `body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

* {
  box-sizing: border-box;
}`,
        parentId: 'root-src',
      },
    ],
  },
  {
    id: 'file-3',
    name: 'package.json',
    type: 'file',
    language: 'json',
    content: `{
  "name": "v0-project",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "react": "^19.0.0",
    "next": "^16.0.0"
  }
}`,
    parentId: null,
  },
];

export const useFileSystem = create<FileSystemState>()(
  devtools(
    persist((set, get) => ({
    files: createDefaultFiles(),
    currentFileId: 'file-1',
    openFiles: ['file-1'],

    createFile: (parentId, name, content = '') => {
      const newFile: FileNode = {
        id: generateId(),
        name,
        type: 'file',
        content,
        language: getLanguageFromFilename(name),
        parentId,
      };
      set((state) => ({
        files: [...state.files, newFile],
      }));
    },

    createFolder: (parentId, name) => {
      const newFolder: FileNode = {
        id: generateId(),
        name,
        type: 'folder',
        children: [],
        parentId,
      };
      set((state) => ({
        files: [...state.files, newFolder],
      }));
    },

    deleteFile: (id) => {
      set((state) => {
        const filteredFiles = state.files.filter((f) => f.id !== id);
        const newOpenFiles = state.openFiles.filter((fid) => fid !== id);
        return {
          files: filteredFiles,
          openFiles: newOpenFiles,
          currentFileId:
            state.currentFileId === id
              ? newOpenFiles[0] || null
              : state.currentFileId,
        };
      });
    },

    updateFileContent: (id, content) => {
      set((state) => ({
        files: state.files.map((f) =>
          f.id === id ? { ...f, content } : f
        ),
      }));
    },

    renameFile: (id, newName) => {
      set((state) => ({
        files: state.files.map((f) =>
          f.id === id ? { ...f, name: newName } : f
        ),
      }));
    },

    openFile: (id) => {
      set((state) => {
        if (!state.openFiles.includes(id)) {
          return {
            openFiles: [...state.openFiles, id],
            currentFileId: id,
          };
        }
        return { currentFileId: id };
      });
    },

    closeFile: (id) => {
      set((state) => {
        const newOpenFiles = state.openFiles.filter((fid) => fid !== id);
        return {
          openFiles: newOpenFiles,
          currentFileId:
            state.currentFileId === id
              ? newOpenFiles[newOpenFiles.length - 1] || null
              : state.currentFileId,
        };
      });
    },

    setCurrentFile: (id) => {
      set({ currentFileId: id });
    },

    getFileById: (id) => {
      const { files } = get();
      const findFile = (fileList: FileNode[]): FileNode | undefined => {
        for (const file of fileList) {
          if (file.id === id) return file;
          if (file.children) {
            const found = findFile(file.children);
            if (found) return found;
          }
        }
        return undefined;
      };
      return findFile(files);
    },

    getFilesByParent: (parentId) => {
      const { files } = get();
      return files.filter((f) => f.parentId === parentId);
    },
  }), {
    name: 'file-system-storage',
    partialize: (state) => ({
      files: state.files,
      currentFileId: state.currentFileId,
      openFiles: state.openFiles,
    }),
  }))
);

function getLanguageFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const languageMap: Record<string, string> = {
    'ts': 'typescript',
    'tsx': 'typescript',
    'js': 'javascript',
    'jsx': 'javascript',
    'json': 'json',
    'css': 'css',
    'html': 'html',
    'md': 'markdown',
    'py': 'python',
  };
  return languageMap[ext] || 'plaintext';
}
