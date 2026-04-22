import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: string;
  dueDate?: Date;
  labels: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'completed';
  tasks: Task[];
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectState {
  projects: Project[];
  currentProject: string | null;
  currentTask: string | null;
  filter: {
    status: Task['status'] | 'all';
    priority: Task['priority'] | 'all';
  };
  
  // Project Actions
  createProject: (name: string, description: string) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setCurrentProject: (id: string | null) => void;
  
  // Task Actions
  createTask: (projectId: string, task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (projectId: string, taskId: string, updates: Partial<Task>) => void;
  deleteTask: (projectId: string, taskId: string) => void;
  moveTask: (projectId: string, taskId: string, status: Task['status']) => void;
  setCurrentTask: (id: string | null) => void;
  
  // Filter Actions
  setFilter: (filter: Partial<ProjectState['filter']>) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const initialProjects: Project[] = [
  {
    id: 'default',
    name: 'v0 IDE Project',
    description: 'Main development project for v0 IDE',
    status: 'active',
    members: ['User', 'AI Assistant'],
    createdAt: new Date(Date.now() - 86400000 * 14),
    updatedAt: new Date(),
    tasks: [
      {
        id: 'task-1',
        title: 'Setup project structure',
        description: 'Initialize the project with proper folder structure and configurations',
        status: 'done',
        priority: 'high',
        assignee: 'User',
        labels: ['setup', 'infrastructure'],
        createdAt: new Date(Date.now() - 86400000 * 10),
        updatedAt: new Date(Date.now() - 86400000 * 8),
      },
      {
        id: 'task-2',
        title: 'Implement file explorer',
        description: 'Create a file tree component with create, delete, and rename functionality',
        status: 'done',
        priority: 'high',
        assignee: 'User',
        labels: ['feature', 'ui'],
        createdAt: new Date(Date.now() - 86400000 * 7),
        updatedAt: new Date(Date.now() - 86400000 * 5),
      },
      {
        id: 'task-3',
        title: 'Add Monaco editor integration',
        description: 'Integrate Monaco editor with syntax highlighting and IntelliSense',
        status: 'in-progress',
        priority: 'high',
        assignee: 'AI Assistant',
        labels: ['feature', 'editor'],
        createdAt: new Date(Date.now() - 86400000 * 5),
        updatedAt: new Date(),
      },
      {
        id: 'task-4',
        title: 'Build AI assistant panel',
        description: 'Create chat interface for AI coding assistance',
        status: 'in-progress',
        priority: 'medium',
        labels: ['feature', 'ai'],
        createdAt: new Date(Date.now() - 86400000 * 3),
        updatedAt: new Date(),
      },
      {
        id: 'task-5',
        title: 'Implement live preview',
        description: 'Add real-time preview functionality for React components',
        status: 'todo',
        priority: 'medium',
        labels: ['feature', 'preview'],
        createdAt: new Date(Date.now() - 86400000 * 2),
        updatedAt: new Date(Date.now() - 86400000 * 2),
      },
      {
        id: 'task-6',
        title: 'Add dark mode support',
        description: 'Implement theme switching with proper persistence',
        status: 'todo',
        priority: 'low',
        labels: ['enhancement', 'ui'],
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000),
      },
    ],
  },
];

export const useProjects = create<ProjectState>()(
  devtools((set, get) => ({
    projects: initialProjects,
    currentProject: 'default',
    currentTask: null,
    filter: {
      status: 'all',
      priority: 'all',
    },

    createProject: (name, description) => {
      const newProject: Project = {
        id: generateId(),
        name,
        description,
        status: 'active',
        tasks: [],
        members: ['User'],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      set((state) => ({
        projects: [...state.projects, newProject],
      }));
    },

    updateProject: (id, updates) => {
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
        ),
      }));
    },

    deleteProject: (id) => {
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        currentProject: state.currentProject === id ? null : state.currentProject,
      }));
    },

    setCurrentProject: (id) => {
      set({ currentProject: id, currentTask: null });
    },

    createTask: (projectId, task) => {
      const newTask: Task = {
        ...task,
        id: generateId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, tasks: [...p.tasks, newTask], updatedAt: new Date() }
            : p
        ),
      }));
    },

    updateTask: (projectId, taskId, updates) => {
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                tasks: p.tasks.map((t) =>
                  t.id === taskId ? { ...t, ...updates, updatedAt: new Date() } : t
                ),
                updatedAt: new Date(),
              }
            : p
        ),
      }));
    },

    deleteTask: (projectId, taskId) => {
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) }
            : p
        ),
        currentTask: state.currentTask === taskId ? null : state.currentTask,
      }));
    },

    moveTask: (projectId, taskId, status) => {
      const { updateTask } = get();
      updateTask(projectId, taskId, { status });
    },

    setCurrentTask: (id) => {
      set({ currentTask: id });
    },

    setFilter: (filter) => {
      set((state) => ({
        filter: { ...state.filter, ...filter },
      }));
    },
  }))
);
