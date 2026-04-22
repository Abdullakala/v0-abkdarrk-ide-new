'use client';

import React from 'react';
import { useFileSystem } from '@/lib/store/file-system';
import { ChevronDown, ChevronRight, File, Folder, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface FileExplorerProps {
  parentId?: string | null;
  level?: number;
}

export function FileExplorer({ parentId = null, level = 0 }: FileExplorerProps) {
  const { files, openFile, deleteFile, getFilesByParent, currentFileId } = useFileSystem();
  const [expandedFolders, setExpandedFolders] = React.useState<Set<string>>(new Set(['root-src']));

  const parentFiles = getFilesByParent(parentId);

  const toggleFolder = (id: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedFolders(newExpanded);
  };

  return (
    <div className="space-y-0.5">
      {parentFiles.map((file) => (
        <div key={file.id}>
          <div className="flex items-center hover:bg-accent/50">
            {file.type === 'folder' ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => toggleFolder(file.id)}
                >
                  {expandedFolders.has(file.id) ? (
                    <ChevronDown className="size-4" />
                  ) : (
                    <ChevronRight className="size-4" />
                  )}
                </Button>
                <Folder className="size-4 mr-2 text-blue-400" />
                <span className="text-sm flex-1 truncate">{file.name}</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreVertical className="size-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => deleteFile(file.id)}>
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <div className="w-8" />
                <File className="size-4 mr-2 text-gray-400" />
                <button
                  onClick={() => openFile(file.id)}
                  className={`text-sm flex-1 truncate text-left hover:text-foreground transition-colors ${
                    currentFileId === file.id
                      ? 'text-foreground font-medium bg-accent/60'
                      : 'text-muted-foreground'
                  }`}
                >
                  {file.name}
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreVertical className="size-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => deleteFile(file.id)}>
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
          {file.type === 'folder' && expandedFolders.has(file.id) && (
            <div style={{ paddingLeft: `${level * 12 + 4}px` }}>
              <FileExplorer parentId={file.id} level={level + 1} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
