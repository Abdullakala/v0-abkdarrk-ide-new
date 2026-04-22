'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, X } from 'lucide-react';

interface TerminalMessage {
  id: string;
  type: 'input' | 'output' | 'error';
  content: string;
  timestamp: Date;
}

export function Terminal() {
  const [messages, setMessages] = React.useState<TerminalMessage[]>([
    {
      id: '1',
      type: 'output',
      content: 'v0 IDE Terminal - Type "help" for available commands',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = React.useState('');
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleCommand = (cmd: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setMessages((prev) => [
      ...prev,
      {
        id,
        type: 'input',
        content: `$ ${cmd}`,
        timestamp: new Date(),
      },
    ]);

    // Simulate command execution
    setTimeout(() => {
      let output = '';
      if (cmd === 'help') {
        output = `Available commands:
  help          - Show this help message
  clear         - Clear terminal
  npm install   - Install dependencies
  npm run dev   - Start dev server
  npm run build - Build project`;
      } else if (cmd === 'clear') {
        setMessages([]);
        setInput('');
        return;
      } else if (cmd.startsWith('npm')) {
        output = `> ${cmd}\n[Process] Running in v0 IDE environment...`;
      } else {
        output = `command not found: ${cmd}`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substr(2, 9),
          type: output.includes('not found') ? 'error' : 'output',
          content: output,
          timestamp: new Date(),
        },
      ]);
    }, 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      handleCommand(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-green-400 font-mono text-sm">
      <ScrollArea ref={scrollRef} className="flex-1">
        <div className="p-4 space-y-2">
          {messages.map((msg) => (
            <div key={msg.id} className={msg.type === 'error' ? 'text-red-400' : ''}>
              {msg.content}
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="border-t border-green-900/50 p-4 space-y-2">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <span>$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter command..."
            className="flex-1 bg-transparent outline-none"
            autoFocus
          />
        </form>

        <div className="flex items-center gap-2 text-xs opacity-70">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 gap-1 text-green-400 hover:text-green-300"
            onClick={() => setMessages([])}
          >
            <Trash2 className="size-3" />
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
