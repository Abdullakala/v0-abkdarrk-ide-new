'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFileSystem } from '@/lib/store/file-system';
import { Copy, Plus, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TerminalMessage {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info';
  content: string;
  timestamp: Date;
}

interface TerminalTab {
  id: string;
  name: string;
  cwd: string;
  messages: TerminalMessage[];
}

// Simulated file system for Linux commands
const virtualFS: Record<string, string[]> = {
  '/': ['home', 'var', 'etc', 'usr', 'tmp'],
  '/home': ['user'],
  '/home/user': ['projects', 'documents', '.bashrc', '.profile'],
  '/home/user/projects': ['v0-ide', 'my-app'],
  '/home/user/projects/v0-ide': ['src', 'package.json', 'README.md', 'node_modules'],
  '/home/user/projects/v0-ide/src': ['App.tsx', 'index.css', 'components'],
  '/var': ['log', 'cache'],
  '/etc': ['hosts', 'passwd', 'nginx'],
  '/usr': ['bin', 'lib', 'local'],
  '/tmp': [],
};

const fileContents: Record<string, string> = {
  '/home/user/.bashrc': '# .bashrc\nexport PATH=$PATH:/usr/local/bin\nalias ll="ls -la"\nalias cls="clear"',
  '/home/user/projects/v0-ide/package.json': '{\n  "name": "v0-ide",\n  "version": "1.0.0",\n  "scripts": {\n    "dev": "next dev",\n    "build": "next build"\n  }\n}',
  '/home/user/projects/v0-ide/README.md': '# v0 IDE\n\nA powerful web-based IDE built with Next.js',
  '/etc/hosts': '127.0.0.1 localhost\n::1 localhost',
};

export function Terminal() {
  const { files } = useFileSystem();
  const [tabs, setTabs] = React.useState<TerminalTab[]>([
    {
      id: 'main',
      name: 'bash',
      cwd: '/home/user/projects/v0-ide',
      messages: [
        {
          id: 'welcome',
          type: 'info',
          content: 'v0 IDE Terminal v1.0.0 - Linux Shell Emulator\nType "help" for available commands.\n',
          timestamp: new Date(),
        },
      ],
    },
  ]);
  const [activeTab, setActiveTab] = React.useState('main');
  const [input, setInput] = React.useState('');
  const [commandHistory, setCommandHistory] = React.useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = React.useState(-1);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const currentTab = tabs.find((t) => t.id === activeTab)!;

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentTab?.messages]);

  const addMessage = (type: TerminalMessage['type'], content: string) => {
    const newMessage: TerminalMessage = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content,
      timestamp: new Date(),
    };
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab
          ? { ...tab, messages: [...tab.messages, newMessage] }
          : tab
      )
    );
  };

  const setCwd = (newCwd: string) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab ? { ...tab, cwd: newCwd } : tab
      )
    );
  };

  const resolvePath = (path: string, cwd: string): string => {
    if (path.startsWith('/')) return path;
    if (path === '..') {
      const parts = cwd.split('/').filter(Boolean);
      parts.pop();
      return '/' + parts.join('/') || '/';
    }
    if (path === '.') return cwd;
    return cwd === '/' ? `/${path}` : `${cwd}/${path}`;
  };

  const executeCommand = (cmd: string) => {
    const parts = cmd.trim().split(/\s+/);
    const command = parts[0];
    const args = parts.slice(1);
    const cwd = currentTab.cwd;

    addMessage('input', `${cwd.replace('/home/user', '~')} $ ${cmd}`);

    if (!command) return;

    // Add to history
    setCommandHistory((prev) => [...prev.filter((c) => c !== cmd), cmd]);
    setHistoryIndex(-1);

    switch (command) {
      case 'help':
        addMessage('output', `Available commands:
  help              Show this help message
  clear / cls       Clear terminal
  pwd               Print working directory
  cd <dir>          Change directory
  ls [-la]          List directory contents
  cat <file>        Display file contents
  mkdir <dir>       Create directory
  touch <file>      Create empty file
  rm <file>         Remove file
  echo <text>       Print text
  whoami            Print current user
  date              Print current date
  uname [-a]        Print system information
  env               Print environment variables
  history           Show command history
  exit              Close terminal tab
  
  npm / pnpm / yarn Package manager commands
  node              Run Node.js
  git               Git commands`);
        break;

      case 'clear':
      case 'cls':
        setTabs((prev) =>
          prev.map((tab) =>
            tab.id === activeTab ? { ...tab, messages: [] } : tab
          )
        );
        break;

      case 'pwd':
        addMessage('output', cwd);
        break;

      case 'cd':
        const target = args[0] || '/home/user';
        const newPath = resolvePath(target, cwd);
        if (virtualFS[newPath] !== undefined || newPath === '/home/user') {
          setCwd(newPath);
        } else {
          addMessage('error', `cd: ${target}: No such file or directory`);
        }
        break;

      case 'ls':
        const lsPath = args.find((a) => !a.startsWith('-')) || cwd;
        const resolvedLsPath = resolvePath(lsPath, cwd);
        const showAll = args.includes('-a') || args.includes('-la') || args.includes('-al');
        const showLong = args.includes('-l') || args.includes('-la') || args.includes('-al');
        
        const contents = virtualFS[resolvedLsPath];
        if (contents !== undefined) {
          let output = '';
          if (showAll) {
            output += showLong ? 'drwxr-xr-x  2 user user 4096 Jan  1 12:00 .\ndrwxr-xr-x  2 user user 4096 Jan  1 12:00 ..\n' : '.  ..  ';
          }
          if (showLong) {
            output += contents.map((f) => `${f.includes('.') ? '-rw-r--r--' : 'drwxr-xr-x'}  1 user user ${Math.floor(Math.random() * 10000)} Jan  1 12:00 ${f}`).join('\n');
          } else {
            output += contents.join('  ');
          }
          addMessage('output', output || '(empty directory)');
        } else {
          addMessage('error', `ls: cannot access '${lsPath}': No such file or directory`);
        }
        break;

      case 'cat':
        if (!args[0]) {
          addMessage('error', 'cat: missing operand');
        } else {
          const filePath = resolvePath(args[0], cwd);
          const content = fileContents[filePath];
          if (content) {
            addMessage('output', content);
          } else {
            addMessage('error', `cat: ${args[0]}: No such file or directory`);
          }
        }
        break;

      case 'mkdir':
        if (!args[0]) {
          addMessage('error', 'mkdir: missing operand');
        } else {
          addMessage('success', `Created directory: ${args[0]}`);
        }
        break;

      case 'touch':
        if (!args[0]) {
          addMessage('error', 'touch: missing file operand');
        } else {
          addMessage('success', `Created file: ${args[0]}`);
        }
        break;

      case 'rm':
        if (!args[0]) {
          addMessage('error', 'rm: missing operand');
        } else {
          addMessage('success', `Removed: ${args[0]}`);
        }
        break;

      case 'echo':
        addMessage('output', args.join(' '));
        break;

      case 'whoami':
        addMessage('output', 'user');
        break;

      case 'date':
        addMessage('output', new Date().toString());
        break;

      case 'uname':
        if (args.includes('-a')) {
          addMessage('output', 'Linux v0-ide 5.15.0-generic #1 SMP x86_64 GNU/Linux');
        } else {
          addMessage('output', 'Linux');
        }
        break;

      case 'env':
        addMessage('output', `USER=user
HOME=/home/user
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin
PWD=${cwd}
LANG=en_US.UTF-8
TERM=xterm-256color
NODE_VERSION=20.0.0`);
        break;

      case 'history':
        addMessage('output', commandHistory.map((c, i) => `  ${i + 1}  ${c}`).join('\n') || 'No commands in history');
        break;

      case 'exit':
        if (tabs.length > 1) {
          const newTabs = tabs.filter((t) => t.id !== activeTab);
          setTabs(newTabs);
          setActiveTab(newTabs[0].id);
        } else {
          addMessage('info', 'Cannot close last terminal tab');
        }
        break;

      case 'npm':
      case 'pnpm':
      case 'yarn':
        const pkgCmd = args[0];
        if (pkgCmd === 'install' || pkgCmd === 'i') {
          addMessage('info', `${command} ${args.join(' ')}\nInstalling dependencies...`);
          setTimeout(() => addMessage('success', 'Dependencies installed successfully!'), 1000);
        } else if (pkgCmd === 'run') {
          const script = args[1];
          if (script === 'dev') {
            addMessage('info', '> next dev\nStarting development server...');
            setTimeout(() => addMessage('success', 'Ready on http://localhost:3000'), 1500);
          } else if (script === 'build') {
            addMessage('info', '> next build\nCreating optimized production build...');
            setTimeout(() => addMessage('success', 'Build completed successfully!'), 2000);
          } else {
            addMessage('error', `Script "${script}" not found`);
          }
        } else {
          addMessage('output', `${command} v9.0.0`);
        }
        break;

      case 'node':
        if (args[0] === '-v' || args[0] === '--version') {
          addMessage('output', 'v20.0.0');
        } else if (args[0] === '-e') {
          try {
            const result = eval(args.slice(1).join(' '));
            addMessage('output', String(result));
          } catch {
            addMessage('error', 'SyntaxError: Invalid expression');
          }
        } else {
          addMessage('output', 'Welcome to Node.js v20.0.0\nType ".help" for more information.');
        }
        break;

      case 'git':
        const gitCmd = args[0];
        if (gitCmd === 'status') {
          addMessage('output', `On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  modified:   src/App.tsx

Untracked files:
  src/components/NewComponent.tsx`);
        } else if (gitCmd === 'log') {
          addMessage('output', `commit abc1234 (HEAD -> main)
Author: User <user@example.com>
Date:   ${new Date().toDateString()}

    Initial commit`);
        } else if (gitCmd === 'branch') {
          addMessage('output', '* main\n  develop');
        } else {
          addMessage('output', `git version 2.40.0`);
        }
        break;

      default:
        addMessage('error', `${command}: command not found`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      executeCommand(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab completion
      const parts = input.split(' ');
      const last = parts[parts.length - 1];
      const contents = virtualFS[currentTab.cwd] || [];
      const match = contents.find((c) => c.startsWith(last));
      if (match) {
        parts[parts.length - 1] = match;
        setInput(parts.join(' '));
      }
    }
  };

  const addNewTab = () => {
    const newTab: TerminalTab = {
      id: Math.random().toString(36).substr(2, 9),
      name: `bash-${tabs.length + 1}`,
      cwd: '/home/user/projects/v0-ide',
      messages: [{
        id: 'welcome',
        type: 'info',
        content: 'New terminal session started.\n',
        timestamp: new Date(),
      }],
    };
    setTabs([...tabs, newTab]);
    setActiveTab(newTab.id);
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm">
      {/* Tabs */}
      <div className="flex items-center bg-[#252526] border-b border-[#3c3c3c]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 text-xs border-r border-[#3c3c3c]',
              activeTab === tab.id ? 'bg-[#1e1e1e] text-white' : 'text-[#969696] hover:bg-[#2d2d2d]'
            )}
          >
            <span>{tab.name}</span>
            {tabs.length > 1 && (
              <X
                className="size-3 hover:text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  const newTabs = tabs.filter((t) => t.id !== tab.id);
                  setTabs(newTabs);
                  if (activeTab === tab.id) {
                    setActiveTab(newTabs[0].id);
                  }
                }}
              />
            )}
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-[#969696] hover:text-white hover:bg-[#2d2d2d]"
          onClick={addNewTab}
        >
          <Plus className="size-4" />
        </Button>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1">
        <div className="p-3 space-y-1">
          {currentTab.messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'whitespace-pre-wrap',
                msg.type === 'error' && 'text-red-400',
                msg.type === 'success' && 'text-green-400',
                msg.type === 'info' && 'text-blue-400',
                msg.type === 'input' && 'text-[#569cd6]'
              )}
            >
              {msg.content}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-[#3c3c3c] p-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <span className="text-[#569cd6]">
            {currentTab.cwd.replace('/home/user', '~')} $
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter command..."
            className="flex-1 bg-transparent outline-none text-white placeholder:text-[#5a5a5a]"
            autoFocus
          />
        </form>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-1.5 border-t border-[#3c3c3c] bg-[#252526] text-xs text-[#969696]">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1 text-[#969696] hover:text-white hover:bg-[#2d2d2d]"
          onClick={() => setTabs((prev) =>
            prev.map((tab) =>
              tab.id === activeTab ? { ...tab, messages: [] } : tab
            )
          )}
        >
          <Trash2 className="size-3" />
          Clear
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1 text-[#969696] hover:text-white hover:bg-[#2d2d2d]"
          onClick={() => {
            const text = currentTab.messages.map((m) => m.content).join('\n');
            navigator.clipboard.writeText(text);
          }}
        >
          <Copy className="size-3" />
          Copy
        </Button>
        <span className="ml-auto">bash</span>
      </div>
    </div>
  );
}
