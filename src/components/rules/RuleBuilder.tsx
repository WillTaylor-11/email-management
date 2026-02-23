'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { GmailLabel } from '@/types';
import Button from '@/components/ui/Button';

type ConditionField =
  | 'from'
  | 'to'
  | 'subject'
  | 'body'
  | 'hasAttachment'
  | 'label'
  | 'date';

type ConditionOperator =
  | 'contains'
  | 'equals'
  | 'startsWith'
  | 'endsWith'
  | 'matches'
  | 'greaterThan'
  | 'lessThan';

type ActionType =
  | 'addLabel'
  | 'removeLabel'
  | 'archive'
  | 'markRead'
  | 'markImportant'
  | 'webhook'
  | 'forward';

interface RuleCondition {
  field: ConditionField;
  operator: ConditionOperator;
  value: string;
}

interface RuleAction {
  type: ActionType;
  value: string;
}

interface Rule {
  name: string;
  description: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  isActive: boolean;
}

interface RuleBuilderProps {
  onSaveRule: (rule: Rule) => void;
  labels: GmailLabel[];
  initialRule?: Partial<Rule>;
}

const conditionFields: { value: ConditionField; label: string }[] = [
  { value: 'from', label: 'From' },
  { value: 'to', label: 'To' },
  { value: 'subject', label: 'Subject' },
  { value: 'body', label: 'Body' },
  { value: 'hasAttachment', label: 'Has Attachment' },
  { value: 'label', label: 'Label' },
  { value: 'date', label: 'Date' },
];

const conditionOperators: { value: ConditionOperator; label: string }[] = [
  { value: 'contains', label: 'Contains' },
  { value: 'equals', label: 'Equals' },
  { value: 'startsWith', label: 'Starts with' },
  { value: 'endsWith', label: 'Ends with' },
  { value: 'matches', label: 'Matches (regex)' },
  { value: 'greaterThan', label: 'Greater than' },
  { value: 'lessThan', label: 'Less than' },
];

const actionTypes: { value: ActionType; label: string }[] = [
  { value: 'addLabel', label: 'Add Label' },
  { value: 'removeLabel', label: 'Remove Label' },
  { value: 'archive', label: 'Archive' },
  { value: 'markRead', label: 'Mark as Read' },
  { value: 'markImportant', label: 'Mark as Important' },
  { value: 'webhook', label: 'Webhook' },
  { value: 'forward', label: 'Forward' },
];

const defaultCondition: RuleCondition = {
  field: 'from',
  operator: 'contains',
  value: '',
};

const defaultAction: RuleAction = {
  type: 'addLabel',
  value: '',
};

export default function RuleBuilder({
  onSaveRule,
  labels,
  initialRule,
}: RuleBuilderProps) {
  const [name, setName] = useState(initialRule?.name || '');
  const [description, setDescription] = useState(
    initialRule?.description || ''
  );
  const [conditions, setConditions] = useState<RuleCondition[]>(
    initialRule?.conditions || [{ ...defaultCondition }]
  );
  const [actions, setActions] = useState<RuleAction[]>(
    initialRule?.actions || [{ ...defaultAction }]
  );
  const [priority, setPriority] = useState(initialRule?.priority ?? 0);
  const [isActive, setIsActive] = useState(initialRule?.isActive ?? true);

  useEffect(() => {
    if (initialRule) {
      setName(initialRule.name || '');
      setDescription(initialRule.description || '');
      setConditions(initialRule.conditions || [{ ...defaultCondition }]);
      setActions(initialRule.actions || [{ ...defaultAction }]);
      setPriority(initialRule.priority ?? 0);
      setIsActive(initialRule.isActive ?? true);
    }
  }, [initialRule]);

  // Condition handlers
  const addCondition = () => {
    setConditions([...conditions, { ...defaultCondition }]);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (
    index: number,
    field: keyof RuleCondition,
    value: string
  ) => {
    const updated = [...conditions];
    updated[index] = { ...updated[index], [field]: value };
    setConditions(updated);
  };

  // Action handlers
  const addAction = () => {
    setActions([...actions, { ...defaultAction }]);
  };

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const updateAction = (
    index: number,
    field: keyof RuleAction,
    value: string
  ) => {
    const updated = [...actions];
    updated[index] = { ...updated[index], [field]: value };
    setActions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRule({
      name,
      description,
      conditions,
      actions,
      priority,
      isActive,
    });
  };

  const needsValueInput = (actionType: ActionType) => {
    return !['archive', 'markRead', 'markImportant'].includes(actionType);
  };

  const isLabelAction = (actionType: ActionType) => {
    return actionType === 'addLabel' || actionType === 'removeLabel';
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Rule name and description */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="rule-name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Rule Name
          </label>
          <input
            id="rule-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My email rule"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div>
          <label
            htmlFor="rule-description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Description
          </label>
          <input
            id="rule-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What this rule does..."
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Conditions */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Conditions
          </h3>
          <Button type="button" variant="ghost" size="sm" onClick={addCondition}>
            <Plus className="mr-1 h-4 w-4" />
            Add Condition
          </Button>
        </div>
        <div className="space-y-3">
          {conditions.map((condition, index) => (
            <div
              key={index}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3"
            >
              {/* Field selector */}
              <select
                value={condition.field}
                onChange={(e) =>
                  updateCondition(index, 'field', e.target.value)
                }
                className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {conditionFields.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>

              {/* Operator selector */}
              <select
                value={condition.operator}
                onChange={(e) =>
                  updateCondition(index, 'operator', e.target.value)
                }
                className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {conditionOperators.map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>

              {/* Value input */}
              <input
                type="text"
                value={condition.value}
                onChange={(e) =>
                  updateCondition(index, 'value', e.target.value)
                }
                placeholder="Value..."
                className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />

              {/* Remove button */}
              {conditions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeCondition(index)}
                  className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Actions
          </h3>
          <Button type="button" variant="ghost" size="sm" onClick={addAction}>
            <Plus className="mr-1 h-4 w-4" />
            Add Action
          </Button>
        </div>
        <div className="space-y-3">
          {actions.map((action, index) => (
            <div
              key={index}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3"
            >
              {/* Action type selector */}
              <select
                value={action.type}
                onChange={(e) =>
                  updateAction(index, 'type', e.target.value)
                }
                className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {actionTypes.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>

              {/* Value input - varies by action type */}
              {needsValueInput(action.type) && (
                <>
                  {isLabelAction(action.type) ? (
                    <select
                      value={action.value}
                      onChange={(e) =>
                        updateAction(index, 'value', e.target.value)
                      }
                      className="flex-1 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Select a label...</option>
                      {labels.map((label) => (
                        <option key={label.id} value={label.id}>
                          {label.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={action.value}
                      onChange={(e) =>
                        updateAction(index, 'value', e.target.value)
                      }
                      placeholder={
                        action.type === 'webhook'
                          ? 'https://example.com/webhook'
                          : action.type === 'forward'
                          ? 'forward@example.com'
                          : 'Value...'
                      }
                      className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  )}
                </>
              )}

              {/* Remove button */}
              {actions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeAction(index)}
                  className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Priority and Active toggle */}
      <div className="flex items-end gap-6">
        <div>
          <label
            htmlFor="rule-priority"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Priority
          </label>
          <input
            id="rule-priority"
            type="number"
            value={priority}
            onChange={(e) => setPriority(parseInt(e.target.value, 10) || 0)}
            min={0}
            className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="rule-active"
            className="text-sm font-medium text-gray-700"
          >
            Active
          </label>
          <button
            id="rule-active"
            type="button"
            role="switch"
            aria-checked={isActive}
            onClick={() => setIsActive(!isActive)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              isActive ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end border-t pt-4">
        <Button type="submit">Save Rule</Button>
      </div>
    </form>
  );
}
