'use client';

import React from 'react';
import { Star, Paperclip } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { ParsedEmail } from '@/types';
import Badge from '@/components/ui/Badge';

interface EmailListProps {
  emails: ParsedEmail[];
  onSelectEmail: (email: ParsedEmail) => void;
  selectedEmailId?: string;
}

export default function EmailList({
  emails,
  onSelectEmail,
  selectedEmailId,
}: EmailListProps) {
  if (emails.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        <p>No emails to display.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {emails.map((email) => {
        const isSelected = email.id === selectedEmailId;
        const isUnread = !email.isRead;

        return (
          <button
            key={email.id}
            onClick={() => onSelectEmail(email)}
            className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
              isSelected
                ? 'bg-blue-50 border-l-2 border-l-blue-600'
                : 'hover:bg-gray-50 border-l-2 border-l-transparent'
            } ${isUnread ? 'bg-white' : 'bg-gray-50/50'}`}
          >
            {/* Star indicator */}
            <div className="mt-1 flex-shrink-0">
              <Star
                className={`h-4 w-4 ${
                  email.isStarred
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            </div>

            {/* Email content */}
            <div className="min-w-0 flex-1">
              {/* Top row: sender and date */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`truncate text-sm ${
                    isUnread ? 'font-semibold text-gray-900' : 'text-gray-600'
                  }`}
                >
                  {email.from}
                </span>
                <span className="flex-shrink-0 text-xs text-gray-400">
                  {formatDistanceToNow(new Date(email.date), {
                    addSuffix: true,
                  })}
                </span>
              </div>

              {/* Subject */}
              <p
                className={`truncate text-sm ${
                  isUnread ? 'font-semibold text-gray-800' : 'text-gray-600'
                }`}
              >
                {email.subject}
              </p>

              {/* Snippet */}
              <p className="mt-0.5 truncate text-xs text-gray-400">
                {email.snippet}
              </p>

              {/* Labels and attachment indicator */}
              <div className="mt-1.5 flex items-center gap-2">
                {email.labels?.map((label) => (
                  <Badge key={label} variant="info">
                    {label}
                  </Badge>
                ))}
                {email.hasAttachment && (
                  <Paperclip className="h-3.5 w-3.5 text-gray-400" />
                )}
              </div>
            </div>

            {/* Unread dot */}
            {isUnread && (
              <div className="mt-2 flex-shrink-0">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
