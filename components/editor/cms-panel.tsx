'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCMS } from '@/lib/store/cms';
import {
  Archive,
  ChevronDown,
  ChevronRight,
  Edit,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  LayoutGrid,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function CMSPanel() {
  const {
    collections,
    currentCollection,
    currentItem,
    searchQuery,
    setCurrentCollection,
    setCurrentItem,
    setSearchQuery,
    createItem,
    deleteItem,
    publishItem,
    unpublishItem,
  } = useCMS();

  const [isCreating, setIsCreating] = React.useState(false);
  const [newItemTitle, setNewItemTitle] = React.useState('');

  const activeCollection = collections.find((c) => c.id === currentCollection);
  const activeItem = activeCollection?.items.find((i) => i.id === currentItem);

  const filteredItems = activeCollection?.items.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateItem = () => {
    if (newItemTitle.trim() && currentCollection) {
      createItem(currentCollection, {
        title: newItemTitle.trim(),
        slug: '',
        type: 'page',
        status: 'draft',
        content: '',
        metadata: {},
        author: 'User',
        tags: [],
      });
      setNewItemTitle('');
      setIsCreating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/10 text-green-500';
      case 'draft':
        return 'bg-yellow-500/10 text-yellow-600';
      case 'archived':
        return 'bg-gray-500/10 text-gray-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-2">
          <LayoutGrid className="size-4" />
          <span className="font-medium text-sm">Content Manager</span>
        </div>
      </div>

      {/* Collections / Items View */}
      {!currentCollection ? (
        // Collections List
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Collections</h3>
            {collections.map((collection) => (
              <button
                key={collection.id}
                onClick={() => setCurrentCollection(collection.id)}
                className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left"
              >
                <FolderOpen className="size-5 text-primary" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{collection.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {collection.items.length} items - {collection.description}
                  </div>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </ScrollArea>
      ) : !currentItem ? (
        // Items List
        <>
          <div className="p-3 border-b space-y-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentCollection(null)}
                className="text-sm text-primary hover:underline"
              >
                Collections
              </button>
              <ChevronRight className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">{activeCollection?.name}</span>
            </div>
            
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items..."
                  className="w-full pl-8 pr-3 py-1.5 text-sm border rounded bg-background"
                />
              </div>
              <Button size="sm" onClick={() => setIsCreating(true)}>
                <Plus className="size-4" />
              </Button>
            </div>

            {isCreating && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder="New item title..."
                  className="flex-1 px-3 py-1.5 text-sm border rounded bg-background"
                  autoFocus
                />
                <Button size="sm" onClick={handleCreateItem}>Create</Button>
                <Button size="sm" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
              </div>
            )}
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {filteredItems?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No items found</p>
                </div>
              ) : (
                filteredItems?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
                  >
                    <FileText className="size-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <button
                        onClick={() => setCurrentItem(item.id)}
                        className="font-medium text-sm hover:underline text-left truncate block w-full"
                      >
                        {item.title}
                      </button>
                      <div className="text-xs text-muted-foreground">
                        /{item.slug} - Updated {item.updatedAt.toLocaleDateString()}
                      </div>
                    </div>
                    <span className={cn('px-2 py-0.5 text-xs rounded-full', getStatusColor(item.status))}>
                      {item.status}
                    </span>
                    <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => setCurrentItem(item.id)}
                      >
                        <Edit className="size-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-red-500"
                        onClick={() => deleteItem(currentCollection!, item.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </>
      ) : (
        // Item Editor
        <>
          <div className="p-3 border-b">
            <div className="flex items-center gap-2 text-sm">
              <button
                onClick={() => setCurrentCollection(null)}
                className="text-primary hover:underline"
              >
                Collections
              </button>
              <ChevronRight className="size-4 text-muted-foreground" />
              <button
                onClick={() => setCurrentItem(null)}
                className="text-primary hover:underline"
              >
                {activeCollection?.name}
              </button>
              <ChevronRight className="size-4 text-muted-foreground" />
              <span className="font-medium truncate">{activeItem?.title}</span>
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{activeItem?.title}</h2>
                <span className={cn('px-2 py-1 text-xs rounded-full', getStatusColor(activeItem?.status || ''))}>
                  {activeItem?.status}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <input
                    type="text"
                    defaultValue={activeItem?.title}
                    className="w-full mt-1 px-3 py-2 text-sm border rounded bg-background"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Slug</label>
                  <input
                    type="text"
                    defaultValue={activeItem?.slug}
                    className="w-full mt-1 px-3 py-2 text-sm border rounded bg-background"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Content</label>
                  <textarea
                    defaultValue={activeItem?.content}
                    rows={8}
                    className="w-full mt-1 px-3 py-2 text-sm border rounded bg-background resize-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Tags</label>
                  <input
                    type="text"
                    defaultValue={activeItem?.tags.join(', ')}
                    placeholder="tag1, tag2, tag3"
                    className="w-full mt-1 px-3 py-2 text-sm border rounded bg-background"
                  />
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="border-t p-3 flex gap-2">
            <Button variant="outline" size="sm" className="gap-1">
              <Eye className="size-4" />
              Preview
            </Button>
            {activeItem?.status === 'published' ? (
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => unpublishItem(currentCollection!, currentItem!)}
              >
                <Archive className="size-4" />
                Unpublish
              </Button>
            ) : (
              <Button
                size="sm"
                className="gap-1"
                onClick={() => publishItem(currentCollection!, currentItem!)}
              >
                <Globe className="size-4" />
                Publish
              </Button>
            )}
            <Button size="sm" className="ml-auto">Save Changes</Button>
          </div>
        </>
      )}
    </div>
  );
}
