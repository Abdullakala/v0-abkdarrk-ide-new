'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { usePreview } from '@/lib/store/preview';
import { useFileSystem } from '@/lib/store/file-system';
import {
  ExternalLink,
  Monitor,
  Pause,
  Play,
  RefreshCw,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const deviceSizes = {
  desktop: { width: '100%', height: '100%' },
  tablet: { width: '768px', height: '100%' },
  mobile: { width: '375px', height: '100%' },
};

export function LivePreview() {
  const { isRunning, logs, deviceMode, startPreview, stopPreview, clearLogs, setDeviceMode } = usePreview();
  const { files, currentFileId, getFileById } = useFileSystem();
  const [showLogs, setShowLogs] = React.useState(false);
  
  const currentFile = currentFileId ? getFileById(currentFileId) : null;
  
  // Generate preview HTML from current files
  const previewContent = React.useMemo(() => {
    if (!isRunning) return '';
    
    // Find the main App file
    const appFile = files.find(f => f.name === 'App.tsx' || f.name === 'App.jsx');
    const cssFile = files.find(f => f.name === 'index.css' || f.name === 'styles.css');
    
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, sans-serif; }
    ${cssFile?.content || ''}
  </style>
</head>
<body>
  <div id="root">
    <div style="padding: 2rem; text-align: center;">
      <h1 style="font-size: 2rem; font-weight: bold; margin-bottom: 1rem;">v0 IDE Preview</h1>
      <p style="color: #666; margin-bottom: 2rem;">Your application is running</p>
      <div style="background: #f5f5f5; padding: 1rem; border-radius: 8px; text-align: left;">
        <p style="font-size: 0.875rem; color: #666;">Current file: <strong>${currentFile?.name || 'None'}</strong></p>
        <p style="font-size: 0.875rem; color: #666; margin-top: 0.5rem;">Total files: <strong>${files.length}</strong></p>
      </div>
    </div>
  </div>
</body>
</html>`;
  }, [isRunning, files, currentFile]);

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-2">
          <Monitor className="size-4" />
          <span className="font-medium text-sm">Preview</span>
          {isRunning && (
            <span className="px-2 py-0.5 text-xs bg-green-500/10 text-green-500 rounded-full">
              Running
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {isRunning ? (
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={stopPreview}>
              <Pause className="size-4" />
            </Button>
          ) : (
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={startPreview}>
              <Play className="size-4" />
            </Button>
          )}
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={startPreview}>
            <RefreshCw className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
            <ExternalLink className="size-4" />
          </Button>
        </div>
      </div>

      {/* Device Mode Selector */}
      <div className="flex items-center justify-center gap-1 p-2 border-b bg-muted/30">
        <Button
          variant={deviceMode === 'desktop' ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => setDeviceMode('desktop')}
        >
          <Monitor className="size-4" />
        </Button>
        <Button
          variant={deviceMode === 'tablet' ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => setDeviceMode('tablet')}
        >
          <Tablet className="size-4" />
        </Button>
        <Button
          variant={deviceMode === 'mobile' ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => setDeviceMode('mobile')}
        >
          <Smartphone className="size-4" />
        </Button>
      </div>

      {/* Preview Frame */}
      <div className="flex-1 overflow-auto bg-muted/50 p-4">
        <div
          className={cn(
            'mx-auto bg-white rounded-lg shadow-lg overflow-hidden transition-all',
            deviceMode !== 'desktop' && 'border'
          )}
          style={{
            width: deviceSizes[deviceMode].width,
            height: deviceSizes[deviceMode].height,
            maxWidth: '100%',
          }}
        >
          {isRunning ? (
            <iframe
              srcDoc={previewContent}
              className="w-full h-full border-0"
              title="Preview"
              sandbox="allow-scripts"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <Monitor className="size-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">Click Play to start preview</p>
              <Button className="mt-4 gap-2" onClick={startPreview}>
                <Play className="size-4" />
                Start Preview
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Console Logs */}
      <div className="border-t">
        <button
          onClick={() => setShowLogs(!showLogs)}
          className="w-full px-3 py-2 flex items-center justify-between text-sm hover:bg-muted/50"
        >
          <span>Console ({logs.length})</span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                clearLogs();
              }}
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        </button>
        
        {showLogs && (
          <ScrollArea className="h-32 border-t">
            <div className="p-2 space-y-1 font-mono text-xs">
              {logs.length === 0 ? (
                <p className="text-muted-foreground">No logs yet</p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className={cn(
                      'px-2 py-1 rounded',
                      log.type === 'error' && 'bg-red-500/10 text-red-500',
                      log.type === 'warn' && 'bg-yellow-500/10 text-yellow-600',
                      log.type === 'info' && 'text-muted-foreground'
                    )}
                  >
                    <span className="opacity-50">
                      {log.timestamp.toLocaleTimeString()}
                    </span>{' '}
                    {log.message}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
