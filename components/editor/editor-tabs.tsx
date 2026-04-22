'use client';

import React from 'react';
import { useFileSystem } from '@/lib/store/file-system';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EditorTabs() {
  const { openFiles, currentFileId, getFileById, closeFile, setCurrentFile } = useFileSystem();

  return (
    <div className="flex items-center gap-0.5 border-b bg-muted/30 px-2 overflow-x-auto">
      {openFiles.map((fileId) => {
        const file = getFileById(fileId);
        if (!file) return null;

        return (
          <div
            key={fileId}
            className={`flex items-center gap-1 px-3 py-2 text-sm border-b-2 transition-colors cursor-pointer ${
              currentFileId === fileId
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setCurrentFile(fileId)}
          >
            <span>{file.name}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 hover:bg-accent"
              onClick={(e) => {
                e.stopPropagation();
                closeFile(fileId);
              }}
            >
              <X className="size-3" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
