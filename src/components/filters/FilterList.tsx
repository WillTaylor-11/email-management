'use client';

import React from 'react';
import { Trash2, Filter, ArrowRight } from 'lucide-react';
import type { GmailFilter } from '@/types';
import Badge from '@/components/ui/Badge';

interface FilterListProps {
  filters: GmailFilter[];
  onDeleteFilter: (filterId: string) => void;
}

export default function FilterList({ filters, onDeleteFilter }: FilterListProps) {
  if (filters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-12 text-center">
        <Filter className="mb-3 h-12 w-12 text-gray-300" />
        <p className="text-lg font-medium text-gray-500">No filters found</p>
        <p className="mt-1 text-sm text-gray-400">
          Create a filter to automatically organize your emails.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {filters.map((filter) => (
        <div
          key={filter.id}
          className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            {/* Filter details */}
            <div className="flex-1 space-y-2">
              {/* Criteria */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Criteria
                </p>
                <div className="flex flex-wrap gap-2">
                  {filter.criteria?.from && (
                    <Badge variant="default">
                      From: {filter.criteria.from}
                    </Badge>
                  )}
                  {filter.criteria?.to && (
                    <Badge variant="default">
                      To: {filter.criteria.to}
                    </Badge>
                  )}
                  {filter.criteria?.subject && (
                    <Badge variant="default">
                      Subject: {filter.criteria.subject}
                    </Badge>
                  )}
                  {filter.criteria?.query && (
                    <Badge variant="default">
                      Query: {filter.criteria.query}
                    </Badge>
                  )}
                  {!filter.criteria?.from &&
                    !filter.criteria?.to &&
                    !filter.criteria?.subject &&
                    !filter.criteria?.query && (
                      <span className="text-xs text-gray-400 italic">
                        No criteria set
                      </span>
                    )}
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center gap-2 text-gray-300">
                <ArrowRight className="h-4 w-4" />
              </div>

              {/* Actions */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Actions
                </p>
                <div className="flex flex-wrap gap-2">
                  {filter.action?.addLabelIds?.map((labelId) => (
                    <Badge key={`add-${labelId}`} variant="success">
                      + {labelId}
                    </Badge>
                  ))}
                  {filter.action?.removeLabelIds?.map((labelId) => (
                    <Badge key={`remove-${labelId}`} variant="danger">
                      - {labelId}
                    </Badge>
                  ))}
                  {filter.action?.forward && (
                    <Badge variant="info">
                      Forward to: {filter.action.forward}
                    </Badge>
                  )}
                  {!filter.action?.addLabelIds?.length &&
                    !filter.action?.removeLabelIds?.length &&
                    !filter.action?.forward && (
                      <span className="text-xs text-gray-400 italic">
                        No actions set
                      </span>
                    )}
                </div>
              </div>
            </div>

            {/* Delete button */}
            <button
              onClick={() => onDeleteFilter(filter.id)}
              className="ml-4 rounded-md p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
              title="Delete filter"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
