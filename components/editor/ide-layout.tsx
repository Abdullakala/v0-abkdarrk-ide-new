'use client';

import React from 'react';
import { CodeEditor } from './code-editor';
import { FileExplorer } from './file-explorer';
import { EditorTabs } from './editor-tabs';
import { Terminal } from './terminal';
import { Button } from '@/components/ui/button';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { ChevronRight, ChevronLeft, Terminal as TerminalIcon } from 'lucide-react';

export function IDELayout() {
  const [showExplorer, setShowExplorer] = React.useState(true);
  const [showTerminal, setShowTerminal] = React.useState(false);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Editor Tabs */}
      <EditorTabs />

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* File Explorer */}
          {showExplorer && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={40}>
                <div className="flex flex-col h-full border-r">
                  <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="font-semibold text-sm">Explorer</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => setShowExplorer(false)}
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                  </div>
                  <div className="flex-1 overflow-auto px-2 py-2">
                    <FileExplorer />
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}

          {!showExplorer && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 ml-2 mt-2"
              onClick={() => setShowExplorer(true)}
            >
              <ChevronRight className="size-4" />
            </Button>
          )}

          {/* Code Editor */}
          <ResizablePanel defaultSize={showExplorer ? 60 : 100} minSize={30}>
            <div className="flex flex-col h-full">
              <CodeEditor />
            </div>
          </ResizablePanel>

          {/* Terminal */}
          {showTerminal && (
            <>
              <ResizableHandle />
              <ResizablePanel defaultSize={20} minSize={15} maxSize={40}>
                <div className="flex flex-col h-full border-l">
                  <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="font-semibold text-sm">Terminal</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => setShowTerminal(false)}
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <Terminal />
                  </div>
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>

      {/* Bottom toolbar */}
      {!showTerminal && (
        <div className="border-t p-2 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-2"
            onClick={() => setShowTerminal(true)}
          >
            <TerminalIcon className="size-4" />
            Terminal
          </Button>
        </div>
      )}
    </div>
  );
}
