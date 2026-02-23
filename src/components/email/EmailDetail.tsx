'use client';

import React from 'react';
import { Archive, Trash2, Mail, MailOpen, Tag, MailQuestion } from 'lucide-react';
import { format } from 'date-fns';
import type { ParsedEmail } from '@/types';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

interface EmailDetailProps {
  email: ParsedEmail | null;
  onArchive?: (emailId: string) => void;
  onDelete?: (emailId: string) => void;
  onToggleRead?: (emailId: string) => void;
  onAddLabel?: (emailId: string) => void;
}

export default function EmailDetail({
  email,
  onArchive,
  onDelete,
  onToggleRead,
  onAddLabel,
}: EmailDetailProps) {
  if (!email) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-gray-400">
        <MailQuestion className="mb-4 h-16 w-16" />
        <p className="text-lg font-medium">Select an email to view</p>
        <p className="mt-1 text-sm">
          Choose an email from the list to read its contents.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Action buttons */}
      <div className="flex items-center gap-2 border-b px-6 py-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onArchive?.(email.id)}
        >
          <Archive className="mr-1.5 h-4 w-4" />
          Archive
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete?.(email.id)}
        >
          <Trash2 className="mr-1.5 h-4 w-4" />
          Delete
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggleRead?.(email.id)}
        >
          {email.isRead ? (
            <>
              <Mail className="mr-1.5 h-4 w-4" />
              Mark Unread
            </>
          ) : (
            <>
              <MailOpen className="mr-1.5 h-4 w-4" />
              Mark Read
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onAddLabel?.(email.id)}
        >
          <Tag className="mr-1.5 h-4 w-4" />
          Add Label
        </Button>
      </div>

      {/* Email header */}
      <div className="border-b px-6 py-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {email.subject}
        </h2>

        {/* Labels */}
        {email.labels && email.labels.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {email.labels.map((label) => (
              <Badge key={label} variant="info">
                {label}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-1 text-sm">
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-gray-500">From:</span>
            <span className="text-gray-900">{email.from}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-gray-500">To:</span>
            <span className="text-gray-900">{email.to}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-gray-500">Date:</span>
            <span className="text-gray-900">
              {format(new Date(email.date), 'PPpp')}
            </span>
          </div>
        </div>
      </div>

      {/* Email body */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {/*
          NOTE: In production, you should sanitize the HTML body using a library
          like DOMPurify before rendering with dangerouslySetInnerHTML to prevent
          XSS attacks.
        */}
        {email.body ? (
          <div
            className="prose max-w-none text-sm text-gray-700"
            dangerouslySetInnerHTML={{ __html: email.body }}
          />
        ) : (
          <p className="text-sm text-gray-500 italic">No content available.</p>
        )}
      </div>
    </div>
  );
}
