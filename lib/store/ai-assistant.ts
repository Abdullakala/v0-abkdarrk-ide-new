import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  codeBlocks?: CodeBlock[];
}

export interface CodeBlock {
  language: string;
  code: string;
  filename?: string;
}

export interface AIAssistantState {
  messages: AIMessage[];
  isLoading: boolean;
  currentModel: string;
  
  // Actions
  addMessage: (role: 'user' | 'assistant', content: string, codeBlocks?: CodeBlock[]) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;
  setModel: (model: string) => void;
  generateResponse: (prompt: string) => Promise<void>;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// AI Response Templates for different coding scenarios
const aiResponses: Record<string, { content: string; codeBlocks?: CodeBlock[] }> = {
  'create component': {
    content: 'Here is a React component for you:',
    codeBlocks: [{
      language: 'typescript',
      filename: 'MyComponent.tsx',
      code: `import React from 'react';

interface Props {
  title: string;
  children: React.ReactNode;
}

export function MyComponent({ title, children }: Props) {
  return (
    <div className="p-4 rounded-lg border bg-card">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2">{children}</div>
    </div>
  );
}`
    }]
  },
  'create api': {
    content: 'Here is an API route handler:',
    codeBlocks: [{
      language: 'typescript',
      filename: 'route.ts',
      code: `import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const data = { message: 'Hello from API' };
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Process the data
    return NextResponse.json({ success: true, data: body });
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}`
    }]
  },
  'fix bug': {
    content: 'I analyzed the code and found a potential issue. Here is the fix:',
    codeBlocks: [{
      language: 'typescript',
      filename: 'fix.ts',
      code: `// The issue was with the async handling
// Changed from:
// const data = fetchData();

// To:
const data = await fetchData();

// Make sure the parent function is async`
    }]
  },
  'default': {
    content: 'I can help you with:\n- Creating React components\n- Writing API routes\n- Debugging code\n- Explaining concepts\n- Optimizing performance\n\nJust describe what you need!',
  }
};

export const useAIAssistant = create<AIAssistantState>()(
  devtools((set, get) => ({
    messages: [
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I am your AI coding assistant. I can help you write code, debug issues, explain concepts, and more. What would you like to build today?',
        timestamp: new Date(),
      }
    ],
    isLoading: false,
    currentModel: 'gpt-4',

    addMessage: (role, content, codeBlocks) => {
      const newMessage: AIMessage = {
        id: generateId(),
        role,
        content,
        timestamp: new Date(),
        codeBlocks,
      };
      set((state) => ({
        messages: [...state.messages, newMessage],
      }));
    },

    clearMessages: () => {
      set({
        messages: [{
          id: 'welcome',
          role: 'assistant',
          content: 'Chat cleared. How can I help you?',
          timestamp: new Date(),
        }],
      });
    },

    setLoading: (loading) => {
      set({ isLoading: loading });
    },

    setModel: (model) => {
      set({ currentModel: model });
    },

    generateResponse: async (prompt) => {
      const { addMessage, setLoading } = get();
      
      // Add user message
      addMessage('user', prompt);
      setLoading(true);

      // Simulate AI response delay
      await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

      // Find matching response
      const lowerPrompt = prompt.toLowerCase();
      let response = aiResponses['default'];
      
      if (lowerPrompt.includes('component') || lowerPrompt.includes('create')) {
        response = aiResponses['create component'];
      } else if (lowerPrompt.includes('api') || lowerPrompt.includes('route')) {
        response = aiResponses['create api'];
      } else if (lowerPrompt.includes('bug') || lowerPrompt.includes('fix') || lowerPrompt.includes('error')) {
        response = aiResponses['fix bug'];
      }

      addMessage('assistant', response.content, response.codeBlocks);
      setLoading(false);
    },
  }))
);
