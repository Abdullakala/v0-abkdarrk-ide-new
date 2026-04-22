'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAIAssistant } from '@/lib/store/ai-assistant';
import { useFileSystem } from '@/lib/store/file-system';
import {
  Bot,
  Copy,
  FileCode,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function AIAssistant() {
  const { messages, isLoading, generateResponse, clearMessages } = useAIAssistant();
  const { createFile } = useFileSystem();
  const [input, setInput] = React.useState('');
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      const prompt = input.trim();
      setInput('');
      await generateResponse(prompt);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
  };

  const handleInsertCode = (code: string, filename?: string) => {
    if (filename) {
      createFile(null, filename, code);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <span className="font-medium text-sm">AI Assistant</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={clearMessages}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1">
        <div className="p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-3',
                message.role === 'user' ? 'flex-row-reverse' : ''
              )}
            >
              <div
                className={cn(
                  'flex-shrink-0 size-8 rounded-full flex items-center justify-center',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                )}
              >
                {message.role === 'user' ? (
                  <User className="size-4" />
                ) : (
                  <Bot className="size-4" />
                )}
              </div>
              <div
                className={cn(
                  'flex-1 space-y-2',
                  message.role === 'user' ? 'text-right' : ''
                )}
              >
                <div
                  className={cn(
                    'inline-block rounded-lg px-3 py-2 text-sm',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>

                {/* Code Blocks */}
                {message.codeBlocks?.map((block, index) => (
                  <div
                    key={index}
                    className="rounded-lg border bg-muted/50 overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/80">
                      <span className="text-xs font-medium">
                        {block.filename || block.language}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleCopyCode(block.code)}
                        >
                          <Copy className="size-3" />
                        </Button>
                        {block.filename && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => handleInsertCode(block.code, block.filename)}
                          >
                            <FileCode className="size-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <pre className="p-3 overflow-x-auto text-xs">
                      <code>{block.code}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3">
              <div className="size-8 rounded-full bg-muted flex items-center justify-center">
                <Bot className="size-4" />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Thinking...
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-t flex gap-2 overflow-x-auto">
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs whitespace-nowrap"
          onClick={() => generateResponse('Create a React component')}
          disabled={isLoading}
        >
          Create Component
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs whitespace-nowrap"
          onClick={() => generateResponse('Create an API route')}
          disabled={isLoading}
        >
          Create API
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs whitespace-nowrap"
          onClick={() => generateResponse('Fix bug in my code')}
          disabled={isLoading}
        >
          Fix Bug
        </Button>
      </div>

      {/* Input */}
      <div className="p-4 border-t">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about coding..."
            className="flex-1 px-3 py-2 text-sm rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={isLoading}
          />
          <Button type="submit" size="sm" disabled={isLoading || !input.trim()}>
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
