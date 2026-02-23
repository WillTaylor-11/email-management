'use client';

import React from 'react';
import { Pencil, Trash2, Zap } from 'lucide-react';
import Badge from '@/components/ui/Badge';

interface RuleCondition {
  field: string;
  operator: string;
  value: string;
}

interface RuleAction {
  type: string;
  value: string;
}

interface Rule {
  id: string;
  name: string;
  description: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  isActive: boolean;
}

interface RuleListProps {
  rules: Rule[];
  onEditRule: (ruleId: string) => void;
  onDeleteRule: (ruleId: string) => void;
  onToggleRule: (ruleId: string) => void;
}

export default function RuleList({
  rules,
  onEditRule,
  onDeleteRule,
  onToggleRule,
}: RuleListProps) {
  if (rules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-12 text-center">
        <Zap className="mb-3 h-12 w-12 text-gray-300" />
        <p className="text-lg font-medium text-gray-500">No rules created</p>
        <p className="mt-1 text-sm text-gray-400">
          Create rules to automatically process your emails.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <div
          key={rule.id}
          className={`rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
            rule.isActive ? 'border-gray-200' : 'border-gray-200 opacity-60'
          }`}
        >
          <div className="flex items-start justify-between">
            {/* Rule info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {rule.name}
                </h3>
                <Badge variant={rule.isActive ? 'success' : 'default'}>
                  {rule.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <Badge variant="info">Priority: {rule.priority}</Badge>
              </div>

              {rule.description && (
                <p className="text-sm text-gray-500 mb-2">{rule.description}</p>
              )}

              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span>
                  {rule.conditions.length} condition
                  {rule.conditions.length !== 1 ? 's' : ''}
                </span>
                <span>
                  {rule.actions.length} action
                  {rule.actions.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 ml-4">
              {/* Toggle switch */}
              <button
                onClick={() => onToggleRule(rule.id)}
                role="switch"
                aria-checked={rule.isActive}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  rule.isActive ? 'bg-blue-600' : 'bg-gray-300'
                }`}
                title={rule.isActive ? 'Deactivate rule' : 'Activate rule'}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    rule.isActive ? 'translate-x-4.5' : 'translate-x-0.5'
                  }`}
                />
              </button>

              {/* Edit button */}
              <button
                onClick={() => onEditRule(rule.id)}
                className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                title="Edit rule"
              >
                <Pencil className="h-4 w-4" />
              </button>

              {/* Delete button */}
              <button
                onClick={() => onDeleteRule(rule.id)}
                className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Delete rule"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
