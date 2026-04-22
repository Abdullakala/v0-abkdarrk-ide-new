'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useProjects, Task } from '@/lib/store/projects';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Filter,
  Kanban,
  List,
  MoreHorizontal,
  Plus,
  Search,
  Tag,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const statusConfig: Record<Task['status'], { label: string; color: string }> = {
  'todo': { label: 'To Do', color: 'bg-gray-500' },
  'in-progress': { label: 'In Progress', color: 'bg-blue-500' },
  'review': { label: 'Review', color: 'bg-yellow-500' },
  'done': { label: 'Done', color: 'bg-green-500' },
};

const priorityConfig: Record<Task['priority'], { label: string; color: string }> = {
  'low': { label: 'Low', color: 'text-gray-500' },
  'medium': { label: 'Medium', color: 'text-blue-500' },
  'high': { label: 'High', color: 'text-orange-500' },
  'urgent': { label: 'Urgent', color: 'text-red-500' },
};

export function ProjectPanel() {
  const {
    projects,
    currentProject,
    filter,
    createTask,
    moveTask,
    deleteTask,
    setFilter,
  } = useProjects();

  const [viewMode, setViewMode] = React.useState<'list' | 'kanban'>('kanban');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isCreating, setIsCreating] = React.useState(false);
  const [newTaskTitle, setNewTaskTitle] = React.useState('');

  const project = projects.find((p) => p.id === currentProject);

  const filteredTasks = project?.tasks.filter((task) => {
    if (filter.status !== 'all' && task.status !== filter.status) return false;
    if (filter.priority !== 'all' && task.priority !== filter.priority) return false;
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const tasksByStatus = {
    'todo': filteredTasks?.filter((t) => t.status === 'todo') || [],
    'in-progress': filteredTasks?.filter((t) => t.status === 'in-progress') || [],
    'review': filteredTasks?.filter((t) => t.status === 'review') || [],
    'done': filteredTasks?.filter((t) => t.status === 'done') || [],
  };

  const handleCreateTask = () => {
    if (newTaskTitle.trim() && currentProject) {
      createTask(currentProject, {
        title: newTaskTitle.trim(),
        description: '',
        status: 'todo',
        priority: 'medium',
        labels: [],
      });
      setNewTaskTitle('');
      setIsCreating(false);
    }
  };

  const TaskCard = ({ task }: { task: Task }) => (
    <div className="p-3 rounded-lg border bg-card hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-sm line-clamp-2">{task.title}</h4>
        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 shrink-0">
          <MoreHorizontal className="size-4" />
        </Button>
      </div>
      
      {task.description && (
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {task.labels.slice(0, 2).map((label) => (
          <span
            key={label}
            className="px-1.5 py-0.5 text-xs bg-primary/10 text-primary rounded"
          >
            {label}
          </span>
        ))}
        {task.labels.length > 2 && (
          <span className="text-xs text-muted-foreground">+{task.labels.length - 2}</span>
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-2 border-t">
        <div className="flex items-center gap-2">
          <span className={cn('text-xs font-medium', priorityConfig[task.priority].color)}>
            {priorityConfig[task.priority].label}
          </span>
        </div>
        {task.assignee && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <User className="size-3" />
            {task.assignee}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-2">
          <Kanban className="size-4" />
          <span className="font-medium text-sm">Project Tasks</span>
          {project && (
            <span className="text-xs text-muted-foreground">
              ({project.tasks.length} tasks)
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => setViewMode('list')}
          >
            <List className="size-4" />
          </Button>
          <Button
            variant={viewMode === 'kanban' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => setViewMode('kanban')}
          >
            <Kanban className="size-4" />
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-3 border-b space-y-2">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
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
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="New task title..."
              className="flex-1 px-3 py-1.5 text-sm border rounded bg-background"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTask()}
            />
            <Button size="sm" onClick={handleCreateTask}>Add</Button>
            <Button size="sm" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
          </div>
        )}

        <div className="flex gap-2 text-xs">
          <select
            value={filter.status}
            onChange={(e) => setFilter({ status: e.target.value as Task['status'] | 'all' })}
            className="px-2 py-1 border rounded bg-background"
          >
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>
          <select
            value={filter.priority}
            onChange={(e) => setFilter({ priority: e.target.value as Task['priority'] | 'all' })}
            className="px-2 py-1 border rounded bg-background"
          >
            <option value="all">All Priority</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        {viewMode === 'kanban' ? (
          // Kanban View
          <div className="flex gap-4 p-4 min-w-max">
            {(Object.keys(statusConfig) as Task['status'][]).map((status) => (
              <div key={status} className="w-64 shrink-0">
                <div className="flex items-center gap-2 mb-3">
                  <div className={cn('w-2 h-2 rounded-full', statusConfig[status].color)} />
                  <span className="font-medium text-sm">{statusConfig[status].label}</span>
                  <span className="text-xs text-muted-foreground">
                    ({tasksByStatus[status].length})
                  </span>
                </div>
                
                <div className="space-y-2">
                  {tasksByStatus[status].map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('taskId', task.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        const taskId = e.dataTransfer.getData('taskId');
                        if (taskId && currentProject) {
                          moveTask(currentProject, taskId, status);
                        }
                      }}
                    >
                      <TaskCard task={task} />
                    </div>
                  ))}
                  
                  {tasksByStatus[status].length === 0 && (
                    <div className="p-4 text-center text-sm text-muted-foreground border-2 border-dashed rounded-lg">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // List View
          <div className="p-4 space-y-2">
            {filteredTasks?.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50"
              >
                <button
                  onClick={() => currentProject && moveTask(currentProject, task.id, task.status === 'done' ? 'todo' : 'done')}
                  className="shrink-0"
                >
                  {task.status === 'done' ? (
                    <CheckCircle2 className="size-5 text-green-500" />
                  ) : (
                    <Circle className="size-5 text-muted-foreground" />
                  )}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className={cn('font-medium text-sm', task.status === 'done' && 'line-through text-muted-foreground')}>
                    {task.title}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className={priorityConfig[task.priority].color}>
                      {priorityConfig[task.priority].label}
                    </span>
                    <span className={cn('px-1.5 py-0.5 rounded text-xs', `${statusConfig[task.status].color}/20`)}>
                      {statusConfig[task.status].label}
                    </span>
                  </div>
                </div>

                {task.assignee && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <User className="size-3" />
                    {task.assignee}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer Stats */}
      <div className="border-t p-3 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{tasksByStatus['done'].length} completed</span>
          <span>{tasksByStatus['in-progress'].length} in progress</span>
        </div>
        <span>
          {Math.round((tasksByStatus['done'].length / (project?.tasks.length || 1)) * 100)}% done
        </span>
      </div>
    </div>
  );
}
