import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface PreviewState {
  isRunning: boolean;
  url: string;
  logs: LogEntry[];
  errors: ErrorEntry[];
  deviceMode: 'desktop' | 'tablet' | 'mobile';
  
  // Actions
  startPreview: () => void;
  stopPreview: () => void;
  addLog: (message: string, type: 'info' | 'warn' | 'error') => void;
  addError: (error: string, line?: number, file?: string) => void;
  clearLogs: () => void;
  setDeviceMode: (mode: 'desktop' | 'tablet' | 'mobile') => void;
}

export interface LogEntry {
  id: string;
  message: string;
  type: 'info' | 'warn' | 'error';
  timestamp: Date;
}

export interface ErrorEntry {
  id: string;
  error: string;
  line?: number;
  file?: string;
  timestamp: Date;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const usePreview = create<PreviewState>()(
  devtools((set, get) => ({
    isRunning: false,
    url: '',
    logs: [],
    errors: [],
    deviceMode: 'desktop',

    startPreview: () => {
      const { addLog } = get();
      set({ isRunning: true, url: 'preview://localhost:3000' });
      addLog('Development server starting...', 'info');
      
      setTimeout(() => {
        addLog('Compiling...', 'info');
      }, 500);
      
      setTimeout(() => {
        addLog('Compiled successfully!', 'info');
        addLog('Ready on http://localhost:3000', 'info');
      }, 1500);
    },

    stopPreview: () => {
      const { addLog } = get();
      set({ isRunning: false, url: '' });
      addLog('Server stopped', 'info');
    },

    addLog: (message, type) => {
      const newLog: LogEntry = {
        id: generateId(),
        message,
        type,
        timestamp: new Date(),
      };
      set((state) => ({
        logs: [...state.logs.slice(-100), newLog],
      }));
    },

    addError: (error, line, file) => {
      const newError: ErrorEntry = {
        id: generateId(),
        error,
        line,
        file,
        timestamp: new Date(),
      };
      set((state) => ({
        errors: [...state.errors, newError],
      }));
    },

    clearLogs: () => {
      set({ logs: [], errors: [] });
    },

    setDeviceMode: (mode) => {
      set({ deviceMode: mode });
    },
  }))
);
