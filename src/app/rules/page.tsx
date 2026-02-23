"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Zap,
  Plus,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  GripVertical,
} from "lucide-react";

interface Rule {
  id: string;
  name: string;
  description?: string;
  conditions: Record<string, unknown>[];
  actions: Record<string, unknown>[];
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface RuleFormData {
  name: string;
  description: string;
  conditions: string;
  actions: string;
  priority: number;
  isActive: boolean;
}

const defaultFormData: RuleFormData = {
  name: "",
  description: "",
  conditions: JSON.stringify(
    [{ field: "from", operator: "contains", value: "" }],
    null,
    2
  ),
  actions: JSON.stringify(
    [{ type: "addLabel", value: "" }],
    null,
    2
  ),
  priority: 0,
  isActive: true,
};

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [formData, setFormData] = useState<RuleFormData>(defaultFormData);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showAlertMessage = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const fetchRules = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/rules");
      if (!response.ok) throw new Error("Failed to fetch rules");
      const data = await response.json();
      setRules(data);
    } catch (error) {
      console.error("Error fetching rules:", error);
      showAlertMessage("error", "Failed to load rules.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const openCreateModal = () => {
    setEditingRule(null);
    setFormData(defaultFormData);
    setShowModal(true);
  };

  const openEditModal = (rule: Rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      description: rule.description || "",
      conditions: JSON.stringify(rule.conditions, null, 2),
      actions: JSON.stringify(rule.actions, null, 2),
      priority: rule.priority,
      isActive: rule.isActive,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRule(null);
    setFormData(defaultFormData);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showAlertMessage("error", "Rule name is required.");
      return;
    }

    let conditions: Record<string, unknown>[];
    let actions: Record<string, unknown>[];

    try {
      conditions = JSON.parse(formData.conditions);
      actions = JSON.parse(formData.actions);
    } catch {
      showAlertMessage("error", "Invalid JSON in conditions or actions.");
      return;
    }

    setSaving(true);
    try {
      const body = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        conditions,
        actions,
        priority: formData.priority,
        isActive: formData.isActive,
      };

      let response: Response;
      if (editingRule) {
        response = await fetch(`/api/rules/${editingRule.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        response = await fetch("/api/rules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }

      if (!response.ok) throw new Error("Failed to save rule");
      const savedRule = await response.json();

      if (editingRule) {
        setRules((prev) =>
          prev.map((r) => (r.id === savedRule.id ? savedRule : r))
        );
        showAlertMessage("success", `Rule "${savedRule.name}" updated.`);
      } else {
        setRules((prev) => [...prev, savedRule]);
        showAlertMessage("success", `Rule "${savedRule.name}" created.`);
      }
      closeModal();
    } catch (error) {
      console.error("Error saving rule:", error);
      showAlertMessage("error", "Failed to save rule.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rule: Rule) => {
    if (
      !confirm(`Are you sure you want to delete the rule "${rule.name}"?`)
    ) {
      return;
    }
    try {
      const response = await fetch(`/api/rules/${rule.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete rule");
      setRules((prev) => prev.filter((r) => r.id !== rule.id));
      showAlertMessage("success", `Rule "${rule.name}" deleted.`);
    } catch (error) {
      console.error("Error deleting rule:", error);
      showAlertMessage("error", "Failed to delete rule.");
    }
  };

  const handleToggle = async (rule: Rule) => {
    try {
      const response = await fetch(`/api/rules/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !rule.isActive }),
      });
      if (!response.ok) throw new Error("Failed to toggle rule");
      const updated = await response.json();
      setRules((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r))
      );
    } catch (error) {
      console.error("Error toggling rule:", error);
      showAlertMessage("error", "Failed to update rule status.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alert */}
      {alert && (
        <div
          className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
            alert.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {alert.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
          )}
          <p className="text-sm">{alert.message}</p>
          <button onClick={() => setAlert(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rules</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage custom automation rules for your emails.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Create Rule
        </button>
      </div>

      {/* Rules List */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {rules.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-gray-400">
            <Zap className="mb-3 h-12 w-12" />
            <p className="text-sm font-medium">No rules yet</p>
            <p className="mt-1 text-xs">
              Create your first rule to automate email management.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {rules
              .sort((a, b) => a.priority - b.priority)
              .map((rule) => (
                <li
                  key={rule.id}
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-gray-50"
                >
                  <GripVertical className="h-4 w-4 flex-shrink-0 cursor-grab text-gray-300" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900">
                        {rule.name}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          rule.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {rule.isActive ? "Active" : "Inactive"}
                      </span>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                        Priority: {rule.priority}
                      </span>
                    </div>
                    {rule.description && (
                      <p className="mt-1 text-xs text-gray-500">
                        {rule.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400">
                      {rule.conditions.length} condition
                      {rule.conditions.length !== 1 ? "s" : ""},{" "}
                      {rule.actions.length} action
                      {rule.actions.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleToggle(rule)}
                      className="rounded p-1.5 text-gray-400 transition-colors hover:bg-gray-100"
                      title={rule.isActive ? "Deactivate" : "Activate"}
                    >
                      {rule.isActive ? (
                        <ToggleRight className="h-5 w-5 text-green-500" />
                      ) : (
                        <ToggleLeft className="h-5 w-5" />
                      )}
                    </button>
                    <button
                      onClick={() => openEditModal(rule)}
                      className="rounded p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(rule)}
                      className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>

      {/* Rule Builder Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingRule ? "Edit Rule" : "Create Rule"}
              </h2>
              <button
                onClick={closeModal}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Rule Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g., Auto-label invoices"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe what this rule does"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <input
                    type="number"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        priority: parseInt(e.target.value) || 0,
                      }))
                    }
                    min={0}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Active</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Conditions (JSON)
                </label>
                <textarea
                  value={formData.conditions}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      conditions: e.target.value,
                    }))
                  }
                  rows={5}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Actions (JSON)
                </label>
                <textarea
                  value={formData.actions}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      actions: e.target.value,
                    }))
                  }
                  rows={5}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
              <button
                onClick={closeModal}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingRule ? "Update Rule" : "Create Rule"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
