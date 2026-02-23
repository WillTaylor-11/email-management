"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Tag,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface Label {
  id: string;
  name: string;
  type: string;
  messageListVisibility?: string;
  labelListVisibility?: string;
  messagesTotal?: number;
  messagesUnread?: number;
}

export default function LabelsPage() {
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [newLabelName, setNewLabelName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const fetchLabels = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/gmail/labels");
      if (!response.ok) throw new Error("Failed to fetch labels");
      const data = await response.json();
      setLabels(data);
    } catch (error) {
      console.error("Error fetching labels:", error);
      showAlert("error", "Failed to load labels. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLabels();
  }, [fetchLabels]);

  const handleCreate = async () => {
    if (!newLabelName.trim()) return;
    try {
      const response = await fetch("/api/gmail/labels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newLabelName.trim(),
          labelListVisibility: "labelShow",
          messageListVisibility: "show",
        }),
      });
      if (!response.ok) throw new Error("Failed to create label");
      const created = await response.json();
      setLabels((prev) => [...prev, created]);
      setNewLabelName("");
      setShowCreate(false);
      showAlert("success", `Label "${created.name}" created successfully.`);
    } catch (error) {
      console.error("Error creating label:", error);
      showAlert("error", "Failed to create label. Please try again.");
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    try {
      const response = await fetch(`/api/gmail/labels/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim() }),
      });
      if (!response.ok) throw new Error("Failed to update label");
      const updated = await response.json();
      setLabels((prev) => prev.map((l) => (l.id === id ? updated : l)));
      setEditingId(null);
      setEditName("");
      showAlert("success", `Label renamed to "${updated.name}".`);
    } catch (error) {
      console.error("Error updating label:", error);
      showAlert("error", "Failed to update label. Please try again.");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the label "${name}"?`)) {
      return;
    }
    try {
      const response = await fetch(`/api/gmail/labels/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete label");
      setLabels((prev) => prev.filter((l) => l.id !== id));
      showAlert("success", `Label "${name}" deleted.`);
    } catch (error) {
      console.error("Error deleting label:", error);
      showAlert("error", "Failed to delete label. Please try again.");
    }
  };

  const startEditing = (label: Label) => {
    setEditingId(label.id);
    setEditName(label.name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName("");
  };

  const systemLabels = labels.filter((l) => l.type === "system");
  const userLabels = labels.filter((l) => l.type === "user");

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
          <button
            onClick={() => setAlert(null)}
            className="ml-auto"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Labels</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your Gmail labels to organize your inbox.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Create Label
        </button>
      </div>

      {/* Create Label Form */}
      {showCreate && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <h3 className="mb-3 text-sm font-semibold text-blue-900">
            New Label
          </h3>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={newLabelName}
              onChange={(e) => setNewLabelName(e.target.value)}
              placeholder="Label name"
              className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              autoFocus
            />
            <button
              onClick={handleCreate}
              className="rounded-lg bg-blue-600 p-2 text-white transition-colors hover:bg-blue-700"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setShowCreate(false);
                setNewLabelName("");
              }}
              className="rounded-lg border border-gray-300 bg-white p-2 text-gray-500 transition-colors hover:bg-gray-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* User Labels */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            Custom Labels ({userLabels.length})
          </h2>
        </div>
        {userLabels.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-gray-400">
            <Tag className="mb-3 h-12 w-12" />
            <p className="text-sm font-medium">No custom labels</p>
            <p className="mt-1 text-xs">Create a label to get started.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {userLabels.map((label) => (
              <li
                key={label.id}
                className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-gray-50"
              >
                {editingId === label.id ? (
                  <div className="flex flex-1 items-center gap-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUpdate(label.id);
                        if (e.key === "Escape") cancelEditing();
                      }}
                      autoFocus
                    />
                    <button
                      onClick={() => handleUpdate(label.id)}
                      className="rounded p-1 text-green-600 hover:bg-green-50"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="rounded p-1 text-gray-400 hover:bg-gray-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <Tag className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">
                        {label.name}
                      </span>
                      {label.messagesTotal !== undefined && (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                          {label.messagesTotal}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEditing(label)}
                        className="rounded p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                        title="Rename"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(label.id, label.name)}
                        className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* System Labels */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            System Labels ({systemLabels.length})
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            System labels are managed by Gmail and cannot be modified.
          </p>
        </div>
        <ul className="divide-y divide-gray-100">
          {systemLabels.map((label) => (
            <li key={label.id} className="flex items-center gap-3 px-5 py-3">
              <Tag className="h-4 w-4 text-gray-300" />
              <span className="text-sm text-gray-500">{label.name}</span>
              {label.messagesTotal !== undefined && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                  {label.messagesTotal}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
