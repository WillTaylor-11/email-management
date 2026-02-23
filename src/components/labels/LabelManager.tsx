'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import type { GmailLabel } from '@/types';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

interface LabelManagerProps {
  labels: GmailLabel[];
  onCreateLabel: (name: string) => void;
  onUpdateLabel: (labelId: string, newName: string) => void;
  onDeleteLabel: (labelId: string) => void;
}

export default function LabelManager({
  labels,
  onCreateLabel,
  onUpdateLabel,
  onDeleteLabel,
}: LabelManagerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleCreate = () => {
    if (newLabelName.trim()) {
      onCreateLabel(newLabelName.trim());
      setNewLabelName('');
      setIsCreating(false);
    }
  };

  const handleStartEdit = (label: GmailLabel) => {
    setEditingId(label.id);
    setEditingName(label.name);
  };

  const handleSaveEdit = () => {
    if (editingId && editingName.trim()) {
      onUpdateLabel(editingId, editingName.trim());
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const isSystemLabel = (label: GmailLabel) => label.type === 'system';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Labels</h2>
        {!isCreating && (
          <Button size="sm" onClick={() => setIsCreating(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Create Label
          </Button>
        )}
      </div>

      {/* Create label inline form */}
      {isCreating && (
        <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <input
            type="text"
            value={newLabelName}
            onChange={(e) => setNewLabelName(e.target.value)}
            placeholder="Enter label name..."
            className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <Button size="sm" onClick={handleCreate}>
            <Check className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsCreating(false);
              setNewLabelName('');
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Labels list */}
      <div className="divide-y divide-gray-200 rounded-lg border border-gray-200">
        {labels.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-500">
            No labels found.
          </div>
        ) : (
          labels.map((label) => (
            <div
              key={label.id}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
            >
              {/* Label info */}
              <div className="flex items-center gap-3 min-w-0">
                {editingId === label.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit();
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      autoFocus
                    />
                    <button
                      onClick={handleSaveEdit}
                      className="rounded p-1 text-green-600 hover:bg-green-50"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="rounded p-1 text-gray-400 hover:bg-gray-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="truncate text-sm font-medium text-gray-900">
                      {label.name}
                    </span>
                    <Badge
                      variant={isSystemLabel(label) ? 'warning' : 'default'}
                    >
                      {isSystemLabel(label) ? 'System' : 'User'}
                    </Badge>
                  </>
                )}
              </div>

              {/* Counts and actions */}
              <div className="flex items-center gap-3">
                {/* Message and unread counts */}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  {label.messagesTotal !== undefined && (
                    <span>{label.messagesTotal} messages</span>
                  )}
                  {label.messagesUnread !== undefined &&
                    label.messagesUnread > 0 && (
                      <Badge variant="info">
                        {label.messagesUnread} unread
                      </Badge>
                    )}
                </div>

                {/* Action buttons (only for user labels) */}
                {!isSystemLabel(label) && editingId !== label.id && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(label)}
                      className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                      title="Edit label"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDeleteLabel(label.id)}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="Delete label"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
