'use client';

import React, { useState } from 'react';
import type { GmailLabel } from '@/types';
import Button from '@/components/ui/Button';

interface FilterCriteria {
  from?: string;
  to?: string;
  subject?: string;
  query?: string;
}

interface FilterAction {
  addLabelIds?: string[];
  removeLabelIds?: string[];
  forward?: string;
}

interface FilterEditorProps {
  onCreateFilter: (criteria: FilterCriteria, action: FilterAction) => void;
  labels: GmailLabel[];
}

export default function FilterEditor({
  onCreateFilter,
  labels,
}: FilterEditorProps) {
  const [criteria, setCriteria] = useState<FilterCriteria>({
    from: '',
    to: '',
    subject: '',
    query: '',
  });

  const [addLabelIds, setAddLabelIds] = useState<string[]>([]);
  const [removeLabelIds, setRemoveLabelIds] = useState<string[]>([]);
  const [forwardTo, setForwardTo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCriteria: FilterCriteria = {};
    if (criteria.from?.trim()) cleanCriteria.from = criteria.from.trim();
    if (criteria.to?.trim()) cleanCriteria.to = criteria.to.trim();
    if (criteria.subject?.trim()) cleanCriteria.subject = criteria.subject.trim();
    if (criteria.query?.trim()) cleanCriteria.query = criteria.query.trim();

    const action: FilterAction = {};
    if (addLabelIds.length > 0) action.addLabelIds = addLabelIds;
    if (removeLabelIds.length > 0) action.removeLabelIds = removeLabelIds;
    if (forwardTo.trim()) action.forward = forwardTo.trim();

    onCreateFilter(cleanCriteria, action);

    // Reset form
    setCriteria({ from: '', to: '', subject: '', query: '' });
    setAddLabelIds([]);
    setRemoveLabelIds([]);
    setForwardTo('');
  };

  const handleLabelToggle = (
    labelId: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setList(
      list.includes(labelId)
        ? list.filter((id) => id !== labelId)
        : [...list, labelId]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Criteria section */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Filter Criteria
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="filter-from"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              From
            </label>
            <input
              id="filter-from"
              type="text"
              value={criteria.from || ''}
              onChange={(e) =>
                setCriteria({ ...criteria, from: e.target.value })
              }
              placeholder="sender@example.com"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="filter-to"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              To
            </label>
            <input
              id="filter-to"
              type="text"
              value={criteria.to || ''}
              onChange={(e) =>
                setCriteria({ ...criteria, to: e.target.value })
              }
              placeholder="recipient@example.com"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="filter-subject"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Subject
            </label>
            <input
              id="filter-subject"
              type="text"
              value={criteria.subject || ''}
              onChange={(e) =>
                setCriteria({ ...criteria, subject: e.target.value })
              }
              placeholder="Email subject contains..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="filter-query"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Query
            </label>
            <input
              id="filter-query"
              type="text"
              value={criteria.query || ''}
              onChange={(e) =>
                setCriteria({ ...criteria, query: e.target.value })
              }
              placeholder="has:attachment larger:5M"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Actions section */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Actions
        </h3>

        {/* Add Labels */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Labels
          </label>
          <div className="flex flex-wrap gap-2">
            {labels.map((label) => (
              <button
                key={`add-${label.id}`}
                type="button"
                onClick={() =>
                  handleLabelToggle(label.id, addLabelIds, setAddLabelIds)
                }
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  addLabelIds.includes(label.id)
                    ? 'bg-green-100 text-green-700 ring-1 ring-green-400'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {label.name}
              </button>
            ))}
            {labels.length === 0 && (
              <p className="text-xs text-gray-400 italic">No labels available</p>
            )}
          </div>
        </div>

        {/* Remove Labels */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Remove Labels
          </label>
          <div className="flex flex-wrap gap-2">
            {labels.map((label) => (
              <button
                key={`remove-${label.id}`}
                type="button"
                onClick={() =>
                  handleLabelToggle(
                    label.id,
                    removeLabelIds,
                    setRemoveLabelIds
                  )
                }
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  removeLabelIds.includes(label.id)
                    ? 'bg-red-100 text-red-700 ring-1 ring-red-400'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {label.name}
              </button>
            ))}
            {labels.length === 0 && (
              <p className="text-xs text-gray-400 italic">No labels available</p>
            )}
          </div>
        </div>

        {/* Forward */}
        <div>
          <label
            htmlFor="filter-forward"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Forward to
          </label>
          <input
            id="filter-forward"
            type="email"
            value={forwardTo}
            onChange={(e) => setForwardTo(e.target.value)}
            placeholder="forward@example.com"
            className="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit">Create Filter</Button>
      </div>
    </form>
  );
}
