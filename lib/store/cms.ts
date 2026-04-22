import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface ContentItem {
  id: string;
  title: string;
  slug: string;
  type: 'page' | 'post' | 'component' | 'asset';
  status: 'draft' | 'published' | 'archived';
  content: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  author: string;
  tags: string[];
}

export interface ContentCollection {
  id: string;
  name: string;
  description: string;
  schema: ContentSchema[];
  items: ContentItem[];
}

export interface ContentSchema {
  name: string;
  type: 'text' | 'richtext' | 'number' | 'boolean' | 'date' | 'image' | 'reference';
  required: boolean;
}

export interface CMSState {
  collections: ContentCollection[];
  currentCollection: string | null;
  currentItem: string | null;
  searchQuery: string;
  
  // Actions
  createCollection: (name: string, description: string, schema: ContentSchema[]) => void;
  deleteCollection: (id: string) => void;
  createItem: (collectionId: string, item: Omit<ContentItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateItem: (collectionId: string, itemId: string, updates: Partial<ContentItem>) => void;
  deleteItem: (collectionId: string, itemId: string) => void;
  publishItem: (collectionId: string, itemId: string) => void;
  unpublishItem: (collectionId: string, itemId: string) => void;
  setCurrentCollection: (id: string | null) => void;
  setCurrentItem: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);
const generateSlug = (title: string) => title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

const initialCollections: ContentCollection[] = [
  {
    id: 'pages',
    name: 'Pages',
    description: 'Website pages',
    schema: [
      { name: 'title', type: 'text', required: true },
      { name: 'content', type: 'richtext', required: true },
      { name: 'description', type: 'text', required: false },
    ],
    items: [
      {
        id: 'home',
        title: 'Home',
        slug: 'home',
        type: 'page',
        status: 'published',
        content: '<h1>Welcome to our website</h1><p>This is the homepage content.</p>',
        metadata: { layout: 'default' },
        createdAt: new Date(Date.now() - 86400000 * 7),
        updatedAt: new Date(Date.now() - 86400000),
        author: 'Admin',
        tags: ['main', 'featured'],
      },
      {
        id: 'about',
        title: 'About Us',
        slug: 'about',
        type: 'page',
        status: 'published',
        content: '<h1>About Us</h1><p>Learn more about our company.</p>',
        metadata: { layout: 'default' },
        createdAt: new Date(Date.now() - 86400000 * 5),
        updatedAt: new Date(Date.now() - 86400000 * 2),
        author: 'Admin',
        tags: ['info'],
      },
    ],
  },
  {
    id: 'posts',
    name: 'Blog Posts',
    description: 'Blog articles and news',
    schema: [
      { name: 'title', type: 'text', required: true },
      { name: 'content', type: 'richtext', required: true },
      { name: 'excerpt', type: 'text', required: false },
      { name: 'featuredImage', type: 'image', required: false },
    ],
    items: [
      {
        id: 'first-post',
        title: 'Getting Started with v0 IDE',
        slug: 'getting-started',
        type: 'post',
        status: 'published',
        content: '<h1>Getting Started</h1><p>Learn how to use v0 IDE effectively.</p>',
        metadata: { category: 'tutorial' },
        createdAt: new Date(Date.now() - 86400000 * 3),
        updatedAt: new Date(),
        author: 'v0 Team',
        tags: ['tutorial', 'beginner'],
      },
    ],
  },
  {
    id: 'components',
    name: 'Components',
    description: 'Reusable UI components',
    schema: [
      { name: 'name', type: 'text', required: true },
      { name: 'code', type: 'richtext', required: true },
    ],
    items: [],
  },
];

export const useCMS = create<CMSState>()(
  devtools((set, get) => ({
    collections: initialCollections,
    currentCollection: null,
    currentItem: null,
    searchQuery: '',

    createCollection: (name, description, schema) => {
      const newCollection: ContentCollection = {
        id: generateId(),
        name,
        description,
        schema,
        items: [],
      };
      set((state) => ({
        collections: [...state.collections, newCollection],
      }));
    },

    deleteCollection: (id) => {
      set((state) => ({
        collections: state.collections.filter((c) => c.id !== id),
        currentCollection: state.currentCollection === id ? null : state.currentCollection,
      }));
    },

    createItem: (collectionId, item) => {
      const newItem: ContentItem = {
        ...item,
        id: generateId(),
        slug: generateSlug(item.title),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      set((state) => ({
        collections: state.collections.map((c) =>
          c.id === collectionId
            ? { ...c, items: [...c.items, newItem] }
            : c
        ),
      }));
    },

    updateItem: (collectionId, itemId, updates) => {
      set((state) => ({
        collections: state.collections.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                items: c.items.map((item) =>
                  item.id === itemId
                    ? { ...item, ...updates, updatedAt: new Date() }
                    : item
                ),
              }
            : c
        ),
      }));
    },

    deleteItem: (collectionId, itemId) => {
      set((state) => ({
        collections: state.collections.map((c) =>
          c.id === collectionId
            ? { ...c, items: c.items.filter((item) => item.id !== itemId) }
            : c
        ),
        currentItem: state.currentItem === itemId ? null : state.currentItem,
      }));
    },

    publishItem: (collectionId, itemId) => {
      const { updateItem } = get();
      updateItem(collectionId, itemId, { status: 'published' });
    },

    unpublishItem: (collectionId, itemId) => {
      const { updateItem } = get();
      updateItem(collectionId, itemId, { status: 'draft' });
    },

    setCurrentCollection: (id) => {
      set({ currentCollection: id, currentItem: null });
    },

    setCurrentItem: (id) => {
      set({ currentItem: id });
    },

    setSearchQuery: (query) => {
      set({ searchQuery: query });
    },
  }))
);
