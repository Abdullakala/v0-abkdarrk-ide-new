'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGit } from '@/lib/store/git';
import {
  Check,
  ChevronDown,
  ChevronRight,
  GitBranch,
  GitCommit,
  GitMerge,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function GitPanel() {
  const {
    currentBranch,
    branches,
    commits,
    changes,
    stageFile,
    unstageFile,
    stageAll,
    unstageAll,
    commit,
    discardChange,
    switchBranch,
    createBranch,
  } = useGit();

  const [commitMessage, setCommitMessage] = React.useState('');
  const [showBranches, setShowBranches] = React.useState(false);
  const [showChanges, setShowChanges] = React.useState(true);
  const [showCommits, setShowCommits] = React.useState(true);
  const [newBranchName, setNewBranchName] = React.useState('');

  const stagedChanges = changes.filter((c) => c.staged);
  const unstagedChanges = changes.filter((c) => !c.staged);

  const handleCommit = () => {
    if (commitMessage.trim() && stagedChanges.length > 0) {
      commit(commitMessage.trim());
      setCommitMessage('');
    }
  };

  const handleCreateBranch = () => {
    if (newBranchName.trim()) {
      createBranch(newBranchName.trim());
      setNewBranchName('');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'modified':
        return <span className="text-yellow-500">M</span>;
      case 'added':
        return <span className="text-green-500">A</span>;
      case 'deleted':
        return <span className="text-red-500">D</span>;
      case 'renamed':
        return <span className="text-blue-500">R</span>;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-2">
          <GitBranch className="size-4" />
          <span className="font-medium text-sm">Source Control</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Branch Selector */}
          <div className="space-y-2">
            <button
              onClick={() => setShowBranches(!showBranches)}
              className="flex items-center gap-2 text-sm font-medium w-full"
            >
              {showBranches ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              <GitBranch className="size-4" />
              {currentBranch}
            </button>
            
            {showBranches && (
              <div className="ml-6 space-y-2">
                {branches.map((branch) => (
                  <button
                    key={branch.name}
                    onClick={() => switchBranch(branch.name)}
                    className={cn(
                      'flex items-center gap-2 text-sm w-full px-2 py-1 rounded hover:bg-muted',
                      branch.isActive && 'bg-muted'
                    )}
                  >
                    {branch.isActive && <Check className="size-3" />}
                    {branch.name}
                  </button>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    placeholder="New branch name..."
                    className="flex-1 px-2 py-1 text-sm border rounded bg-background"
                  />
                  <Button size="sm" className="h-7" onClick={handleCreateBranch}>
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Commit Message */}
          <div className="space-y-2">
            <textarea
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Commit message..."
              className="w-full px-3 py-2 text-sm border rounded bg-background resize-none"
              rows={2}
            />
            <Button
              className="w-full gap-2"
              size="sm"
              disabled={!commitMessage.trim() || stagedChanges.length === 0}
              onClick={handleCommit}
            >
              <Check className="size-4" />
              Commit ({stagedChanges.length})
            </Button>
          </div>

          {/* Staged Changes */}
          {stagedChanges.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowChanges(!showChanges)}
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  {showChanges ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                  Staged Changes ({stagedChanges.length})
                </button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={unstageAll}>
                  <Minus className="size-3" />
                </Button>
              </div>
              
              {showChanges && (
                <div className="space-y-1 ml-4">
                  {stagedChanges.map((change) => (
                    <div
                      key={change.id}
                      className="flex items-center justify-between group px-2 py-1 rounded hover:bg-muted"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        {getStatusIcon(change.status)}
                        <span className="truncate">{change.filename}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
                        onClick={() => unstageFile(change.id)}
                      >
                        <Minus className="size-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Unstaged Changes */}
          {unstagedChanges.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Changes ({unstagedChanges.length})
                </span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={stageAll}>
                    <Plus className="size-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-1 ml-4">
                {unstagedChanges.map((change) => (
                  <div
                    key={change.id}
                    className="flex items-center justify-between group px-2 py-1 rounded hover:bg-muted"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      {getStatusIcon(change.status)}
                      <span className="truncate">{change.filename}</span>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0"
                        onClick={() => stageFile(change.id)}
                      >
                        <Plus className="size-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 text-red-500"
                        onClick={() => discardChange(change.id)}
                      >
                        <X className="size-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Commits */}
          <div className="space-y-2">
            <button
              onClick={() => setShowCommits(!showCommits)}
              className="flex items-center gap-2 text-sm font-medium"
            >
              {showCommits ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              Recent Commits
            </button>
            
            {showCommits && (
              <div className="space-y-2 ml-4">
                {commits.slice(0, 5).map((commit) => (
                  <div key={commit.id} className="border-l-2 border-muted pl-3 py-1">
                    <div className="flex items-center gap-2">
                      <GitCommit className="size-3 text-muted-foreground" />
                      <span className="text-sm font-medium truncate">{commit.message}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {commit.author} - {commit.date.toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>

      {/* Footer Actions */}
      <div className="border-t p-3 flex gap-2">
        <Button variant="outline" size="sm" className="flex-1 gap-1">
          <Upload className="size-4" />
          Push
        </Button>
        <Button variant="outline" size="sm" className="flex-1 gap-1">
          <GitMerge className="size-4" />
          Pull
        </Button>
      </div>
    </div>
  );
}
