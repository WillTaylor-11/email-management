"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Filter,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface GmailFilter {
  id: string;
  criteria: {
    from?: string;
    to?: string;
    subject?: string;
    query?: string;
    hasAttachment?: boolean;
  };
  action: {
    addLabelIds?: string[];
    removeLabelIds?: string[];
    forward?: string;
  };
}

interface CustomFilter {
  id: string;
  name: string;
  description?: string;
  conditions: Record<string, unknown>;
  actions: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
}

type TabType = "gmail" | "custom";

export default function FiltersPage() {
  const [activeTab, setActiveTab] = useState<TabType>("gmail");
  const [gmailFilters, setGmailFilters] = useState<GmailFilter[]>([]);
  const [customFilters, setCustomFilters] = useState<CustomFilter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // New filter form state
  const [newFilter, setNewFilter] = useState({
    from: "",
    to: "",
    subject: "",
    query: "",
    hasAttachment: false,
    addLabelIds: "",
    forward: "",
  });

  const [expandedFilterId, setExpandedFilterId] = useState<string | null>(null);

  const showAlertMessage = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const fetchFilters = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/gmail/filters");
      if (!response.ok) throw new Error("Failed to fetch filters");
      const data = await response.json();
      setGmailFilters(data);
    } catch (error) {
      console.error("Error fetching filters:", error);
      showAlertMessage("error", "Failed to load filters.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  const handleCreateGmailFilter = async () => {
    try {
      const criteria: GmailFilter["criteria"] = {};
      if (newFilter.from) criteria.from = newFilter.from;
      if (newFilter.to) criteria.to = newFilter.to;
      if (newFilter.subject) criteria.subject = newFilter.subject;
      if (newFilter.query) criteria.query = newFilter.query;
      if (newFilter.hasAttachment) criteria.hasAttachment = true;

      const action: GmailFilter["action"] = {};
      if (newFilter.addLabelIds) {
        action.addLabelIds = newFilter.addLabelIds
          .split(",")
          .map((s) => s.trim());
      }
      if (newFilter.forward) action.forward = newFilter.forward;

      const response = await fetch("/api/gmail/filters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ criteria, action }),
      });
      if (!response.ok) throw new Error("Failed to create filter");

      const created = await response.json();
      setGmailFilters((prev) => [...prev, created]);
      setShowEditor(false);
      setNewFilter({
        from: "",
        to: "",
        subject: "",
        query: "",
        hasAttachment: false,
        addLabelIds: "",
        forward: "",
      });
      showAlertMessage("success", "Filter created successfully.");
    } catch (error) {
      console.error("Error creating filter:", error);
      showAlertMessage("error", "Failed to create filter.");
    }
  };

  const handleDeleteGmailFilter = async (id: string) => {
    if (!confirm("Are you sure you want to delete this filter?")) return;
    try {
      const response = await fetch(`/api/gmail/filters/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete filter");
      setGmailFilters((prev) => prev.filter((f) => f.id !== id));
      showAlertMessage("success", "Filter deleted.");
    } catch (error) {
      console.error("Error deleting filter:", error);
      showAlertMessage("error", "Failed to delete filter.");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedFilterId(expandedFilterId === id ? null : id);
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
          <h1 className="text-2xl font-bold text-gray-900">Filters</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage email filters to automatically organize incoming mail.
          </p>
        </div>
        <button
          onClick={() => setShowEditor(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Create Filter
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("gmail")}
          className={`border-b-2 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === "gmail"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
          }`}
        >
          Gmail Filters ({gmailFilters.length})
        </button>
        <button
          onClick={() => setActiveTab("custom")}
          className={`border-b-2 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === "custom"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
          }`}
        >
          Custom Filters ({customFilters.length})
        </button>
      </div>

      {/* Filter Editor */}
      {showEditor && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-6">
          <h3 className="mb-4 text-sm font-semibold text-blue-900">
            New Gmail Filter
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                From
              </label>
              <input
                type="text"
                value={newFilter.from}
                onChange={(e) =>
                  setNewFilter((prev) => ({ ...prev, from: e.target.value }))
                }
                placeholder="sender@example.com"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                To
              </label>
              <input
                type="text"
                value={newFilter.to}
                onChange={(e) =>
                  setNewFilter((prev) => ({ ...prev, to: e.target.value }))
                }
                placeholder="recipient@example.com"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Subject
              </label>
              <input
                type="text"
                value={newFilter.subject}
                onChange={(e) =>
                  setNewFilter((prev) => ({ ...prev, subject: e.target.value }))
                }
                placeholder="Subject contains..."
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Search Query
              </label>
              <input
                type="text"
                value={newFilter.query}
                onChange={(e) =>
                  setNewFilter((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="Gmail search query"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Add Label IDs (comma-separated)
              </label>
              <input
                type="text"
                value={newFilter.addLabelIds}
                onChange={(e) =>
                  setNewFilter((prev) => ({
                    ...prev,
                    addLabelIds: e.target.value,
                  }))
                }
                placeholder="LABEL_ID_1, LABEL_ID_2"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Forward To
              </label>
              <input
                type="text"
                value={newFilter.forward}
                onChange={(e) =>
                  setNewFilter((prev) => ({ ...prev, forward: e.target.value }))
                }
                placeholder="forward@example.com"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="hasAttachment"
                checked={newFilter.hasAttachment}
                onChange={(e) =>
                  setNewFilter((prev) => ({
                    ...prev,
                    hasAttachment: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label
                htmlFor="hasAttachment"
                className="text-sm text-gray-700"
              >
                Has attachment
              </label>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleCreateGmailFilter}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Create Filter
            </button>
            <button
              onClick={() => setShowEditor(false)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Gmail Filters Tab */}
      {activeTab === "gmail" && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          {gmailFilters.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-gray-400">
              <Filter className="mb-3 h-12 w-12" />
              <p className="text-sm font-medium">No Gmail filters</p>
              <p className="mt-1 text-xs">
                Create a filter to automatically organize your emails.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {gmailFilters.map((filter) => (
                <li key={filter.id} className="px-5 py-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => toggleExpand(filter.id)}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      <Filter className="h-4 w-4 flex-shrink-0 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">
                        {filter.criteria.from
                          ? `From: ${filter.criteria.from}`
                          : filter.criteria.subject
                            ? `Subject: ${filter.criteria.subject}`
                            : filter.criteria.query
                              ? `Query: ${filter.criteria.query}`
                              : `Filter ${filter.id.slice(0, 8)}...`}
                      </span>
                      {expandedFilterId === filter.id ? (
                        <ChevronUp className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteGmailFilter(filter.id)}
                      className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete filter"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {expandedFilterId === filter.id && (
                    <div className="mt-3 grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 text-xs">
                      <div>
                        <p className="mb-1 font-semibold text-gray-500">
                          Criteria
                        </p>
                        {filter.criteria.from && (
                          <p>
                            <span className="text-gray-400">From:</span>{" "}
                            {filter.criteria.from}
                          </p>
                        )}
                        {filter.criteria.to && (
                          <p>
                            <span className="text-gray-400">To:</span>{" "}
                            {filter.criteria.to}
                          </p>
                        )}
                        {filter.criteria.subject && (
                          <p>
                            <span className="text-gray-400">Subject:</span>{" "}
                            {filter.criteria.subject}
                          </p>
                        )}
                        {filter.criteria.query && (
                          <p>
                            <span className="text-gray-400">Query:</span>{" "}
                            {filter.criteria.query}
                          </p>
                        )}
                        {filter.criteria.hasAttachment && (
                          <p className="text-gray-400">Has attachment</p>
                        )}
                      </div>
                      <div>
                        <p className="mb-1 font-semibold text-gray-500">
                          Actions
                        </p>
                        {filter.action.addLabelIds && (
                          <p>
                            <span className="text-gray-400">Add labels:</span>{" "}
                            {filter.action.addLabelIds.join(", ")}
                          </p>
                        )}
                        {filter.action.removeLabelIds && (
                          <p>
                            <span className="text-gray-400">
                              Remove labels:
                            </span>{" "}
                            {filter.action.removeLabelIds.join(", ")}
                          </p>
                        )}
                        {filter.action.forward && (
                          <p>
                            <span className="text-gray-400">Forward to:</span>{" "}
                            {filter.action.forward}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Custom Filters Tab */}
      {activeTab === "custom" && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          {customFilters.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-gray-400">
              <Filter className="mb-3 h-12 w-12" />
              <p className="text-sm font-medium">No custom filters</p>
              <p className="mt-1 text-xs">
                Custom filters provide advanced filtering beyond Gmail&apos;s
                built-in options.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {customFilters.map((filter) => (
                <li
                  key={filter.id}
                  className="flex items-center justify-between px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {filter.name}
                    </p>
                    {filter.description && (
                      <p className="mt-1 text-xs text-gray-500">
                        {filter.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400">
                      Created{" "}
                      {new Date(filter.createdAt).toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        filter.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {filter.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
