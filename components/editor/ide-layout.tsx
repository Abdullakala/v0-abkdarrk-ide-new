'use client';

import React from 'react';
import { CodeEditor } from './code-editor';
import { FileExplorer } from './file-explorer';
import { EditorTabs } from './editor-tabs';
import { Terminal } from './terminal';
import { AIAssistant } from './ai-assistant';
import { LivePreview } from './live-preview';
import { GitPanel } from './git-panel';
import { CMSPanel } from './cms-panel';
import { ProjectPanel } from './project-panel';
import { Button } from '@/components/ui/button';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  GitBranch,
  Kanban,
  LayoutGrid,
  Monitor,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type LeftPanel = 'explorer' | 'git' | 'cms' | 'projects' | null;
type RightPanel = 'ai' | 'preview' | null;
type BottomPanel = 'terminal' | null;

export function IDELayout() {
  const [leftPanel, setLeftPanel] = React.useState<LeftPanel>('explorer');
  const [rightPanel, setRightPanel] = React.useState<RightPanel>(null);
  const [bottomPanel, setBottomPanel] = React.useState<BottomPanel>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-muted-foreground">Loading IDE...</div>
      </div>
    );
  }

  const toggleLeftPanel = (panel: LeftPanel) => {
    setLeftPanel(leftPanel === panel ? null : panel);
  };

  const toggleRightPanel = (panel: RightPanel) => {
    setRightPanel(rightPanel === panel ? null : panel);
  };

  const renderLeftPanel = () => {
    switch (leftPanel) {
      case 'explorer':
        return <FileExplorer />;
      case 'git':
        return <GitPanel />;
      case 'cms':
        return <CMSPanel />;
      case 'projects':
        return <ProjectPanel />;
      default:
        return null;
    }
  };

  const renderRightPanel = () => {
    switch (rightPanel) {
      case 'ai':
        return <AIAssistant />;
      case 'preview':
        return <LivePreview />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Activity Bar */}
        <div className="w-12 bg-muted/30 border-r flex flex-col items-center py-2 gap-1">
          <Button
            variant={leftPanel === 'explorer' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => toggleLeftPanel('explorer')}
            title="Explorer"
          >
            <FolderOpen className="size-5" />
          </Button>
          <Button
            variant={leftPanel === 'git' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => toggleLeftPanel('git')}
            title="Source Control"
          >
            <GitBranch className="size-5" />
          </Button>
          <Button
            variant={leftPanel === 'cms' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => toggleLeftPanel('cms')}
            title="Content Manager"
          >
            <LayoutGrid className="size-5" />
          </Button>
          <Button
            variant={leftPanel === 'projects' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => toggleLeftPanel('projects')}
            title="Project Tasks"
          >
            <Kanban className="size-5" />
          </Button>
          
          <div className="flex-1" />
          
          <Button
            variant={rightPanel === 'ai' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => toggleRightPanel('ai')}
            title="AI Assistant"
          >
            <Bot className="size-5" />
          </Button>
          <Button
            variant={rightPanel === 'preview' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => toggleRightPanel('preview')}
            title="Live Preview"
          >
            <Monitor className="size-5" />
          </Button>
          <Button
            variant={bottomPanel === 'terminal' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={() => setBottomPanel(bottomPanel === 'terminal' ? null : 'terminal')}
            title="Terminal"
          >
            <TerminalIcon className="size-5" />
          </Button>
        </div>

        {/* Panels */}
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {/* Left Panel */}
          {leftPanel && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={40}>
                <div className="h-full border-r overflow-hidden">
                  {renderLeftPanel()}
                </div>
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}

          {/* Center - Editor */}
          <ResizablePanel defaultSize={leftPanel && rightPanel ? 55 : leftPanel || rightPanel ? 80 : 100} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              {/* Editor Area */}
              <ResizablePanel defaultSize={bottomPanel ? 70 : 100}>
                <div className="flex flex-col h-full">
                  <EditorTabs />
                  <div className="flex-1 overflow-hidden">
                    <CodeEditor />
                  </div>
                </div>
              </ResizablePanel>

              {/* Bottom Panel - Terminal */}
              {bottomPanel && (
                <>
                  <ResizableHandle />
                  <ResizablePanel defaultSize={30} minSize={15} maxSize={50}>
                    <div className="h-full border-t">
                      <Terminal />
                    </div>
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>

          {/* Right Panel */}
          {rightPanel && (
            <>
              <ResizableHandle />
              <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
                <div className="h-full border-l overflow-hidden">
                  {renderRightPanel()}
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>

      {/* Status Bar */}
      <div className="h-6 bg-primary text-primary-foreground flex items-center justify-between px-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <GitBranch className="size-3" />
            main
          </span>
          <span>UTF-8</span>
          <span>TypeScript JSX</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Ln 1, Col 1</span>
          <span>Spaces: 2</span>
          <span>v0 IDE</span>
        </div>
      </div>
    </div>
  );
}
