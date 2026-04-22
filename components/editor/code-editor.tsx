'use client';

import React from 'react';
import Editor from '@monaco-editor/react';
import { useFileSystem } from '@/lib/store/file-system';

export function CodeEditor() {
  const { currentFileId, getFileById, updateFileContent } = useFileSystem();
  const currentFile = currentFileId ? getFileById(currentFileId) : null;

  if (!currentFile || currentFile.type === 'folder') {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Select a file to edit</p>
      </div>
    );
  }

  return (
    <Editor
      height="100%"
      defaultLanguage={currentFile.language || 'plaintext'}
      language={currentFile.language || 'plaintext'}
      value={currentFile.content || ''}
      onChange={(value) => {
        if (value !== undefined) {
          updateFileContent(currentFileId, value);
        }
      }}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: 'Fira Code, monospace',
        lineHeight: 1.5,
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        automaticLayout: true,
      }}
    />
  );
}
