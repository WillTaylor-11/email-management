"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, SlidersHorizontal, RefreshCw, Loader2, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Email {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  snippet: string;
  date: string;
  labelIds: string[];
  isUnread: boolean;
}

export default function InboxPage() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const fetchEmails = useCallback(async (query?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      params.set("maxResults", "50");

      const response = await fetch(`/api/gmail/messages?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch emails");

      const data = await response.json();
      setEmails(data);
    } catch (error) {
      console.error("Error fetching emails:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEmails(searchQuery);
  };

  const selectedEmail = emails.find((e) => e.id === selectedEmailId);

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col">
      {/* Top Bar */}
      <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search emails..."
            className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </form>
        <button
          onClick={() => setFilterOpen(!filterOpen)}
          className={`rounded-lg border p-2 transition-colors ${
            filterOpen
              ? "border-blue-500 bg-blue-50 text-blue-600"
              : "border-gray-300 text-gray-500 hover:bg-gray-50"
          }`}
          title="Toggle filters"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
        <button
          onClick={() => fetchEmails(searchQuery)}
          className="rounded-lg border border-gray-300 p-2 text-gray-500 transition-colors hover:bg-gray-50"
          title="Refresh"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Filter Bar */}
      {filterOpen && (
        <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2">
          <span className="text-xs font-medium text-gray-500">Filter:</span>
          {["All", "Unread", "Starred", "Important", "Has Attachment"].map(
            (filter) => (
              <button
                key={filter}
                className="rounded-full border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
              >
                {filter}
              </button>
            )
          )}
        </div>
      )}

      {/* Email Panels */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Email List */}
        <div className="w-2/5 overflow-y-auto border-r border-gray-200 bg-white">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : emails.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-gray-400">
              <Search className="mb-3 h-12 w-12" />
              <p className="text-sm font-medium">No emails found</p>
              <p className="mt-1 text-xs">Try a different search query</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {emails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => setSelectedEmailId(email.id)}
                  className={`w-full px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                    selectedEmailId === email.id ? "bg-blue-50" : ""
                  } ${email.isUnread ? "bg-white" : "bg-gray-50/50"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm truncate ${email.isUnread ? "font-semibold text-gray-900" : "text-gray-600"}`}>
                      {email.from}
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      {email.labelIds.includes("STARRED") && (
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      )}
                      <span className="text-xs text-gray-400">
                        {email.date ? formatDistanceToNow(new Date(email.date), { addSuffix: true }) : ""}
                      </span>
                    </div>
                  </div>
                  <p className={`mt-0.5 text-sm truncate ${email.isUnread ? "font-medium text-gray-800" : "text-gray-600"}`}>
                    {email.subject}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400 truncate">
                    {email.snippet}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel - Email Detail */}
        <div className="w-3/5 overflow-y-auto bg-white">
          {selectedEmail ? (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedEmail.subject}
              </h2>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">
                  {selectedEmail.from.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedEmail.from}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(selectedEmail.date).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </div>
              {selectedEmail.labelIds.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {selectedEmail.labelIds.map((label) => (
                    <span
                      key={label}
                      className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-6 border-t border-gray-100 pt-6">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                  {selectedEmail.snippet}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-gray-400">
              <Search className="mb-3 h-12 w-12" />
              <p className="text-sm font-medium">Select an email to read</p>
              <p className="mt-1 text-xs">
                Choose an email from the list on the left
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
