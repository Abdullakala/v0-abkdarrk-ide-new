import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface GitCommit {
  id: string;
  message: string;
  author: string;
  date: Date;
  files: string[];
}

export interface GitBranch {
  name: string;
  isActive: boolean;
  lastCommit?: string;
}

export interface GitChange {
  id: string;
  filename: string;
  status: 'modified' | 'added' | 'deleted' | 'renamed';
  staged: boolean;
}

export interface GitState {
  isInitialized: boolean;
  currentBranch: string;
  branches: GitBranch[];
  commits: GitCommit[];
  changes: GitChange[];
  remoteUrl: string;
  
  // Actions
  initRepo: () => void;
  createBranch: (name: string) => void;
  switchBranch: (name: string) => void;
  deleteBranch: (name: string) => void;
  stageFile: (fileId: string) => void;
  unstageFile: (fileId: string) => void;
  stageAll: () => void;
  unstageAll: () => void;
  commit: (message: string) => void;
  addChange: (filename: string, status: GitChange['status']) => void;
  discardChange: (fileId: string) => void;
  setRemoteUrl: (url: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const initialCommits: GitCommit[] = [
  {
    id: 'init',
    message: 'Initial commit',
    author: 'v0 IDE',
    date: new Date(Date.now() - 86400000 * 2),
    files: ['package.json', 'README.md'],
  },
  {
    id: 'feat-1',
    message: 'Add basic project structure',
    author: 'v0 IDE',
    date: new Date(Date.now() - 86400000),
    files: ['src/App.tsx', 'src/index.css'],
  },
];

const initialChanges: GitChange[] = [
  { id: '1', filename: 'src/App.tsx', status: 'modified', staged: false },
  { id: '2', filename: 'src/components/Button.tsx', status: 'added', staged: false },
];

export const useGit = create<GitState>()(
  devtools((set, get) => ({
    isInitialized: true,
    currentBranch: 'main',
    branches: [
      { name: 'main', isActive: true, lastCommit: 'feat-1' },
      { name: 'develop', isActive: false, lastCommit: 'init' },
    ],
    commits: initialCommits,
    changes: initialChanges,
    remoteUrl: 'https://github.com/user/project.git',

    initRepo: () => {
      set({
        isInitialized: true,
        currentBranch: 'main',
        branches: [{ name: 'main', isActive: true }],
        commits: [{
          id: generateId(),
          message: 'Initial commit',
          author: 'v0 IDE',
          date: new Date(),
          files: [],
        }],
        changes: [],
      });
    },

    createBranch: (name) => {
      set((state) => ({
        branches: [...state.branches, { name, isActive: false }],
      }));
    },

    switchBranch: (name) => {
      set((state) => ({
        branches: state.branches.map((b) => ({
          ...b,
          isActive: b.name === name,
        })),
        currentBranch: name,
      }));
    },

    deleteBranch: (name) => {
      const { currentBranch } = get();
      if (name === currentBranch) return;
      set((state) => ({
        branches: state.branches.filter((b) => b.name !== name),
      }));
    },

    stageFile: (fileId) => {
      set((state) => ({
        changes: state.changes.map((c) =>
          c.id === fileId ? { ...c, staged: true } : c
        ),
      }));
    },

    unstageFile: (fileId) => {
      set((state) => ({
        changes: state.changes.map((c) =>
          c.id === fileId ? { ...c, staged: false } : c
        ),
      }));
    },

    stageAll: () => {
      set((state) => ({
        changes: state.changes.map((c) => ({ ...c, staged: true })),
      }));
    },

    unstageAll: () => {
      set((state) => ({
        changes: state.changes.map((c) => ({ ...c, staged: false })),
      }));
    },

    commit: (message) => {
      const { changes, currentBranch } = get();
      const stagedChanges = changes.filter((c) => c.staged);
      
      if (stagedChanges.length === 0) return;

      const newCommit: GitCommit = {
        id: generateId(),
        message,
        author: 'v0 IDE User',
        date: new Date(),
        files: stagedChanges.map((c) => c.filename),
      };

      set((state) => ({
        commits: [newCommit, ...state.commits],
        changes: state.changes.filter((c) => !c.staged),
        branches: state.branches.map((b) =>
          b.name === currentBranch ? { ...b, lastCommit: newCommit.id } : b
        ),
      }));
    },

    addChange: (filename, status) => {
      const { changes } = get();
      const existing = changes.find((c) => c.filename === filename);
      
      if (existing) {
        set((state) => ({
          changes: state.changes.map((c) =>
            c.filename === filename ? { ...c, status } : c
          ),
        }));
      } else {
        set((state) => ({
          changes: [...state.changes, {
            id: generateId(),
            filename,
            status,
            staged: false,
          }],
        }));
      }
    },

    discardChange: (fileId) => {
      set((state) => ({
        changes: state.changes.filter((c) => c.id !== fileId),
      }));
    },

    setRemoteUrl: (url) => {
      set({ remoteUrl: url });
    },
  }))
);
